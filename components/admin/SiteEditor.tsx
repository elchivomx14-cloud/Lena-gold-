'use client';
import { createContext, useContext, useState, useTransition } from 'react';
import { discardDraft, publishContent, saveDraft } from '../../app/admin/actions';
import { uploadSiteImage } from '../../lib/upload';
import { SANS_FONTS, SERIF_FONTS } from '../../lib/content-default';
import type { SectionId, SiteContent } from '../../lib/types';

type Path = (string | number)[];
const Ctx = createContext<{ c: any; set: (p: Path, v: any) => void; setBusy: (b: boolean) => void; err: (s: string) => void }>(null as any);
const get = (o: any, p: Path) => p.reduce((a, k) => a?.[k], o);

function T({ l, p, hint, type = 'text' }: { l: string; p: Path; hint?: string; type?: string }) {
  const { c, set } = useContext(Ctx);
  return <label className="f"><span>{l}</span><input type={type} value={get(c, p) ?? ''} onChange={(e) => set(p, e.target.value)} />{hint && <small style={{ color: 'var(--mut)' }}>{hint}</small>}</label>;
}
function A({ l, p }: { l: string; p: Path }) {
  const { c, set } = useContext(Ctx);
  return <label className="f"><span>{l}</span><textarea value={get(c, p) ?? ''} onChange={(e) => set(p, e.target.value)} /></label>;
}
function Tg({ l, p }: { l: string; p: Path }) {
  const { c, set } = useContext(Ctx);
  return <label className="row" style={{ marginBottom: 14 }}><span className="sw"><input type="checkbox" checked={!!get(c, p)} onChange={(e) => set(p, e.target.checked)} /><i /></span>{l}</label>;
}
function Col({ l, p }: { l: string; p: Path }) {
  const { c, set } = useContext(Ctx);
  return <label className="f"><span>{l}</span><span className="row"><input type="color" value={get(c, p)} onChange={(e) => set(p, e.target.value)} /><code>{get(c, p)}</code></span></label>;
}
function Sel({ l, p, opts }: { l: string; p: Path; opts: string[] }) {
  const { c, set } = useContext(Ctx);
  return <label className="f"><span>{l}</span><select value={get(c, p)} onChange={(e) => set(p, e.target.value)}>{opts.map((o) => <option key={o}>{o}</option>)}</select></label>;
}
function Img({ l, p, raw, hint }: { l: string; p: Path; raw?: boolean; hint?: string }) {
  const { c, set, setBusy, err } = useContext(Ctx); const v = get(c, p);
  return (
    <div className="f"><span style={{ display: 'block', fontSize: '.82rem', fontWeight: 500, color: 'var(--mut)', marginBottom: 5 }}>{l}</span>
      <div className="row">
        {v ? <img src={v} alt="" style={{ height: 64, maxWidth: 160, objectFit: 'contain', background: '#0b0908', borderRadius: 8, padding: 4 }} /> : <span className="tag off">Sin imagen</span>}
        <label className="btn line sm" style={{ cursor: 'pointer' }}>Cambiar imagen
          <input type="file" accept="image/*" hidden onChange={async (e) => {
            const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; setBusy(true);
            try { set(p, await uploadSiteImage(f, raw)); } catch (x: any) { err(x.message); } setBusy(false);
          }} /></label>
      </div>{hint && <small style={{ color: 'var(--mut)' }}>{hint}</small>}</div>
  );
}
function List({ l, p, add }: { l: string; p: Path; add: any }) {
  const { c, set } = useContext(Ctx); const arr: any[] = get(c, p) || [];
  const obj = typeof add === 'object';
  return (
    <div className="f"><span style={{ display: 'block', fontSize: '.82rem', fontWeight: 500, color: 'var(--mut)', marginBottom: 6 }}>{l}</span>
      {arr.map((it, i) => (
        <div className="row" key={i} style={{ marginBottom: 8 }}>
          {obj ? (<>
            <input type="text" placeholder="Texto" value={it.label} onChange={(e) => set([...p, i, 'label'], e.target.value)} style={{ flex: '1 1 140px', width: 'auto' }} />
            <input type="text" placeholder="Enlace (#coleccion, https://…)" value={it.href} onChange={(e) => set([...p, i, 'href'], e.target.value)} style={{ flex: '1 1 160px', width: 'auto' }} />
          </>) : <input type="text" value={it} onChange={(e) => set([...p, i], e.target.value)} style={{ flex: 1, width: 'auto' }} />}
          <button type="button" className="btn line sm" disabled={i === 0} onClick={() => { const a = [...arr]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; set(p, a); }}>↑</button>
          <button type="button" className="btn line sm" disabled={i === arr.length - 1} onClick={() => { const a = [...arr]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; set(p, a); }}>↓</button>
          <button type="button" className="btn line sm" onClick={() => set(p, arr.filter((_, j) => j !== i))}>Quitar</button>
        </div>))}
      <button type="button" className="btn line sm" onClick={() => set(p, [...arr, add])}>+ Agregar</button></div>
  );
}

