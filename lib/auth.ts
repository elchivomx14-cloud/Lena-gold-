import { supabaseServer } from './supabase/server';
import type { Role } from './types';

export const CONTENT_ROLES: Role[] = ['superadmin', 'admin', 'editor'];
export const ALL_ROLES: Role[] = ['superadmin', 'admin', 'editor', 'vendedor'];

export async function getSession() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data: p } = await sb.from('profiles').select('role, full_name').eq('id', user.id).maybeSingle();
  return { user, role: (p?.role ?? null) as Role | null, name: (p?.full_name || user.email || '') as string };
}

export async function requireRole(roles: Role[]) {
  const s = await getSession();
  if (!s || !s.role || !roles.includes(s.role)) throw new Error('No tienes permiso para realizar esta acción.');
  return s;
}
