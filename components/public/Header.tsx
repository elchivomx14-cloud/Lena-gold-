'use client';
import { useEffect, useState } from 'react';
import { safeHref } from '../../lib/util';
import type { SiteContent } from '../../lib/types';

export default function Header({ content }: { content: SiteContent }) {
  const [s, setS] = useState(false), [open, setOpen] = useState(false), [p, setP] = useState(0);
  useEffect(() => {
    const f = () => { setS(scrollY > 40); setP(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)); };
    f(); addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  const a = content.announcement;
  return (
    <header id="hd" className={s ? 's' : ''}>
      <i className="pg" style={{ transform: `scaleX(${p})` }} />
      {a.enabled && a.text && (a.link ? <a className="ann" href={safeHref(a.link)}>{a.text}</a> : <span className="ann">{a.text}</span>)}
      <div className="wrap nav">
        <a href="#inicio" className="logo" aria-label={content.brand.name}>
          <img src={content.brand.mono} alt={`Logotipo ${content.brand.name}`} />
        </a>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Abrir menú"><i /><i /><i /></button>
        <ul className={'menu' + (open ? ' on' : '')}>
          {content.nav.map((n, i) => <li key={i}><a href={safeHref(n.href)} onClick={() => setOpen(false)}>{n.label}</a></li>)}
        </ul>
      </div>
    </header>
  );
}
