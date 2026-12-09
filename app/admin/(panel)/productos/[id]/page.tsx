import { notFound, redirect } from 'next/navigation';
import { supabaseServer } from '../../../../../lib/supabase/server';
import { getSession, CONTENT_ROLES } from '../../../../../lib/auth';
import ProductForm from '../../../../../components/admin/ProductForm';

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const s = await getSession();
  if (!s?.role || !CONTENT_ROLES.includes(s.role)) redirect('/admin/productos');
  const sb = await supabaseServer();
  const { data: cats } = await sb.from('categories').select('id,name').order('sort_order');
  if (id === 'nuevo') return <ProductForm categories={cats ?? []} />;
  const { data: p } = await sb.from('products').select('*, product_images(url,thumb_url,ratio,sort_order), product_categories(category_id)').eq('id', id).maybeSingle();
  if (!p) notFound();
  const init = {
    id: p.id, name: p.name, slug: p.slug, description: p.description ?? '', price: p.price ?? '', compare_price: p.compare_price ?? '', sku: p.sku ?? '',
    stock: p.stock ?? '', weight: p.weight ?? '', length: p.length ?? '', video_url: p.video_url ?? '', variants: p.variants ?? [],
    featured: p.featured, is_new: p.is_new, active: p.active, category_ids: p.product_categories.map((c: any) => c.category_id),
    images: [...p.product_images].sort((a: any, b: any) => a.sort_order - b.sort_order).map((m: any) => ({ url: m.url, thumb_url: m.thumb_url, ratio: Number(m.ratio) })),
  };
  return <ProductForm categories={cats ?? []} initial={init as any} />;
}
