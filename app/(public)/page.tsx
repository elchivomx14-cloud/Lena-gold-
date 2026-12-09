import type { Metadata } from 'next';
import PublicSite from '../../components/public/PublicSite';
import { getCatalog, getPublished } from '../../lib/data';

export const revalidate = 60; // Además se actualiza al instante cada vez que guardas o publicas en el panel.

export async function generateMetadata(): Promise<Metadata> {
  const c = await getPublished();
  return {
    title: c.seo.title, description: c.seo.description,
    icons: c.brand.favicon ? { icon: c.brand.favicon } : undefined,
    openGraph: { title: c.seo.title, description: c.seo.description, images: c.seo.image ? [c.seo.image] : undefined },
  };
}

export default async function Home() {
  const [content, catalog] = await Promise.all([getPublished(), getCatalog()]);
  return <PublicSite content={content} {...catalog} />;
}
