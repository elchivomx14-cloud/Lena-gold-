// LENA GOLD: reenvia lenagold.pages.dev a Vercel.
// "/" y la pagina publica -> lenagold.vercel.app ; /admin, /auth, /api, /vista-previa -> panel-lenagold.vercel.app
const PUBLIC = 'lenagold.vercel.app';
const PANEL = 'panel-lenagold.vercel.app';
const ADMIN = ['/admin', '/auth', '/api/', '/vista-previa'];

export default {
  async fetch(req) {
    const url = new URL(req.url);
    const isAdmin = ADMIN.some((p) => url.pathname.startsWith(p));
    const host = isAdmin ? PANEL : PUBLIC;
    const target = new URL(url.pathname + url.search, 'https://' + host);

    const h = new Headers(req.headers);
    h.set('Host', host);
    h.set('x-forwarded-host', host);
    if (h.get('origin')) h.set('origin', 'https://' + host);
    if (h.get('referer')) h.set('referer', h.get('referer').replace(url.origin, 'https://' + host));

    const res = await fetch(target, {
      method: req.method,
      headers: h,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : req.body,
      redirect: 'manual',
    });

    const out = new Headers(res.headers);
    const loc = out.get('location');
    if (loc) out.set('location', loc.replace('https://' + PANEL, url.origin).replace('https://' + PUBLIC, url.origin));
    return new Response(res.body, { status: res.status, headers: out });
  },
};
