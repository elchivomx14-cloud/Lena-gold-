// Una sola publicación, dos direcciones: la que empieza con "panel-" muestra el panel; las demás, la página pública.
export function getMode(host?: string | null): 'admin' | 'public' | undefined {
  const m = process.env.APP_MODE;
  if (m === 'admin' || m === 'public') return m;
  if (!host) return 'public';
  return host.toLowerCase().startsWith('panel-') ? 'admin' : 'public';
}
