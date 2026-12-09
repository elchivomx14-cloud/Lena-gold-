import type { SiteContent } from './types';

export const DEFAULT_CONTENT: SiteContent = {
  brand: { name: 'LENA GOLD', logo: '/brand/logo.webp', mono: '/brand/mono.webp', favicon: '' },
  theme: { gold: '#d4af37', goldLight: '#f3d98b', red: '#c1121f', bg: '#050404', serif: 'Playfair Display', sans: 'Jost' },
  announcement: { enabled: false, text: '', link: '' },
  nav: [
    { label: 'Inicio', href: '#inicio' }, { label: 'Nosotros', href: '#nosotros' }, { label: 'Colección', href: '#coleccion' },
    { label: 'Categorías', href: '#categorias' }, { label: 'Financiamiento', href: '#financiamiento' }, { label: 'Contacto', href: '#contacto' },
  ],
  hero: {
    eyebrow: 'Joyería exclusiva', title: 'LENA GOLD', tagline: 'Donde el oro cuenta tu historia.',
    lead: 'Piezas de oro que realzan tu estilo y reflejan tu personalidad. Elegancia, brillo y exclusividad en cada detalle.',
    cta1Label: 'Descubre la colección', cta1Href: '#coleccion', cta2Label: 'Financiamiento', cta2Href: '#financiamiento',
    sideText: '@lenagold18k', cueLabel: 'Descubre',
  },
  marquee: { enabled: true, items: ['Cadenas', 'Dijes', 'Crucifijos', 'Financiamiento sin Social Security', 'Atención personalizada'] },
  sections: [
    { id: 'about', enabled: true }, { id: 'collection', enabled: true }, { id: 'categories', enabled: true },
    { id: 'financing', enabled: true }, { id: 'instagram', enabled: true }, { id: 'contact', enabled: true },
  ],
  about: {
    eyebrow: '01 — Nuestra casa', title: 'Lujo que se', accent: 'lleva puesto',
    text: 'En LENA GOLD creamos una experiencia de joyería pensada para quienes valoran el brillo, el buen gusto y la exclusividad. Cada pieza de nuestra colección está seleccionada para acompañarte en tus momentos más especiales.',
    stats: ['Piezas exclusivas', 'Atención personalizada', 'Financiamiento disponible'],
  },
  collection: { eyebrow: '02 — Colección', title: 'Piezas que', accent: 'brillan', allLabel: 'Todas', showPrices: false, currency: 'USD' },
  categories: {
    eyebrow: '03 — Categorías', title: 'Explora', accent: 'LENA GOLD', emptyText: 'Consulta disponibilidad',
    waMessage: 'Hola, quisiera información sobre {categoria} de LENA GOLD.',
  },
  financing: {
    pill: 'Sin necesidad de Social Security', title: '¡Luce el lujo que mereces!',
    text: 'En LENA GOLD queremos que puedas disfrutar de tus joyas favoritas. Pregunta por nuestras opciones de financiamiento, ¡sin necesidad de Social Security!',
    buttonLabel: 'Consulta tu financiamiento', watermark: 'FINANCIAMIENTO',
  },
  instagram: { heading: 'Descubre más joyas en nuestro', accent: 'Instagram', buttonLabel: 'SÍGUENOS EN INSTAGRAM' },
  contact: {
    eyebrow: '04 — Contacto', title: 'Hablemos de tu', accent: 'próxima joya',
    text: 'Escríbenos y con gusto te asesoramos sobre nuestras piezas y opciones de financiamiento. Estamos a un mensaje de distancia.',
    buttonLabel: 'Escríbenos por WhatsApp',
  },
  contactInfo: {
    whatsapp: '15029018217', whatsappDisplay: '+1 (502) 901-8217',
    whatsappMessage: 'Hola, estoy interesado/a en conocer más sobre las joyas de LENA GOLD y sus opciones de financiamiento.',
    instagramUrl: 'https://www.instagram.com/lenagold18k/', instagramHandle: '@lenagold18k', address: '', hours: '', email: '',
  },
  footer: { text: 'Todos los derechos reservados' },
  seo: { title: 'LENA GOLD · Joyería de lujo', description: 'LENA GOLD, joyería exclusiva. Cadenas, dijes y colecciones. Financiamiento sin necesidad de Social Security.', image: '' },
};

// Mezcla lo guardado con los valores por defecto (así nunca faltan campos).
export function mergeContent(data: any): SiteContent {
  const merge = (d: any, s: any): any => {
    if (Array.isArray(d)) return Array.isArray(s) ? s : d;
    if (d && typeof d === 'object') {
      const out: any = {};
      for (const k of Object.keys(d)) out[k] = merge(d[k], s?.[k]);
      return out;
    }
    return s === undefined || s === null ? d : s;
  };
  return merge(DEFAULT_CONTENT, data);
}

export const SERIF_FONTS = ['Playfair Display', 'Cormorant Garamond', 'Cinzel', 'Bodoni Moda'];
export const SANS_FONTS = ['Jost', 'Montserrat', 'Outfit', 'Raleway'];
