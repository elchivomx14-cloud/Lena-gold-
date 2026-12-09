import Header from './Header';
import Effects from './Effects';
import Gallery from './Gallery';
import { fontsHref, isHex, safeHref, waLink } from '../../lib/util';
import type { Category, PublicProduct, SiteContent } from '../../lib/types';

const WA_ICON = 'M20.5 3.5A11.8 11.8 0 0 0 12 0 12 12 0 0 0 1.7 17.9L0 24l6.3-1.6A12 12 0 0 0 24 12c0-3.2-1.2-6.2-3.5-8.5zM12 22a10 10 0 0 1-5.1-1.4l-.4-.2-3.700 1 1-3.600-.2-.4A10 10 0 1 1 12 22zm5.500-7.500c-.3-.1-1.800-.9-2.100-1-.3-.1-.5-.1-.7.200l-1 1.200c-.2.200-.4.200-.6.100a8.200 8.200 0 0 1-4-3.500c-.3-.5.300-.5.900-1.600.1-.2 0-.4 0-.5l-1-2.300c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.100-.8.400s-1 1-1 2.400 1 2.800 1.200 3c.1.200 2 3.100 4.900 4.300 1.800.8 2.500.8 3.400.7.600-.1 1.800-.7 2-1.400.3-.7.300-1.300.2-1.400-.1-.1-.3-.2-.6-.3z';

const themeCss = (t: SiteContent['theme']) => {
  const g = isHex(t.gold) ? t.gold : '#d4af37', gl = isHex(t.goldLight) ? t.goldLight : '#f3d98b', r = isHex(t.red) ? t.red : '#c1121f', bg = isHex(t.bg) ? t.bg : '#050404';
  return `:root{--gold:${g};--gold2:${gl};--red:${r};--bg:${bg};--red2:color-mix(in srgb,${r} 65%,black);` +
    `--gg:linear-gradient(135deg,color-mix(in srgb,${g} 55%,black),${gl} 45%,${g} 60%,color-mix(in srgb,${g} 55%,black));` +
    `--serif:'${t.serif}',Georgia,'Times New Roman',serif;--sans:'${t.sans}',system-ui,-apple-system,'Segoe UI',sans-serif}`;
};

type Props = { content: SiteContent; categories: Category[]; products: PublicProduct[]; preview?: boolean };

