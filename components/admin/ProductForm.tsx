'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { deleteProduct, saveProduct, type ProductInput } from '../../app/admin/actions';
import { uploadProductPhoto, uploadVideo } from '../../lib/upload';
import { slugify } from '../../lib/util';

const EMPTY: ProductInput = {
  name: '', slug: '', description: '', price: '', compare_price: '', sku: '', stock: '', weight: '', length: '', video_url: '',
  variants: [], featured: false, is_new: false, active: true, category_ids: [], images: [],
};

export default function ProductForm({ categories, initial }: { categories: { id: string; name: string }[]; initial?: ProductInput }) {
  const [f, setF] = useState<ProductInput>(initial ?? EMPTY);
  const [msg, setMsg] = useState<{ t: 'ok' | 'err'; s: string } | null>(null);
  const [busy, setBusy] = useState(false), [pending, start] = useTransition();
  const [slugTouched, setSlugTouched] = useState(!!initial);
  const router = useRouter();
  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => setF((p) => ({ ...p, [k]: v }));
  const disc = Number(f.compare_price) > 0 && Number(f.price) > 0 && Number(f.compare_price) > Number(f.price)
    ? Math.round((1 - Number(f.price) / Number(f.compare_price)) * 100) : 0;

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return; setBusy(true); setMsg(null);
    try {
      const up = []; for (const file of Array.from(files)) up.push(await uploadProductPhoto(file));
      setF((p) => ({ ...p, images: [...p.images, ...up] }));
    } catch (e: any) { setMsg({ t: 'err', s: e.message }); }
    setBusy(false);
  }
  async function addVideo(files: FileList | null) {
    if (!files?.[0]) return; setBusy(true); setMsg(null);
    try { set('video_url', await uploadVideo(files[0])); } catch (e: any) { setMsg({ t: 'err', s: e.message }); }
    setBusy(false);
  }
  const move = (i: number, d: number) => setF((p) => { const a = [...p.images], j = i + d; if (j < 0 || j >= a.length) return p; [a[i], a[j]] = [a[j], a[i]]; return { ...p, images: a }; });
  const main = (i: number) => setF((p) => { const a = [...p.images]; const [m] = a.splice(i, 1); return { ...p, images: [m, ...a] }; });
  const del = (i: number) => setF((p) => ({ ...p, images: p.images.filter((_, k) => k !== i) }));
  const setVar = (i: number, k: 'label' | 'sku' | 'stock', v: any) => setF((p) => ({ ...p, variants: p.variants.map((x, j) => (j === i ? { ...x, [k]: k === 'stock' ? (v === '' ? null : Number(v)) : v } : x)) }));

  function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    start(async () => {
      const r = await saveProduct(f);
      if (r.ok) { setMsg({ t: 'ok', s: 'Guardado. Ya se ve en la tienda.' }); if (!f.id) router.replace(`/admin/productos/${r.id}`); else router.refresh(); setF((p) => ({ ...p, id: r.id })); }
      else setMsg({ t: 'err', s: r.error });
    });
  }
  function remove() {
    if (!f.id || !confirm('¿Eliminar este producto definitivamente? Esta acción no se puede deshacer.')) return;
    start(async () => { const r = await deleteProduct(f.id!); if (r.ok) router.push('/admin/productos'); else setMsg({ t: 'err', s: r.error }); });
  }

  return (
    <form onSubmit={submit}>
      <div className="top"><div><h1>{f.id ? 'Editar producto' : 'Nuevo producto'}</h1><p><Link href="/admin/productos">← Volver a productos</Link></p></div></div>
      {msg && <div className={'msg ' + msg.t}>{msg.s}</div>}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(340px,1fr))' }}>
        <div className="grid">
          <div className="card"><h2>Información</h2>
            <label className="f"><span>Nombre *</span><input type="text" required value={f.name} onChange={(e) => { set('name', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)); }} /></label>
            <label className="f"><span>URL amigable</span><input type="text" value={f.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)); }} /></label>
            <label className="f"><span>Descripción</span><textarea value={f.description} onChange={(e) => set('description', e.target.value)} /></label>
            <div className="cols">
              <label className="f"><span>Peso (ej. 9.9 g)</span><input type="text" value={f.weight} onChange={(e) => set('weight', e.target.value)} /></label>
              <label className="f"><span>Largo (ej. 60 cm)</span><input type="text" value={f.length} onChange={(e) => set('length', e.target.value)} /></label>
            </div>
          </div>
          <div className="card"><h2>Precio e inventario</h2>
            <p className="hint">El precio solo se muestra en la web si activas “Mostrar precios” en Sitio web → Colección.</p>
            <div className="cols">
              <label className="f"><span>Precio</span><input type="number" min="0" step="0.01" value={f.price} onChange={(e) => set('price', e.target.value)} /></label>
              <label className="f"><span>Precio anterior {disc ? `(−${disc}%)` : ''}</span><input type="number" min="0" step="0.01" value={f.compare_price} onChange={(e) => set('compare_price', e.target.value)} /></label>
              <label className="f"><span>SKU</span><input type="text" value={f.sku} onChange={(e) => set('sku', e.target.value)} /></label>
              <label className="f"><span>Existencias (vacío = sin control)</span><input type="number" min="0" step="1" value={f.stock} onChange={(e) => set('stock', e.target.value)} /></label>
            </div>
          </div>
          <div className="card"><h2>Variantes</h2>
            <p className="hint">Tallas, materiales, colores o modelos. Ej.: “Oro 18k · 50 cm”.</p>
            {f.variants.map((v, i) => (
              <div className="row" key={i} style={{ marginBottom: 8 }}>
                <input type="text" placeholder="Variante" value={v.label} onChange={(e) => setVar(i, 'label', e.target.value)} style={{ flex: '2 1 160px', width: 'auto' }} />
                <input type="text" placeholder="SKU" value={v.sku ?? ''} onChange={(e) => setVar(i, 'sku', e.target.value)} style={{ flex: '1 1 90px', width: 'auto' }} />
                <input type="number" min="0" placeholder="Stock" value={v.stock ?? ''} onChange={(e) => setVar(i, 'stock', e.target.value)} style={{ flex: '1 1 80px', width: 'auto' }} />
                <button type="button" className="btn line sm" onClick={() => set('variants', f.variants.filter((_, j) => j !== i))}>Quitar</button>
              </div>))}
            <button type="button" className="btn line sm" onClick={() => set('variants', [...f.variants, { label: '', sku: '', stock: null }])}>+ Agregar variante</button>
          </div>
        </div>
        <div className="grid" style={{ alignContent: 'start' }}>
          <div className="card"><h2>Publicación</h2>
            {([['active', 'Publicado en la tienda'], ['featured', 'Destacado (aparece primero)'], ['is_new', 'Marcar como nuevo']] as const).map(([k, l]) => (
              <label key={k} className="row" style={{ marginBottom: 10 }}><span className="sw"><input type="checkbox" checked={f[k]} onChange={(e) => set(k, e.target.checked)} /><i /></span>{l}</label>))}
            <h2 style={{ marginTop: 18 }}>Categorías</h2>
            {categories.map((c) => (
              <label key={c.id} className="row" style={{ marginBottom: 6 }}><input type="checkbox" checked={f.category_ids.includes(c.id)} onChange={(e) => set('category_ids', e.target.checked ? [...f.category_ids, c.id] : f.category_ids.filter((x) => x !== c.id))} />{c.name}</label>))}
          </div>
          <div className="card"><h2>Fotografías</h2>
            <p className="hint">La primera es la principal. Se optimizan automáticamente (versión grande para el zoom y miniatura).</p>
            <div className="imgs">
              {f.images.map((m, i) => (
                <div className="im" key={m.url}>{i === 0 && <span className="badge">Principal</span>}<img src={m.thumb_url} alt="" />
                  <div className="bar">{i > 0 && <button type="button" onClick={() => main(i)} title="Hacer principal">★</button>}
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0}>‹</button><button type="button" onClick={() => move(i, 1)} disabled={i === f.images.length - 1}>›</button>
                    <button type="button" onClick={() => del(i)} title="Quitar">✕</button></div></div>))}
            </div>
            <label className="drop" style={{ display: 'block', marginTop: 12 }}>{busy ? 'Subiendo…' : '+ Subir fotos (puedes elegir varias)'}
              <input type="file" accept="image/*" multiple hidden disabled={busy} onChange={(e) => { addPhotos(e.target.files); e.target.value = ''; }} /></label>
          </div>
          <div className="card"><h2>Video</h2>
            <label className="f"><span>Enlace (YouTube, Vimeo o archivo)</span><input type="url" placeholder="https://" value={f.video_url} onChange={(e) => set('video_url', e.target.value)} /></label>
            <label className="btn line sm" style={{ cursor: 'pointer' }}>Subir video (máx. 50 MB)<input type="file" accept="video/*" hidden disabled={busy} onChange={(e) => { addVideo(e.target.files); e.target.value = ''; }} /></label>
          </div>
        </div>
      </div>
      <div className="sticky">
        <button className="btn gold" disabled={pending || busy}>{pending ? 'Guardando…' : 'Guardar producto'}</button>
        <Link className="btn line" href="/admin/productos">Cancelar</Link>
        {f.id && <button type="button" className="btn red" style={{ marginLeft: 'auto' }} onClick={remove} disabled={pending}>Eliminar</button>}
      </div>
    </form>
  );
}
