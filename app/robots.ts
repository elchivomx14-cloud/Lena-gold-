import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { getMode } from '../lib/mode';
export default async function robots(): Promise<MetadataRoute.Robots> {
  const h = await headers();
  if (getMode(h.get('x-forwarded-host') || h.get('host')) === 'admin') return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/vista-previa'] } };
}
