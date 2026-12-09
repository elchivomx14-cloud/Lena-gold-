'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { signOut } from '../../app/admin/actions';

const I = (d: string) => <svg viewBox="0 0 24 24"><path d={d} /></svg>;
const ICONS = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 7.500h.01',
  web: 'M3 5h18v14H3zM3 9h18M8 13h8',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  out: 'M9 21H5V3h4M16 17l5-5-5-5M21 12H9',
};

export default function Sidebar({ children, name, role, canEdit }: { children: React.ReactNode; name: string; role: string; canEdit: boolean }) {
  const path = usePathname(), [open, setOpen] = useState(false);
  const L = ({ href, icon, label }: { href: string; icon: keyof typeof ICONS; label: string }) => (
    <Link href={href} className={path === href || (href !== '/admin' && path.startsWith(href)) ? 'on' : ''} onClick={() => setOpen(false)}>{I(ICONS[icon])}{label}</Link>
  );
  return (
    <div className="shell">
      <div className="mbar"><b style={{ letterSpacing: '.18em' }}>LENA GOLD</b><button onClick={() => setOpen(!open)} aria-label="Menú">☰</button></div>
      <aside className={'side' + (open ? ' open' : '')}>
        <div className="brand"><img src="/brand/mono.webp" alt="" /><b>LENA GOLD</b></div>
        <L href="/admin" icon="home" label="Panel" />
        <L href="/admin/productos" icon="box" label="Productos" />
        <L href="/admin/categorias" icon="tag" label="Categorías" />
        {canEdit && <L href="/admin/sitio" icon="web" label="Sitio web" />}
        <span className="sp" />
        <a href="/" target="_blank" rel="noopener">{I(ICONS.eye)}Ver sitio público</a>
        <div className="who">{name}<br />Rol: {role}</div>
        <form action={signOut}><button className="lnk">{I(ICONS.out)}Cerrar sesión</button></form>
      </aside>
      <main className="pn">{children}</main>
    </div>
  );
}
