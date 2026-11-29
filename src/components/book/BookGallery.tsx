'use client';
import { useState } from 'react';
import type { Book } from '@/lib/types';
import { asset } from '@/lib/paths';
import { Cover } from '../Cover';

/** Couverture + jusqu'à 5 images intérieures. */
export function BookGallery({ book }: { book: Book }) {
  const imgs = (book.images ?? []).slice(0, 5);
  const [i, setI] = useState(-1);
  return (
    <div className="book__gallery">
      {i < 0 ? (
        <Cover book={book} eager />
      ) : (
        <div className="cover"><img src={asset(imgs[i])} alt={`Page intérieure ${i + 1}`} /></div>
      )}
      {imgs.length > 0 && (
        <div className="book__thumbs">
          <button onClick={() => setI(-1)} aria-pressed={i < 0} aria-label="Couverture">
            {book.cover ? <img src={asset(book.cover)} alt="" /> : <span />}
          </button>
          {imgs.map((src, k) => (
            <button key={src} onClick={() => setI(k)} aria-pressed={i === k} aria-label={`Page intérieure ${k + 1}`}>
              <img src={asset(src)} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
