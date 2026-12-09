import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

// El panel (otra dirección) llama aquí para que la página pública se actualice al instante.
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ ok: false }, { status: 401 });
  revalidatePath('/');
  return NextResponse.json({ ok: true });
}
