import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { getMode } from './lib/mode';

// APP_MODE separa el sitio en dos direcciones:
//   public → solo la página para clientas (el panel y la vista previa no existen: responden 404)
//   admin  → solo el panel (la raíz "/" manda al login; la página pública no se muestra)
//   (vacío) → todo junto, útil para desarrollo en tu computadora
export async function middleware(req: NextRequest) {
  const mode = getMode(req.headers.get('x-forwarded-host') || req.headers.get('host'));
  const p = req.nextUrl.pathname;
  const isAdminArea = p.startsWith('/admin') || p.startsWith('/vista-previa') || p.startsWith('/auth');

  if (mode === 'public' && isAdminArea) return new NextResponse('No encontrado', { status: 404 });
  if (mode === 'admin') {
    if (p === '/') { const u = req.nextUrl.clone(); u.pathname = '/admin'; return NextResponse.redirect(u); }
    if (!isAdminArea && !p.startsWith('/api/') && p !== '/robots.txt') return new NextResponse('No encontrado', { status: 404 });
  }

  const needsAuth = p.startsWith('/admin') || p.startsWith('/vista-previa');
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let res = NextResponse.next({ request: req });
  if (needsAuth && url && key) {
    const sb = createServerClient(url, key, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    });
    const { data: { user } } = await sb.auth.getUser();
    const open = ['/admin/login', '/admin/recuperar', '/admin/actualizar-clave'];
    if (!user && !open.includes(p)) {
      const u = req.nextUrl.clone(); u.pathname = '/admin/login'; u.search = '';
      return NextResponse.redirect(u);
    }
  }
  if (mode === 'admin') res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}
export const config = { matcher: ['/((?!_next/static|_next/image|brand/|favicon.ico).*)'] };
