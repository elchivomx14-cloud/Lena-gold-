import Link from 'next/link';
import { supabaseServer } from '../../../../lib/supabase/server';
import { getSession, CONTENT_ROLES } from '../../../../lib/auth';
import ToggleActive from '../../../../components/admin/ToggleActive';

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string; estado?: string }> }) {
  const { q = '', cat = '', estado = '' } = await searchParams;
  const sb = await supabaseServer(); const s = await getSession(); const canEdit = CONTENT_ROLES.includes(s!.role!);
  const [{ data: cats }, { data: all }] = await Promise.all([
    sb.from('categories').select('id,name').order('sort_order'),
    sb.from('products').select('*, product_images(thumb_url,sort_order), product_categories(category_id)').order('created_at', { ascending: false }),
  ]);
  const term = q.trim().toLowerCase();
  const list = (all ?? []).filter((p: any) =>
    (!term || p.name.toLowerCase().includes(term) || (p.sku || '').toLowerCase().includes(term)) &&
    (!cat || p.product_categories.some((c: any) => c.category_id === cat)) &&
    (!estado || (estado === 'activo' ? p.active : estado === 'oculto' ? !p.active : estado === 'agotado' ? p.stock === 0 : true)));
  const cname = Object.fromEntries((cats ?? []).map((c: any) => [c.id, c.name]));
  return (<>
    <div className="top"><div><h1>Productos</h1><p>{list.length} de {all?.length ?? 0} productos</p></div>
      {canEdit && <Link className="btn gold" href="/admin/productos/nuevo">+ Nuevo producto</Link>}</div>
    <form className="card row" style={{ marginBottom: 18 }}>
      <input type="text" name="q" defaultValue={q} placeholder="Buscar por nombre o SKU" style={{ flex: '1 1 220px', width: 'auto' }} />
      <select name="cat" defaultValue={cat} style={{ width: 'auto' }}><option value="">Todas las categorías</option>{(cats ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <select name="estado" defaultValue={estado} style={{ width: 'auto' }}><option value="">Todos</option><option value="activo">Publicados</option><option value="oculto">Ocultos</option><option value="agotado">Agotados</option></select>
      <button className="btn">Filtrar</button>{(q || cat || estado) && <Link className="btn line" href="/admin/productos">Limpiar</Link>}
    </form>
    <div className="card" style={{ overflowX: 'auto' }}>
      <table className="t"><thead><tr><th></th><th>Producto</th><th>Categorías</th><th>Inventario</th><th>Precio</th><th>Publicado</th><th></th></tr></thead><tbody>
        {list.map((p: any) => {
          const img = [...(p.product_images ?? [])].sort((a: any, b: any) => a.sort_order - b.sort_order)[0];
          return (<tr key={p.id}>
            <td style={{ width: 70 }}>{img && <img className="thumb" src={img.thumb_url} alt="" />}</td>
            <td><b>{p.name}</b>{p.featured && <span className="tag">Destacado</span>}{p.is_new && <span className="tag">Nuevo</span>}<br /><small style={{ color: 'var(--mut)' }}>{p.sku || 'sin SKU'}</small></td>
            <td>{p.product_categories.map((c: any) => <span className="tag" key={c.category_id}>{cname[c.category_id]}</span>)}</td>
            <td>{p.stock == null ? <span style={{ color: 'var(--mut)' }}>sin control</span> : <span className={'tag ' + (p.stock === 0 ? 'low' : p.stock <= 3 ? 'low' : 'on')}>{p.stock === 0 ? 'Agotado' : p.stock + ' uds'}</span>}</td>
            <td>{p.price != null ? `$${Number(p.price).toFixed(2)}` : '—'}</td>
            <td>{canEdit ? <ToggleActive id={p.id} active={p.active} /> : <span className={'tag ' + (p.active ? 'on' : 'off')}>{p.active ? 'Sí' : 'No'}</span>}</td>
            <td>{canEdit && <Link className="btn line sm" href={`/admin/productos/${p.id}`}>Editar</Link>}</td>
          </tr>);
        })}
        {list.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 36, color: 'var(--mut)' }}>No hay productos con esos filtros.</td></tr>}
      </tbody></table>
    </div>
  </>);
}
