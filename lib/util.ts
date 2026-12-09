export const slugify = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const waLink = (num: string, msg: string) =>
  `https://wa.me/${(num || '').replace(/\D/g, '')}?text=${encodeURIComponent(msg || '')}`;

// Solo enlaces seguros: #ancla, /ruta, https://, http://, mailto:, tel:
export const safeHref = (h: string) => (/^(#|\/|https?:\/\/|mailto:|tel:)/i.test((h || '').trim()) ? h.trim() : '#');

export const isHex = (c: string) => /^#[0-9a-f]{6}$/i.test(c);

export const money = (n: number, cur = 'USD') => {
  try { return new Intl.NumberFormat('es-US', { style: 'currency', currency: cur }).format(n); } catch { return `${n} ${cur}`; }
};

const FONT_WEIGHTS: Record<string, string> = {
  'Playfair Display': ':ital,wght@0,400;0,500;0,600;1,400', 'Cormorant Garamond': ':ital,wght@0,400;0,500;0,600;1,400',
  Cinzel: ':wght@400;500;600', 'Bodoni Moda': ':wght@400;500;600', Jost: ':wght@400;500;600',
  Montserrat: ':wght@400;500;600', Outfit: ':wght@400;500;600', Raleway: ':wght@400;500;600',
};
export const fontsHref = (serif: string, sans: string) => {
  const f = (n: string) => `family=${n.replace(/ /g, '+')}${FONT_WEIGHTS[n] || ':wght@400;500;600'}`;
  return `https://fonts.googleapis.com/css2?${f(serif)}&${f(sans)}&display=swap`;
};
