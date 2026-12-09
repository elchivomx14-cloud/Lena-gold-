import { redirect } from 'next/navigation';
import { getSession, CONTENT_ROLES } from '../../../../lib/auth';
import { getDraft } from '../../../../lib/data';
import SiteEditor from '../../../../components/admin/SiteEditor';

export default async function Site() {
  const s = await getSession();
  if (!s?.role || !CONTENT_ROLES.includes(s.role)) redirect('/admin');
  const { content, hasDraft } = await getDraft();
  return <SiteEditor initial={content} hasDraft={hasDraft} />;
}
