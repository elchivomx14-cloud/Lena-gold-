'use client';
import { useState } from 'react';
import { supabaseBrowser } from '../../../../lib/supabase/client';

export default function NewPassword() {
  const [pw, setPw] = useState(''), [pw2, setPw2] = useState(''), [err, setErr] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (pw.length < 10) return setErr('Usa al menos 10 caracteres.');
    if (pw !== pw2) return setErr('Las contraseñas no coinciden.');
    const { error } = await supabaseBrowser().auth.updateUser({ password: pw });
    if (error) return setErr('El enlace venció o no es válido. Solicita uno nuevo.');
    location.href = '/admin';
  }
  return (
    <div className="auth"><form className="box" onSubmit={submit}>
      <h1>Nueva contraseña</h1>
      {err && <div className="msg err">{err}</div>}
      <label className="f"><span>Contraseña nueva (mínimo 10 caracteres)</span><input type="password" required autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
      <label className="f"><span>Repite la contraseña</span><input type="password" required autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></label>
      <button className="btn gold" style={{ width: '100%', justifyContent: 'center' }}>Guardar contraseña</button>
    </form></div>
  );
}
