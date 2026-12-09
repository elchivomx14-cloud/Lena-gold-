import { redirect } from 'next/navigation';
import { getSession, CONTENT_ROLES } from '../../../lib/auth';
import Sidebar from '../../../components/admin/Sidebar';
import { signOut } from '../actions';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  if (!s) redirect('/admin/login');
  if (!s.role) {
    return (
      <div className="auth"><div className="box">
        <h1>Sin acceso al panel</h1>
        <p>Tu cuenta ({s.user.email}) todavía no tiene un rol asignado. Pide al superadministrador que te dé acceso.</p>
        <form action={signOut}><button className="btn" style={{ width: '100%' }}>Cerrar sesión</button></form>
      </div></div>
    );
  }
  return <Sidebar name={s.name} role={s.role} canEdit={CONTENT_ROLES.includes(s.role)}>{children}</Sidebar>;
}
