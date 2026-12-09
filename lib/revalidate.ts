import { revalidatePath } from 'next/cache';

// Actualiza esta app y, si el panel está en otra dirección, avisa a la página pública.
export async function refreshSite() {
  revalidatePath('/');
  revalidatePath('/admin', 'layout');
  const url = process.env.PUBLIC_SITE_URL, secret = process.env.REVALIDATE_SECRET;
  if (url && secret) {
    try { await fetch(`${url.replace(/\/$/, '')}/api/revalidate`, { method: 'POST', headers: { authorization: `Bearer ${secret}` }, cache: 'no-store' }); } catch {}
  }
}
