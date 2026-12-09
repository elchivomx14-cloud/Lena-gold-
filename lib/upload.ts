'use client';
import { supabaseBrowser } from './supabase/client';

async function toWebp(file: File, max: number, quality = 0.82): Promise<{ blob: Blob; ratio: number }> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  cv.getContext('2d')!.drawImage(bmp, 0, 0, w, h);
  const blob: Blob = await new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('No se pudo procesar la imagen.'))), 'image/webp', quality));
  return { blob, ratio: Number((w / h).toFixed(3)) };
}

async function put(path: string, body: Blob | File, type: string) {
  const sb = supabaseBrowser();
  const { error } = await sb.storage.from('media').upload(path, body, { contentType: type, cacheControl: '31536000', upsert: false });
  if (error) throw new Error('No se pudo subir el archivo: ' + error.message);
  return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
}
const name = (ext: string) => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

// Foto de producto: crea versión grande (zoom) y miniatura (galería), ambas optimizadas en WebP.
export async function uploadProductPhoto(file: File) {
  if (!file.type.startsWith('image/')) throw new Error('Solo se permiten imágenes.');
  const [big, small] = await Promise.all([toWebp(file, 1800, 0.82), toWebp(file, 700, 0.78)]);
  const n = name('webp');
  const [url, thumb_url] = await Promise.all([put(`products/${n}`, big.blob, 'image/webp'), put(`products/thumb-${n}`, small.blob, 'image/webp')]);
  return { url, thumb_url, ratio: big.ratio };
}

// Imágenes del sitio (logo, banners). Con raw=true se sube tal cual (favicon, SVG, PNG con transparencia).
export async function uploadSiteImage(file: File, raw = false) {
  if (!file.type.startsWith('image/')) throw new Error('Solo se permiten imágenes.');
  if (raw || file.type === 'image/svg+xml') return put(`site/${name(file.name.split('.').pop() || 'png')}`, file, file.type);
  const { blob } = await toWebp(file, 1600, 0.88);
  return put(`site/${name('webp')}`, blob, 'image/webp');
}

export async function uploadVideo(file: File) {
  if (!file.type.startsWith('video/')) throw new Error('Solo se permiten videos.');
  if (file.size > 50 * 1024 * 1024) throw new Error('El video pesa más de 50 MB. Usa un video más corto o un enlace de YouTube.');
  return put(`videos/${name(file.name.split('.').pop() || 'mp4')}`, file, file.type);
}
