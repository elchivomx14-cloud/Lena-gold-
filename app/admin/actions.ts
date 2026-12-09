'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '../../lib/supabase/server';
import { requireRole, CONTENT_ROLES } from '../../lib/auth';
import { refreshSite } from '../../lib/revalidate';
import { mergeContent, SANS_FONTS, SERIF_FONTS } from '../../lib/content-default';
import { isHex, slugify } from '../../lib/util';
import type { SiteContent, Variant } from '../../lib/types';

type R<T = {}> = { ok: boolean; error?: string } & Partial<T>;
const fail = (e: any): { ok: boolean; error: string } => ({ ok: false, error: typeof e === 'string' ? e : e?.message || 'Ocurrió un error inesperado.' });
const num = (v: any) => (v === '' || v == null || isNaN(Number(v)) ? null : Number(v));
const refresh = () => refreshSite();

export async function signOut() {
  const sb = await supabaseServer(); await sb.auth.signOut(); redirect('/admin/login');
}

/* ---------------- Productos ---------------- */
export type ProductInput = {
  id?: string; name: string; slug: string; description: string; price: string; compare_price: string; sku: string; stock: string;
  weight: string; length: string; video_url: string; variants: Variant[]; featured: boolean; is_new: boolean; active: boolean;
  category_ids: string[]; images: { url: string; thumb_url: string; ratio: number }[];
};

