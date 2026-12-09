'use client';
import { useState, useTransition } from 'react';
import { setProductActive } from '../../app/admin/actions';

export default function ToggleActive({ id, active }: { id: string; active: boolean }) {
  const [on, setOn] = useState(active), [pending, start] = useTransition();
  return (
    <label className="sw" title={on ? 'Publicado' : 'Oculto'}>
      <input type="checkbox" checked={on} disabled={pending} onChange={(e) => {
        const v = e.target.checked; setOn(v);
        start(async () => { const r = await setProductActive(id, v); if (!r.ok) { setOn(!v); alert(r.error); } });
      }} /><i />
    </label>
  );
}
