import Link from 'next/link';
import { supabaseServer } from '../../../lib/supabase/server';
import { getSession, CONTENT_ROLES } from '../../../lib/auth';

export default async function Dashboard() {
  const sb = await supabaseServer(); const s = await getSession();
  const [{ data: products }, { count: cats }, { data: pub }, { data: draft }] = await Promise.all([
    sb.from('products').select('id,name,active,stock,featured,is_new,created_at,product_images(thumb_url,sort_order)').order('created_at', { ascending: false }),
    sb.from('categories').select('*', { count: 'exact', head: true }),
    sb.from('site_content').select('updated_at').eq('key', 'published').maybeSingle(),
    sb.from('site_content').select('updated_at').eq('key', 'draft').maybeSingle(),
  ]);
  const p = products ?? [];
  const out = p.filter((x: any) => x.stock === 0), low = p.filter((x: any) => x.stock != null && x.stock > 0 && x.stock <= 3);
  const fmt = (d?: string) => (d ? new Date(d).toLocaleString('es-US', { dateStyle: 'medium', timeStyle: 'short' }) : '—');
  const unpublished = draft && (!pub || draft.updated_at > pub.updated_at);
  const stats = [
    ['Productos', p.length, ''], ['Publicados', p.filter((x: any) => x.active).length, ''], ['Desactivados', p.filter((x: any) => !x.active).length, ''],
    ['Destacados', p.filter((x: any) => x.featured).length, ''], ['Agotados', out.length, out.length ? 'warn' : ''], ['Poco inventario (≤3)', low.length, low.length ? 'warn' : ''], ['Categorías', cats ?? 0, ''],
  ];
  return (<>
    <div className="top"><div><h1>Panel</h1><p>Bienvenido/a, {s?.name}. Datos reales de tu tienda.</p></div>
      <div className="row"><Link className="btn gold" href="/admin/productos/nuevo">+ Nuevo producto</Link></div></div>
    {unpublished && CONTENT_ROLES.includes(s!.role!) && <div className="msg err">Tienes cambios del sitio web guardados como borrador que aún no están publicados. <Link href="/admin/sitio" style={{ textDecoration: 'underline' }}>Ir al editor</Link></div>}
    <div className="grid g4">{stats.map(([l, v, c]) => <div key={l as string} className={'card stat ' + c}><b>{v as number}</b><span>{l}</span></div>)}</div>
    <div className="grid g2" style={{ marginTop: 18 }}>
      <div className="card"><h2>Últimos productos</h2>
        {p.length === 0 ? <p>Aún no hay productos. <Link href="/admin/productos/nuevo" style={{ color: 'var(--gold)' }}>Crea el primero</Link>.</p> :
          <table className="t"><tbody>{p.slice(0, 6).map((x: any) => (
            <tr key={x.id}><td style={{ width: 64 }}>{x.product_images?.[0] && <img className="thumb" src={[...x.product_images].sort((a: any, b: any) => a.sort_order - b.sort_order)[0].thumb_url} alt="" />}</td>
              <td><Link href={`/admin/productos/${x.id}`}><b>{x.name}</b></Link><br /><small>{new Date(x.created_at).toLocaleDateString('es-US')}</small></td>
              <td><span className={'tag ' + (x.active ? 'on' : 'off')}>{x.active ? 'Publicado' : 'Oculto'}</span></td></tr>))}</tbody></table>}
      </div>
      <div className="card"><h2>Sitio web</h2>
        <p>Última publicación: <b>{fmt(pub?.updated_at)}</b></p>
        <p>Último borrador guardado: <b>{fmt(draft?.updated_at)}</b></p>
        {out.length > 0 && <p>Agotados: {out.slice(0, 5).map((x: any) => x.name).join(', ')}{out.length > 5 ? '…' : ''}</p>}
        <p style={{ color: 'var(--mut)', fontSize: '.9rem' }}>Ventas, pedidos y clientes se activarán cuando la tienda tenga carrito y pago en línea (etapas siguientes). Por eso no se muestran cifras de ventas todavía: no se inventan datos.</p>
      </div>
    </div>
  </>);
}