export async function saveProduct(i: ProductInput): Promise<R<{ id: string }>> {
  try {
    await requireRole(CONTENT_ROLES);
    const name = i.name.trim(); if (!name) return fail('El nombre es obligatorio.');
    const price = num(i.price), compare = num(i.compare_price), stock = num(i.stock);
    if (price != null && price < 0) return fail('El precio no puede ser negativo.');
    if (compare != null && price != null && compare < price) return fail('El precio anterior debe ser mayor que el precio actual.');
    if (stock != null && (stock < 0 || !Number.isInteger(stock))) return fail('El inventario debe ser un número entero de 0 o más.');
    if (i.video_url && !/^https?:\/\//i.test(i.video_url)) return fail('El video debe ser un enlace que empiece con https://');
    const row = {
      name, slug: slugify(i.slug || name), description: i.description.trim() || null, price, compare_price: compare,
      sku: i.sku.trim() || null, stock, weight: i.weight.trim() || null, length: i.length.trim() || null,
      video_url: i.video_url.trim() || null, variants: (i.variants || []).filter((v) => v.label?.trim()),
      featured: !!i.featured, is_new: !!i.is_new, active: !!i.active, updated_at: new Date().toISOString(),
    };
    const sb = await supabaseServer();
    let id = i.id;
    if (id) { const { error } = await sb.from('products').update(row).eq('id', id); if (error) throw error; }
    else { const { data, error } = await sb.from('products').insert(row).select('id').single(); if (error) throw error; id = data.id; }
    await sb.from('product_categories').delete().eq('product_id', id);
    if (i.category_ids.length) { const { error } = await sb.from('product_categories').insert(i.category_ids.map((c) => ({ product_id: id, category_id: c }))); if (error) throw error; }
    await sb.from('product_images').delete().eq('product_id', id);
    if (i.images.length) { const { error } = await sb.from('product_images').insert(i.images.map((m, k) => ({ product_id: id, url: m.url, thumb_url: m.thumb_url, ratio: m.ratio, sort_order: k }))); if (error) throw error; }
    await refresh();
    return { ok: true, id: id! };
  } catch (e: any) {
    if (String(e?.message).includes('products_slug_key')) return fail('Ya existe un producto con ese nombre/URL. Cambia el campo "URL amigable".');
    return fail(e);
  }
}

export async function deleteProduct(id: string): Promise<R> {
  try { await requireRole(CONTENT_ROLES); const sb = await supabaseServer(); const { error } = await sb.from('products').delete().eq('id', id); if (error) throw error; await refresh(); return { ok: true }; }
  catch (e) { return fail(e); }
}

export async function setProductActive(id: string, active: boolean): Promise<R> {
  try { await requireRole(CONTENT_ROLES); const sb = await supabaseServer(); const { error } = await sb.from('products').update({ active }).eq('id', id); if (error) throw error; await refresh(); return { ok: true }; }
  catch (e) { return fail(e); }
}

/* ---------------- Categorías ---------------- */
export async function saveCategory(c: { id?: string; name: string; slug: string; description: string; sort_order: number; active: boolean }): Promise<R<{ id: string }>> {
  try {
    await requireRole(CONTENT_ROLES);
    const name = c.name.trim(); if (!name) return fail('El nombre es obligatorio.');
    const row = { name, slug: slugify(c.slug || name), description: c.description.trim() || null, sort_order: Number(c.sort_order) || 0, active: !!c.active };
    const sb = await supabaseServer();
    if (c.id) { const { error } = await sb.from('categories').update(row).eq('id', c.id); if (error) throw error; await refresh(); return { ok: true, id: c.id }; }
    const { data, error } = await sb.from('categories').insert(row).select('id').single(); if (error) throw error;
    await refresh(); return { ok: true, id: data.id };
  } catch (e: any) {
    if (String(e?.message).includes('categories_slug_key')) return fail('Ya existe una categoría con ese nombre/URL.');
    return fail(e);
  }
}

export async function deleteCategory(id: string): Promise<R> {
  try { await requireRole(CONTENT_ROLES); const sb = await supabaseServer(); const { error } = await sb.from('categories').delete().eq('id', id); if (error) throw error; await refresh(); return { ok: true }; }
  catch (e) { return fail(e); }
}

/* ---------------- Contenido del sitio (borrador / publicar) ---------------- */
function sanitize(input: any): SiteContent {
  const c = mergeContent(input);
  if (!SERIF_FONTS.includes(c.theme.serif)) c.theme.serif = 'Playfair Display';
  if (!SANS_FONTS.includes(c.theme.sans)) c.theme.sans = 'Jost';
  (['gold', 'goldLight', 'red', 'bg'] as const).forEach((k) => { if (!isHex(c.theme[k])) throw new Error(`El color "${k}" no es válido (usa formato #rrggbb).`); });
  if (!/^\d{8,15}$/.test(c.contactInfo.whatsapp.replace(/\D/g, ''))) throw new Error('El número de WhatsApp debe incluir código de país (solo números, 8 a 15 dígitos).');
  return c;
}

export async function saveDraft(content: SiteContent): Promise<R> {
  try {
    const s = await requireRole(CONTENT_ROLES); const clean = sanitize(content);
    const sb = await supabaseServer();
    const { error } = await sb.from('site_content').upsert({ key: 'draft', data: clean, updated_at: new Date().toISOString(), updated_by: s.user.id });
    if (error) throw error; return { ok: true };
  } catch (e) { return fail(e); }
}

export async function publishContent(content: SiteContent): Promise<R> {
  try {
    const s = await requireRole(CONTENT_ROLES); const clean = sanitize(content);
    const sb = await supabaseServer(); const now = new Date().toISOString();
    const { error } = await sb.from('site_content').upsert([
      { key: 'draft', data: clean, updated_at: now, updated_by: s.user.id },
      { key: 'published', data: clean, updated_at: now, updated_by: s.user.id },
    ]);
    if (error) throw error; await refresh(); return { ok: true };
  } catch (e) { return fail(e); }
}

export async function discardDraft(): Promise<R> {
  try {
    await requireRole(CONTENT_ROLES); const sb = await supabaseServer();
    const { error } = await sb.from('site_content').delete().eq('key', 'draft'); if (error) throw error;
    revalidatePath('/admin/sitio'); return { ok: true };
  } catch (e) { return fail(e); }
}
