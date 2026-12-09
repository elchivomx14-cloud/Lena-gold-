'use client';
import Link from 'next/link';
import { useState } from 'react';
import { supabaseBrowser } from '../../../../lib/supabase/client';

export default function Login() {
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr('');
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email, password: pw });
    if (error) { setErr('Correo o contraseña incorrectos.'); setBusy(false); return; }
    location.href = '/admin';
  }
  return (
    <div className="auth"><form className="box" onSubmit={submit}>
      <div className="logo"><img src="/brand/logo.webp" alt="LENA GOLD" /></div>
      <h1>Panel de administración</h1>
      {err && <div className="msg err">{err}</div>}
      <label className="f"><span>Correo electrónico</span><input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className="f"><span>Contraseña</span><input type="password" required autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
      <button className="btn gold" style={{ width: '100%', justifyContent: 'center' }} disabled={busy}>{busy ? 'Entrando…' : 'Iniciar sesión'}</button>
      <Link href="/admin/recuperar" className="l">¿Olvidaste tu contraseña?</Link>
    </form></div>
  );
}
