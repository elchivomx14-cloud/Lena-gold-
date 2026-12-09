'use client';
import { useState, useTransition } from 'react';
import { deleteCategory, saveCategory } from '../../app/admin/actions';
import type { Category } from '../../lib/types';

type Row = { id?: string; name: string; slug: string; description: string; sort_order: number; active: boolean };

export default function CategoriesManager({ initial, counts, canEdit }: { initial: Category[]; counts: Record<string, number>; canEdit: boolean }) {
  const [rows, setRows] = useState<Row[]>(initial.map((c) => ({ ...c, description: c.description ?? '' })));
  const [msg, setMsg] = useState<{ t: 'ok' | 'err'; s: string } | null>(null), [, start] = useTransition();
  const upd = (i: number, k: keyof Row, v: any) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const save = (i: number) => start(async () => {
    const r = await saveCategory(rows[i]);
    if (r.ok) { upd(i, 'id', r.id); setMsg({ t: 'ok', s: `“${rows[i].name}” guardada.` }); } else setMsg({ t: 'err', s: r.error });
  });
  const del = (i: number) => {
    const row = rows[i];
    if (!row.id) return setRows((r) => r.filter((_, j) => j !== i));
    if (!confirm(`¿Eliminar la categoría “${row.name}”? Los productos no se borran, solo dejan de pertenecer a ella.`)) return;
    start(async () => { const r = await deleteCategory(row.id!); if (r.ok) { setRows((x) => x.filter((_, j) => j !== i)); setMsg({ t: 'ok', s: 'Categoría eliminada.' }); } else setMsg({ t: 'err', s: r.error }); });
  };
  return (<>
    <div className="top"><div><h1>Categorías</h1><p>Aparecen en el menú de categorías y en los filtros de la galería (solo las que tienen productos).</p></div>
      {canEdit && <button className="btn gold" onClick={() => setRows([...rows, { name: '', slug: '', description: '', sort_order: rows.length + 1, active: true }])}>+ Nueva categoría</button>}</div>
    {msg && <div className={'msg ' + msg.t}>{msg.s}</div>}
    <div className="grid">
      {rows.map((r, i) => (
        <div className="card" key={r.id ?? 'n' + i}>
          <div className="cols">
            <label className="f"><span>Nombre</span><input type="text" disabled={!canEdit} value={r.name} onChange={(e) => upd(i, 'name', e.target.value)} /></label>
            <label className="f"><span>Descripción corta</span><input type="text" disabled={!canEdit} value={r.description} onChange={(e) => upd(i, 'description', e.target.value)} /></label>
            <label className="f"><span>Orden</span><input type="number" disabled={!canEdit} value={r.sort_order} onChange={(e) => upd(i, 'sort_order', Number(e.target.value))} /></label>
          </div>
          <div className="row">
            <label className="row"><span className="sw"><input type="checkbox" disabled={!canEdit} checked={r.active} onChange={(e) => upd(i, 'active', e.target.checked)} /><i /></span>Visible</label>
            {r.id && <span className="tag">{counts[r.id] || 0} productos</span>}
            {canEdit && <span style={{ marginLeft: 'auto' }} className="row"><button className="btn sm" onClick={() => save(i)}>Guardar</button><button className="btn line sm" onClick={() => del(i)}>Eliminar</button></span>}
          </div>
        </div>))}
    </div>
  </>);
}
