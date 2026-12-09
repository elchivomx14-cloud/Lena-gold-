'use client';
import { useEffect } from 'react';

// Animaciones de aparición, luz que sigue al cursor y leve movimiento del logo.
export default function Effects() {
  useEffect(() => {
    const els = [...document.querySelectorAll('.rv')];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    els.forEach((el, i) => { (el as HTMLElement).style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
    let off = () => {};
    if (matchMedia('(hover:hover)').matches) {
      const mv = (e: PointerEvent) => {
        document.body.style.setProperty('--mx', e.clientX + 'px'); document.body.style.setProperty('--my', e.clientY + 'px');
        const f = document.querySelector('.frame') as HTMLElement | null;
        if (f && scrollY < innerHeight) f.style.transform = `translate(${(e.clientX / innerWidth - 0.5) * 14}px,${(e.clientY / innerHeight - 0.5) * 14}px)`;
      };
      addEventListener('pointermove', mv); off = () => removeEventListener('pointermove', mv);
    }
    return () => { io.disconnect(); off(); };
  }, []);
  return null;
}
