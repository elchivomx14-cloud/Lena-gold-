'use client';
import Link from 'next/link';
import { useState } from 'react';
import { supabaseBrowser } from '../../../../lib/supabase/client';

export default function Recover() {
  const [email, setEmail] = useState(''), [done, setDone] = useState(false), [err, setErr] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    const { error } = await supabaseBrowser().auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/callback?next=/admin/actualizar-clave` });
    if (error) setErr('No se pudo enviar el correo. Inténtalo de nuevo en unos minutos.'); else setDone(true);
  }
  return (
    <div className="auth"><form className="box" onSubmit={submit}>
      <h1>Recuperar contraseña</h1>
      {done ? <div className="msg ok">Si el correo está registrado, te enviamos un enlace para crear una contraseña nueva.</div> : (<>
        {err && <div className="msg err">{err}</div>}
        <label className="f"><span>Correo electrónico</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <button className="btn gold" style={{ width: '100%', justifyContent: 'center' }}>Enviar enlace</button>
      </>)}
      <Link href="/admin/login" className="l">Volver a iniciar sesión</Link>
    </form></div>
  );
}
