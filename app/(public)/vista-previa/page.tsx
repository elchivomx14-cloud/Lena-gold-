import { redirect } from 'next/navigation';
import PublicSite from '../../../components/public/PublicSite';
import { getCatalog, getDraft } from '../../../lib/data';
import { getSession } from '../../../lib/auth';
import { supabaseServer } from '../../../lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Vista previa · LENA GOLD', robots: { index: false, follow: false } };

// Muestra el BORRADOR del contenido. Solo para personal con sesión iniciada.
export default async function Preview() {
  const s = await getSession();
  if (!s || !s.role) redirect('/admin/login');
  const sb = await supabaseServer();
  const [{ content }, catalog] = await Promise.all([getDraft(), getCatalog(sb)]);
  return <PublicSite content={content} {...catalog} preview />;
}
