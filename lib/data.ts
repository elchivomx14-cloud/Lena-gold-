import { supabasePublic, supabaseServer } from './supabase/server';
import { DEFAULT_CONTENT, mergeContent } from './content-default';
import type { Category, PublicProduct, SiteContent } from './types';

const configured = () => !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function getPublished(): Promise<SiteContent> {
  if (!configured()) return DEFAULT_CONTENT;
  try {
    const { data } = await supabasePublic().from('site_content').select('data').eq('key', 'published').maybeSingle();
    return mergeContent(data?.data);
  } catch { return DEFAULT_CONTENT; }
}

// Borrador: solo para administradores (usa su sesión).
export async function getDraft(): Promise<{ content: SiteContent; hasDraft: boolean }> {
  const sb = await supabaseServer();
  const { data } = await sb.from('site_content').select('key, data');
  const d = data?.find((r: any) => r.key === 'draft'), p = data?.find((r: any) => r.key === 'published');
  return { content: mergeContent(d?.data ?? p?.data), hasDraft: !!d };
}

export async function getCatalog(client?: any): Promise<{ categories: Category[]; products: PublicProduct[] }> {
  if (!client && !configured()) return { categories: [], products: [] };
  try {
    const sb = client ?? supabasePublic();
    const [c, p] = await Promise.all([
      sb.from('categories').select('*').eq('active', true).order('sort_order').order('name'),
      sb.from('products').select('*, product_images(url, thumb_url, ratio, sort_order), product_categories(category_id)')
        .eq('active', true).order('featured', { ascending: false }).order('sort_order').order('created_at'),
    ]);
    const products: PublicProduct[] = (p.data ?? []).map((x: any) => ({
      ...x,
      images: [...(x.product_images ?? [])].sort((a: any, b: any) => a.sort_order - b.sort_order),
      cats: (x.product_categories ?? []).map((r: any) => r.category_id),
    }));
    return { categories: c.data ?? [], products };
  } catch { return { categories: [], products: [] }; }
}