export default function PublicSite({ content: c, categories, products, preview }: Props) {
  const wa = (msg: string) => waLink(c.contactInfo.whatsapp, msg);
  const mainWa = wa(c.contactInfo.whatsappMessage);
  const hasProducts = (id: string) => products.some((p) => p.cats.includes(id));
  const ig = safeHref(c.contactInfo.instagramUrl);
  const IgIcon = ({ s = 30 }: { s?: number }) => (
    <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" /></svg>
  );

  const sections: Record<string, React.ReactNode> = {
    about: (
      <section className="about" id="nosotros"><div className="wrap rv">
        <div className="eyebrow">{c.about.eyebrow}</div>
        <h2>{c.about.title} <span className="gold">{c.about.accent}</span></h2>
        <p>{c.about.text}</p>
        <div className="stats">{c.about.stats.map((s, i) => <div key={i}>{s}</div>)}</div>
      </div></section>
    ),
    collection: (
      <section id="coleccion"><div className="wrap">
        <div className="head rv"><div className="eyebrow">{c.collection.eyebrow}</div><h2>{c.collection.title} <span className="gold">{c.collection.accent}</span></h2></div>
        <Gallery products={products} categories={categories} allLabel={c.collection.allLabel} showPrices={c.collection.showPrices} currency={c.collection.currency} />
      </div></section>
    ),
    categories: (
      <section className="cats" id="categorias"><div className="wrap">
        <div className="head rv"><div className="eyebrow">{c.categories.eyebrow}</div><h2>{c.categories.title} <span className="gold">{c.categories.accent}</span></h2></div>
        <div className="catgrid">
          {categories.map((cat, k) => {
            const has = hasProducts(cat.id);
            const href = has ? '#coleccion' : wa(c.categories.waMessage.replace('{categoria}', cat.name.toLowerCase()));
            return (
              <a key={cat.id} className="cat row rv" href={href} {...(has ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
                <span className="n">{String(k + 1).padStart(2, '0')}</span><b>{cat.name}</b>
                <p>{cat.description || (has ? '' : c.categories.emptyText)}</p><em>→</em>
              </a>
            );
          })}
        </div>
      </div></section>
    ),
    financing: (
      <section className="fin" id="financiamiento"><div className="wrap">
        <style>{`.fin .wrap::before{content:${JSON.stringify(c.financing.watermark)}}`}</style>
        <div className="box rv">
          <span className="pill">{c.financing.pill}</span>
          <h2 className="gold">{c.financing.title}</h2>
          <p>{c.financing.text}</p>
          <a className="btn red" href={mainWa} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d={WA_ICON} /></svg>{c.financing.buttonLabel}
          </a>
        </div>
      </div></section>
    ),
    instagram: (
      <section className="ig"><div className="wrap rv">
        <h3>{c.instagram.heading} <span className="gold">{c.instagram.accent}</span></h3>
        <a className="igbtn" href={ig} target="_blank" rel="noopener noreferrer"><IgIcon />{c.instagram.buttonLabel}</a>
      </div></section>
    ),
    contact: (
      <section className="contact" id="contacto"><div className="wrap">
        <div className="rv"><div className="eyebrow">{c.contact.eyebrow}</div><h2>{c.contact.title} <span className="gold">{c.contact.accent}</span></h2>
          <p>{c.contact.text}</p>
          <a className="btn goldfill" href={mainWa} target="_blank" rel="noopener noreferrer" style={{ marginTop: 14 }}>{c.contact.buttonLabel}</a></div>
        <ul className="list rv">
          <li><a href={mainWa} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 0 1-13.3 7.9L3 21l1.2-4.5A9 9 0 1 1 21 12z" /></svg><div><small>WhatsApp</small><span>{c.contactInfo.whatsappDisplay}</span></div></a></li>
          <li><a href={ig} target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /></svg><div><small>Instagram</small><span>{c.contactInfo.instagramHandle}</span></div></a></li>
          {c.contactInfo.email && <li><a href={`mailto:${c.contactInfo.email}`}><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg><div><small>Correo</small><span>{c.contactInfo.email}</span></div></a></li>}
          {c.contactInfo.address && <li><span><svg viewBox="0 0 24 24"><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></svg><div><small>Ubicación</small><span>{c.contactInfo.address}</span></div></span></li>}
          {c.contactInfo.hours && <li><span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg><div><small>Horario</small><span>{c.contactInfo.hours}</span></div></span></li>}
        </ul>
      </div></section>
    ),
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeCss(c.theme) }} />
      <link rel="stylesheet" href={fontsHref(c.theme.serif, c.theme.sans)} />
      <Effects />
      <Header content={c} />
      <main>
        <section className={'hero' + (c.announcement.enabled && c.announcement.text ? ' hasann' : '')} id="inicio">
          <div className="side">{c.hero.sideText}</div>
          <a href={safeHref(c.nav[1]?.href || '#nosotros')} className="cue" aria-label="Desplazar"><span>{c.hero.cueLabel}</span><i /></a>
          <div className="wrap">
            <div className="frame rv"><i className="ring r1" /><i className="ring r2" />
              <img src={c.brand.logo} alt={`Logotipo oficial ${c.brand.name}`} fetchPriority="high" /></div>
            <div className="rv ht">
              <div className="eyebrow">{c.hero.eyebrow}</div>
              <h1 className="gold">{c.hero.title}</h1>
              <p className="tag">{c.hero.tagline}</p>
              <p className="lead">{c.hero.lead}</p>
              <div className="cta">
                {c.hero.cta1Label && <a href={safeHref(c.hero.cta1Href)} className="btn goldfill">{c.hero.cta1Label}</a>}
                {c.hero.cta2Label && <a href={safeHref(c.hero.cta2Href)} className="btn red">{c.hero.cta2Label}</a>}
              </div>
            </div>
          </div>
        </section>
        {c.marquee.enabled && c.marquee.items.length > 0 && (
          <div className="mq" aria-hidden="true"><div>
            {Array.from({ length: 6 }).flatMap((_, r) => c.marquee.items.flatMap((w, i) => [<span key={`${r}-${i}`}>{w}</span>, <span key={`${r}-${i}d`} className="d">◆</span>]))}
          </div></div>
        )}
        {c.sections.filter((s) => s.enabled).map((s) => <div key={s.id} style={{ display: 'contents' }}>{sections[s.id]}</div>)}
      </main>
      <footer>
        <img src={c.brand.logo} alt={c.brand.name} />
        <div>© {new Date().getFullYear()} {c.brand.name} · {c.footer.text}</div>
      </footer>
      <a className="wa" href={mainWa} target="_blank" rel="noopener noreferrer" aria-label="Escríbenos por WhatsApp"><svg viewBox="0 0 24 24"><path d={WA_ICON} /></svg></a>
      {preview && <div className="pv-bar">VISTA PREVIA del borrador — aún no está publicado <a href="/admin/sitio">Volver al editor</a></div>}
    </>
  );
}
