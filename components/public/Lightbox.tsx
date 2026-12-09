'use client';
import { useEffect, useRef, useState } from 'react';

type Img = { url: string };
const MAX = 6;

export default function Lightbox({ images, video, title, onClose }: { images: Img[]; video?: string | null; title: string; onClose: () => void }) {
  const [idx, setIdx] = useState(0);
  const st = useRef<HTMLDivElement>(null), im = useRef<HTMLImageElement>(null), zv = useRef<HTMLSpanElement>(null);
  const T = useRef({ S: 1, X: 0, Y: 0 }), P = useRef(new Map<number, number[]>()), G = useRef({ d0: 0, s0: 1, mv: 0 });

  const ap = () => {
    const t = T.current, a = st.current, i = im.current; if (!a || !i) return;
    const mx = Math.max(0, (i.clientWidth * t.S - a.clientWidth) / 2) + 40, my = Math.max(0, (i.clientHeight * t.S - a.clientHeight) / 2) + 40;
    t.X = Math.max(-mx, Math.min(mx, t.X)); t.Y = Math.max(-my, Math.min(my, t.Y));
    if (t.S === 1) t.X = t.Y = 0;
    i.style.transform = `translate(${t.X}px,${t.Y}px) scale(${t.S})`;
    if (zv.current) zv.current.textContent = Math.round(t.S * 100) + '%';
  };
  const zoom = (n: number, px?: number, py?: number) => {
    const t = T.current, a = st.current; if (!a) return;
    n = Math.max(1, Math.min(MAX, n));
    const r = a.getBoundingClientRect(), cx = px == null ? 0 : px - r.left - r.width / 2, cy = py == null ? 0 : py - r.top - r.height / 2, q = n / t.S;
    t.X = cx - (cx - t.X) * q; t.Y = cy - (cy - t.Y) * q; t.S = n; ap();
  };
  const go = (d: number) => setIdx((i) => (i + d + images.length) % images.length);

  useEffect(() => { T.current = { S: 1, X: 0, Y: 0 }; ap(); }, [idx]);
  useEffect(() => {
    const a = st.current!;
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoom(T.current.S * Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY); };
    a.addEventListener('wheel', wheel, { passive: false });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') zoom(T.current.S * 1.4);
      if (e.key === '-') zoom(T.current.S / 1.4);
      if (e.key === '0') zoom(1);
      if (e.key === 'ArrowRight' && T.current.S === 1) go(1);
      if (e.key === 'ArrowLeft' && T.current.S === 1) go(-1);
    };
    document.addEventListener('keydown', key); addEventListener('resize', ap);
    document.body.style.overflow = 'hidden';
    return () => { a.removeEventListener('wheel', wheel); document.removeEventListener('keydown', key); removeEventListener('resize', ap); document.body.style.overflow = ''; };
  }, []);

  const down = (e: React.PointerEvent) => {
    st.current!.setPointerCapture(e.pointerId); P.current.set(e.pointerId, [e.clientX, e.clientY]); G.current.mv = 0;
    if (P.current.size === 2) { const [a, b] = [...P.current.values()]; G.current.d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); G.current.s0 = T.current.S; }
    st.current!.classList.add('g');
  };
  const move = (e: React.PointerEvent) => {
    const o = P.current.get(e.pointerId); if (!o) return;
    if (P.current.size === 2) {
      P.current.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...P.current.values()];
      zoom(G.current.s0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / G.current.d0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); G.current.mv = 9; return;
    }
    G.current.mv += Math.abs(e.clientX - o[0]) + Math.abs(e.clientY - o[1]);
    if (T.current.S > 1) { T.current.X += e.clientX - o[0]; T.current.Y += e.clientY - o[1]; ap(); }
    P.current.set(e.pointerId, [e.clientX, e.clientY]);
  };
  const up = (e: React.PointerEvent) => {
    if (e.type === 'pointerup' && G.current.mv < 6 && P.current.size === 1 && document.elementFromPoint(e.clientX, e.clientY) !== im.current) onClose();
    P.current.delete(e.pointerId); st.current?.classList.remove('g');
  };

  return (
    <div className="lb on" role="dialog" aria-label={title}>
      <div className="stage" ref={st} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <img ref={im} src={images[idx].url} alt={title} draggable={false} onDoubleClick={(e) => zoom(T.current.S > 1 ? 1 : 2.5, e.clientX, e.clientY)} />
      </div>
      <div className="hint">Acerca con la rueda, el pellizco o los botones · arrastra para mover</div>
      <button className="x" onClick={onClose} aria-label="Cerrar">×</button>
      {video && <a className="vid" href={video} target="_blank" rel="noopener noreferrer">▶ Ver video</a>}
      {images.length > 1 && (<>
        <button className="nv pr" onClick={() => go(-1)} aria-label="Anterior">‹</button>
        <button className="nv nx" onClick={() => go(1)} aria-label="Siguiente">›</button>
        <span className="cnt">{idx + 1} / {images.length}</span>
      </>)}
      <div className="tools">
        <button onClick={() => zoom(T.current.S / 1.5)} aria-label="Alejar">−</button>
        <span ref={zv}>100%</span>
        <button onClick={() => zoom(T.current.S * 1.5)} aria-label="Acercar">+</button>
        <button className="rs" onClick={() => zoom(1)}>Restablecer</button>
      </div>
    </div>
  );
}
