'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useSession } from '@/lib/session';
import { canRead, atLeast } from '@/lib/rules';
import { BOOKS, booksIn, BOOK_MAP, COLLECTIONS } from '@/content/catalogue';
import type { Book } from '@/lib/types';
import { MemberGate } from '@/components/member/MemberShell';
import { Cover } from '@/components/Cover';

const RANGES: [number, number, string][] = [
  [91, 110, '2023 – 2026'], [81, 90, '2019 – 2022'], [71, 80, '2016 – 2019'], [61, 70, '2013 – 2016'],
  [41, 60, '2006 – 2013'], [21, 40, '1999 – 2006'], [1, 20, '1993 – 1999'],
];

function Shelf({ books }: { books: Book[] }) {
  const { user, now } = useSession();
  return (
    <div className="shelf">
      {books.map((b) => {
        const ok = canRead(user, b, now);
        const inner = (
          <>
            <Cover book={b} />
            <span className="shelf__title">{b.collection === 'dictionnaires' ? b.commune : b.title}</span>
            <span className="shelf__meta">{b.ref}{b.date ? ` · ${b.date}` : b.tome ? ` · ${b.tome}` : ''}</span>
          </>
        );
        return ok ? (
          <Link key={b.ref} href={`/espace-membre/lecture/${b.ref}`} className="shelf__item">{inner}</Link>
        ) : (
          <div key={b.ref} className="shelf__item is-disabled" title="Non disponible">{inner}</div>
        );
      })}
    </div>
  );
}

export default function Bibliotheque() {
  const { user } = useSession();
  const [range, setRange] = useState(0);
  const [filter, setFilter] = useState('');
  if (!user) return null;
  const farda = booksIn('farda');
  const [lo, hi] = RANGES[range];
  const inRange = farda.filter((f) => (f.number ?? 0) >= lo && (f.number ?? 0) <= hi);
  const placeholders: Book[] =
    inRange.length === 0
      ? Array.from({ length: Math.min(hi, 101) - lo + 1 }, (_, i) => ({
          ref: `FA${lo + i}`, collection: 'farda' as const, title: `Farda n° ${lo + i}`, pages: 48, pricePaper: 4, priceDigital: 3, cover: null, digitalFreeForMembers: true,
        }))
      : [];
  const bought = user.digitalPurchases.map((r) => BOOK_MAP.get(r)).filter((b): b is Book => !!b);
  const staff = atLeast(user.role, 'benevole');
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const all = BOOKS.filter((b) => b.collection !== 'farda' && b.collection !== 'gratuites' && norm(`${b.title} ${b.commune ?? ''} ${b.ref}`).includes(norm(filter)));

  return (
    <MemberGate>
      <section className="lib-section">
        <h2>Farda <span className="tag tag--vert">Gratuit pour les membres</span></h2>
        <p className="muted">Tous les numéros du bulletin depuis mars 1993. Impression et téléchargement autorisés.</p>
        <div className="tabs" role="tablist">
          {RANGES.map((r, i) => (
            <button key={r[2]} role="tab" aria-selected={range === i} onClick={() => setRange(i)}>{r[2]}</button>
          ))}
        </div>
        {inRange.length ? <Shelf books={inRange} /> : (
          <>
            <p className="small muted">Démo : les numéros {lo} à {hi} seront importés lors de la migration.</p>
            <div className="shelf">{placeholders.slice(0, 12).map((b) => (
              <div key={b.ref} className="shelf__item is-disabled"><Cover book={b} /><span className="shelf__title">{b.title}</span></div>
            ))}</div>
          </>
        )}
      </section>

      <section className="lib-section">
        <h2>{COLLECTIONS.gratuites.title}</h2>
        <Shelf books={booksIn('gratuites')} />
      </section>

      {!staff && (
        <section className="lib-section">
          <h2>Mes publications numériques</h2>
          {bought.length ? <Shelf books={bought} /> : (
            <p className="muted">Vous n’avez pas encore acheté de version numérique. <Link href="/publications/dictionnaires">Voir les dictionnaires des familles</Link></p>
          )}
        </section>
      )}

      {staff && (
        <section className="lib-section">
          <h2>Toutes les publications <span className="tag tag--azur">Accès bénévole</span></h2>
          <label className="field" style={{ maxWidth: 360, marginBottom: '1.5rem' }}>
            <span>Filtrer</span>
            <input className="input" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Commune, titre, référence…" />
          </label>
          <Shelf books={all.slice(0, 60)} />
          {all.length > 60 && <p className="small muted">{all.length - 60} autres titres : affinez le filtre.</p>}
        </section>
      )}
    </MemberGate>
  );
}
