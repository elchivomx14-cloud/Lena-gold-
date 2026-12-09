import { supabaseServer } from '../../../../lib/supabase/server';
import { getSession, CONTENT_ROLES } from '../../../../lib/auth';
import CategoriesManager from '../../../../components/admin/CategoriesManager';

export default async function Categories() {
  const sb = await supabaseServer(); const s = await getSession();
  const [{ data: cats }, { data: links }] = await Promise.all([
    sb.from('categories').select('*').order('sort_order').order('name'), sb.from('product_categories').select('category_id'),
  ]);
  const counts: Record<string, number> = {}; (links ?? []).forEach((l: any) => (counts[l.category_id] = (counts[l.category_id] || 0) + 1));
  return <CategoriesManager initial={cats ?? []} counts={counts} canEdit={CONTENT_ROLES.includes(s!.role!)} />;
}
