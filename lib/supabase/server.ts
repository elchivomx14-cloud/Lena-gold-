import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

const URL_ = () => process.env.NEXT_PUBLIC_SUPABASE_URL!;
const KEY_ = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Cliente con la sesión del usuario (respeta las reglas RLS de la base de datos).
export async function supabaseServer() {
  const c = await cookies();
  return createServerClient(URL_(), KEY_(), {
    cookies: {
      getAll: () => c.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) => c.set(name, value, options)); } catch {} },
    },
  });
}

// Cliente anónimo para la web pública (solo lee lo que las reglas RLS permiten).
export function supabasePublic() {
  return createClient(URL_(), KEY_(), { auth: { persistSession: false } });
}
