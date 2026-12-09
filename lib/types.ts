export type Role = 'superadmin' | 'admin' | 'editor' | 'vendedor';
export type Category = { id: string; slug: string; name: string; description: string | null; sort_order: number; active: boolean };
export type ProductImage = { id?: string; url: string; thumb_url: string; ratio: number; sort_order?: number };
export type Variant = { label: string; sku?: string; stock?: number | null };
export type Product = {
  id: string; name: string; slug: string; description: string | null; price: number | null; compare_price: number | null;
  sku: string | null; stock: number | null; weight: string | null; length: string | null; video_url: string | null;
  variants: Variant[]; featured: boolean; is_new: boolean; active: boolean; sort_order: number; created_at: string;
};
export type PublicProduct = Product & { images: ProductImage[]; cats: string[] };

export type SectionId = 'about' | 'collection' | 'categories' | 'financing' | 'instagram' | 'contact';
export type SiteContent = {
  brand: { name: string; logo: string; mono: string; favicon: string };
  theme: { gold: string; goldLight: string; red: string; bg: string; serif: string; sans: string };
  announcement: { enabled: boolean; text: string; link: string };
  nav: { label: string; href: string }[];
  hero: { eyebrow: string; title: string; tagline: string; lead: string; cta1Label: string; cta1Href: string; cta2Label: string; cta2Href: string; sideText: string; cueLabel: string };
  marquee: { enabled: boolean; items: string[] };
  sections: { id: SectionId; enabled: boolean }[];
  about: { eyebrow: string; title: string; accent: string; text: string; stats: string[] };
  collection: { eyebrow: string; title: string; accent: string; allLabel: string; showPrices: boolean; currency: string };
  categories: { eyebrow: string; title: string; accent: string; emptyText: string; waMessage: string };
  financing: { pill: string; title: string; text: string; buttonLabel: string; watermark: string };
  instagram: { heading: string; accent: string; buttonLabel: string };
  contact: { eyebrow: string; title: string; accent: string; text: string; buttonLabel: string };
  contactInfo: { whatsapp: string; whatsappDisplay: string; whatsappMessage: string; instagramUrl: string; instagramHandle: string; address: string; hours: string; email: string };
  footer: { text: string };
  seo: { title: string; description: string; image: string };
};
