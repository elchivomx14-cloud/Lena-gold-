'use client';
import { useState } from 'react';
import Lightbox from './Lightbox';
import { money } from '../../lib/util';
import type { Category, PublicProduct } from '../../lib/types';

export default function Gallery({ products, categories, allLabel, showPrices, currency }: {
  products: PublicProduct[]; categories: Category[]; allLabel: string; showPrices: boolean; currency: string;
}) {
  const tabs = categories.filter((c) => products.some((p) => p.cats.includes(c.id)));
  const [f, setF] = useState('all');
  const [open, setOpen] = useState<PublicProduct | null>(null);
  const list = products.filter((p) => f === 'all' || p.cats.includes(f));
  const catName = (p: PublicProduct) => tabs.find((c) => p.cats.includes(c.id))?.name ?? '';

  if (!products.length) return <p className="empty">Muy pronto encontrarás aquí nuestra colección.</p>;
  return (
    <>
      {tabs.length > 1 && (
        <div className="tabs" role="tablist">
          <button className={'tab' + (f === 'all' ? ' on' : '')} onClick={() => setF('all')}>{allLabel}</button>
          {tabs.map((c) => <button key={c.id} className={'tab' + (f === c.id ? ' on' : '')} onClick={() => setF(c.id)}>{c.name}</button>)}
        </div>
      )}
      <div className="grid">
        {list.map((p, k) => {
          const img = p.images[0];
          return (
            <article key={p.id} className={'card pop' + (k % 2 ? ' dn' : '')} style={{ aspectRatio: String(img?.ratio || 0.8), animationDelay: (k % 6) * 60 + 'ms' }}
              onClick={() => img && setOpen(p)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && img && setOpen(p)}>
              {img && <img loading="lazy" src={img.thumb_url || img.url} alt={`${p.name} – LENA GOLD`} />}
              <b className="lp" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l5 5M11 8v6M8 11h6" /></svg></b>
              <div className="cap">
                <small>{String(k + 1).padStart(2, '0')} · {catName(p)}</small>
                <h3>{p.name}</h3>
                {(p.weight || p.length) && <i className="sp">{[p.weight, p.length].filter(Boolean).join(' · ')}</i>}
                {showPrices && p.price != null && <i className="price">{money(p.price, currency)}{p.compare_price ? <s>{money(p.compare_price, currency)}</s> : null}</i>}
                <span>Ver y acercar</span>
              </div>
            </article>
          );
        })}
      </div>
      {open && <Lightbox images={open.images} video={open.video_url} title={open.name} onClose={() => setOpen(null)} />}
    </>
  );
}