const SEC: Record<SectionId, string> = { about: 'Nuestra casa', collection: 'Colección (galería)', categories: 'Categorías', financing: 'Financiamiento', instagram: 'Instagram', contact: 'Contacto' };
const TABS = ['Marca y colores', 'Inicio', 'Secciones y orden', 'Colección y categorías', 'Financiamiento y contacto', 'Datos de contacto', 'Menú y pie', 'SEO'];

export default function SiteEditor({ initial, hasDraft }: { initial: SiteContent; hasDraft: boolean }) {
  const [c, setC] = useState<SiteContent>(initial), [tab, setTab] = useState(0), [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ t: 'ok' | 'err'; s: string } | null>(null), [dirty, setDirty] = useState(false), [pending, start] = useTransition();
  const set = (p: Path, v: any) => { setC((prev) => { const n: any = structuredClone(prev); let o = n; p.slice(0, -1).forEach((k) => (o = o[k])); o[p[p.length - 1]] = v; return n; }); setDirty(true); };
  const err = (s: string) => setMsg({ t: 'err', s });

  const save = () => start(async () => { const r = await saveDraft(c); if (r.ok) { setDirty(false); setMsg({ t: 'ok', s: 'Borrador guardado. Aún NO está publicado.' }); } else err(r.error!); });
  const preview = () => {
    const w = window.open('', '_blank');
    start(async () => { const r = await saveDraft(c); if (r.ok) { setDirty(false); if (w) w.location.href = '/vista-previa'; } else { w?.close(); err(r.error!); } });
  };
  const publish = () => {
    if (!confirm('¿Publicar los cambios? Se verán de inmediato en la página pública.')) return;
    start(async () => { const r = await publishContent(c); if (r.ok) { setDirty(false); setMsg({ t: 'ok', s: '¡Publicado! La página pública ya muestra estos cambios.' }); } else err(r.error!); });
  };
  const discard = () => {
    if (!confirm('¿Descartar el borrador y volver a lo publicado?')) return;
    start(async () => { const r = await discardDraft(); if (r.ok) location.reload(); else err(r.error!); });
  };
  const moveSec = (i: number, d: number) => { const a = [...c.sections]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; set(['sections'], a); };

  return (
    <Ctx.Provider value={{ c, set, setBusy, err }}>
      <div className="top"><div><h1>Sitio web</h1><p>Edita textos, imágenes, colores y secciones. Los cambios no se ven en la web hasta que pulses <b>Publicar</b>.</p></div>
        <div className="row">{hasDraft && <button className="btn line sm" onClick={discard} disabled={pending}>Descartar borrador</button>}</div></div>
      {msg && <div className={'msg ' + msg.t}>{msg.s}</div>}
      <div className="tabs">{TABS.map((t, i) => <button key={t} className={i === tab ? 'on' : ''} onClick={() => setTab(i)}>{t}</button>)}</div>

      {tab === 0 && <div className="grid g2">
        <div className="card"><h2>Marca</h2><T l="Nombre de la joyería" p={['brand', 'name']} />
          <Img l="Logotipo principal (inicio y pie de página)" p={['brand', 'logo']} hint="Ideal: PNG o WebP con fondo transparente." />
          <Img l="Logotipo pequeño (menú superior)" p={['brand', 'mono']} />
          <Img l="Favicon (icono de la pestaña)" p={['brand', 'favicon']} raw hint="PNG o SVG cuadrado, mínimo 64×64 px." /></div>
        <div className="card"><h2>Colores y tipografías</h2>
          <div className="cols"><Col l="Dorado" p={['theme', 'gold']} /><Col l="Dorado claro" p={['theme', 'goldLight']} /><Col l="Rojo" p={['theme', 'red']} /><Col l="Fondo" p={['theme', 'bg']} /></div>
          <Sel l="Tipografía de títulos" p={['theme', 'serif']} opts={SERIF_FONTS} /><Sel l="Tipografía de textos" p={['theme', 'sans']} opts={SANS_FONTS} />
          <h2 style={{ marginTop: 14 }}>Aviso superior</h2><Tg l="Mostrar barra de aviso" p={['announcement', 'enabled']} />
          <T l="Texto" p={['announcement', 'text']} /><T l="Enlace (opcional)" p={['announcement', 'link']} /></div>
      </div>}

      {tab === 1 && <div className="grid g2">
        <div className="card"><h2>Portada</h2><T l="Etiqueta superior" p={['hero', 'eyebrow']} /><T l="Título" p={['hero', 'title']} /><T l="Eslogan" p={['hero', 'tagline']} /><A l="Descripción" p={['hero', 'lead']} />
          <T l="Texto vertical lateral" p={['hero', 'sideText']} /><T l="Texto del indicador “Descubre”" p={['hero', 'cueLabel']} /></div>
        <div className="card"><h2>Botones de la portada</h2><T l="Botón 1 · texto" p={['hero', 'cta1Label']} /><T l="Botón 1 · enlace" p={['hero', 'cta1Href']} />
          <T l="Botón 2 · texto" p={['hero', 'cta2Label']} /><T l="Botón 2 · enlace" p={['hero', 'cta2Href']} />
          <h2 style={{ marginTop: 14 }}>Cinta de texto</h2><Tg l="Mostrar cinta" p={['marquee', 'enabled']} /><List l="Frases" p={['marquee', 'items']} add="Nueva frase" /></div>
      </div>}

      {tab === 2 && <div className="grid g2">
        <div className="card"><h2>Orden y visibilidad</h2><p className="hint">Usa las flechas para cambiar el orden en la página. El interruptor muestra u oculta la sección.</p>
          {c.sections.map((s, i) => (
            <div className="row" key={s.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
              <label className="sw"><input type="checkbox" checked={s.enabled} onChange={(e) => set(['sections', i, 'enabled'], e.target.checked)} /><i /></label>
              <b style={{ flex: 1, opacity: s.enabled ? 1 : 0.45 }}>{SEC[s.id]}</b>
              <button className="btn line sm" disabled={i === 0} onClick={() => moveSec(i, -1)}>↑</button><button className="btn line sm" disabled={i === c.sections.length - 1} onClick={() => moveSec(i, 1)}>↓</button>
            </div>))}</div>
        <div className="card"><h2>Sección “Nuestra casa”</h2><T l="Etiqueta" p={['about', 'eyebrow']} /><T l="Título" p={['about', 'title']} /><T l="Parte dorada del título" p={['about', 'accent']} /><A l="Texto" p={['about', 'text']} /><List l="Frases destacadas" p={['about', 'stats']} add="Nueva frase" /></div>
      </div>}

      {tab === 3 && <div className="grid g2">
        <div className="card"><h2>Colección</h2><T l="Etiqueta" p={['collection', 'eyebrow']} /><T l="Título" p={['collection', 'title']} /><T l="Parte dorada" p={['collection', 'accent']} /><T l="Texto del filtro “todas”" p={['collection', 'allLabel']} />
          <Tg l="Mostrar precios en la galería" p={['collection', 'showPrices']} /><T l="Moneda (código, ej. USD)" p={['collection', 'currency']} /></div>
        <div className="card"><h2>Categorías</h2><T l="Etiqueta" p={['categories', 'eyebrow']} /><T l="Título" p={['categories', 'title']} /><T l="Parte dorada" p={['categories', 'accent']} />
          <T l="Texto si la categoría está vacía" p={['categories', 'emptyText']} /><T l="Mensaje de WhatsApp" p={['categories', 'waMessage']} hint="Usa {categoria} para insertar el nombre de la categoría." />
          <p className="hint">Los nombres y el orden de las categorías se editan en el menú “Categorías”.</p></div>
      </div>}

      {tab === 4 && <div className="grid g2">
        <div className="card"><h2>Financiamiento</h2><T l="Etiqueta destacada" p={['financing', 'pill']} /><T l="Título" p={['financing', 'title']} /><A l="Mensaje" p={['financing', 'text']} /><T l="Texto del botón" p={['financing', 'buttonLabel']} /><T l="Palabra de fondo" p={['financing', 'watermark']} />
          <p className="hint">El botón abre WhatsApp con el mensaje definido en “Datos de contacto”. No se publican tasas ni condiciones que no escribas tú.</p></div>
        <div className="card"><h2>Instagram</h2><T l="Texto" p={['instagram', 'heading']} /><T l="Parte dorada" p={['instagram', 'accent']} /><T l="Texto del botón" p={['instagram', 'buttonLabel']} />
          <h2 style={{ marginTop: 14 }}>Sección de contacto</h2><T l="Etiqueta" p={['contact', 'eyebrow']} /><T l="Título" p={['contact', 'title']} /><T l="Parte dorada" p={['contact', 'accent']} /><A l="Texto" p={['contact', 'text']} /><T l="Texto del botón" p={['contact', 'buttonLabel']} /></div>
      </div>}

      {tab === 5 && <div className="card"><h2>Datos de contacto y redes</h2><div className="cols">
        <T l="WhatsApp (con código de país, solo números)" p={['contactInfo', 'whatsapp']} hint="Ej.: 15029018217" /><T l="WhatsApp (como se muestra)" p={['contactInfo', 'whatsappDisplay']} />
        <T l="Enlace de Instagram" p={['contactInfo', 'instagramUrl']} /><T l="Usuario de Instagram (como se muestra)" p={['contactInfo', 'instagramHandle']} />
        <T l="Correo electrónico (opcional)" p={['contactInfo', 'email']} /><T l="Dirección (opcional)" p={['contactInfo', 'address']} /><T l="Horario de atención (opcional)" p={['contactInfo', 'hours']} /></div>
        <A l="Mensaje automático de WhatsApp" p={['contactInfo', 'whatsappMessage']} /></div>}

      {tab === 6 && <div className="grid g2"><div className="card"><h2>Menú de navegación</h2><List l="Enlaces del menú" p={['nav']} add={{ label: 'Nuevo', href: '#' }} />
        <p className="hint">Enlaces internos: #nosotros, #coleccion, #categorias, #financiamiento, #contacto. También puedes usar https://…</p></div>
        <div className="card"><h2>Pie de página</h2><T l="Texto" p={['footer', 'text']} /></div></div>}

      {tab === 7 && <div className="card"><h2>SEO y redes sociales</h2><T l="Título de la página (Google)" p={['seo', 'title']} /><A l="Descripción (Google)" p={['seo', 'description']} />
        <Img l="Imagen para compartir en redes" p={['seo', 'image']} hint="Recomendado 1200×630 px." /></div>}

      <div className="sticky">
        <button className="btn line" onClick={save} disabled={pending || busy}>Guardar borrador</button>
        <button className="btn" onClick={preview} disabled={pending || busy}>Vista previa</button>
        <button className="btn gold" onClick={publish} disabled={pending || busy}>Publicar cambios</button>
        <span style={{ color: 'var(--mut)', fontSize: '.88rem' }}>{busy ? 'Subiendo imagen…' : dirty ? 'Cambios sin guardar' : ''}</span>
      </div>
    </Ctx.Provider>
  );
}
