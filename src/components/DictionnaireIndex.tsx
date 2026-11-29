'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { Book } from '@/lib/types';
import { eur } from '@/lib/rules';
import { BookCard } from './BookCard';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Liste des dictionnaires par commune : filtre, index alphabétique, vue liste ou couvertures. */
export function DictionnaireIndex({ books, enCours }: { books: Book[]; enCours: { commune: string; authors: string }[] }) {
  const [q, setQ] = useState('');
  const [view, setView] = useState<'liste' | 'couvertures'>('liste');

  const groups = useMemo(() => {
    const m = new Map<string, Book[]>();
    for (const b of books) m.set(b.commune ?? b.title, [...(m.get(b.commune ?? b.title) ?? []), b]);
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], 'fr'));
  }, [books]);

  const filtered = groups.filter(([c]) => norm(c).includes(norm(q)));
  const letters = [...new Set(groups.map(([c]) => norm(c)[0].toUpperCase()))];
  const byLetter = new Map<string, typeof filtered>();
  for (const g of filtered) {
    const L = norm(g[0])[0].toUpperCase();
    byLetter.set(L, [...(byLetter.get(L) ?? []), g]);
  }

  return (
    <>
      <div className="dict-toolbar">
        <label className="field">
          <span>Rechercher une commune</span>
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex. : Beauvois" />
        </label>
        <div className="alpha" aria-label="Index alphabétique">
          {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((L) =>
            letters.includes(L) ? <a key={L} href={`#lettre-${L}`}>{L}</a> : <span key={L}>{L}</span>,
          )}
        </div>
        <div role="group" aria-label="Affichage" style={{ display: 'flex', gap: 6 }}>
          <button className={`btn btn--sm ${view === 'liste' ? '' : 'btn--quiet'}`} onClick={() => setView('liste')} aria-pressed={view === 'liste'}>Liste</button>
          <button className={`btn btn--sm ${view === 'couvertures' ? '' : 'btn--quiet'}`} onClick={() => setView('couvertures')} aria-pressed={view === 'couvertures'}>Couvertures</button>
        </div>
      </div>
      <p className="small muted">
        {filtered.length} commune{filtered.length > 1 ? 's' : ''} · {filtered.reduce((n, g) => n + g[1].length, 0)} volumes
      </p>

      {view === 'liste' ? (
        <ul className="dict-list">
          {[...byLetter.entries()].map(([L, gs]) => [
            <li key={L} id={`lettre-${L}`} className="letter">{L}</li>,
            ...gs.map(([commune, bs]) => (
              <li key={commune}>
                <Link href={`/publications/livre/${bs[0].ref}`}>{commune}</Link>
                <span className="refs">
                  {bs.length > 1 ? `${bs.length} tomes` : `${bs[0].pages} p.`} · dès {eur(Math.min(...bs.map((b) => b.pricePaper ?? 0)))}
                </span>
              </li>
            )),
          ])}
        </ul>
      ) : (
        <div className="book-grid">
          {filtered.flatMap(([, bs]) => bs).map((b) => <BookCard key={b.ref} book={b} />)}
        </div>
      )}

      {enCours.length > 0 && (
        <section style={{ marginTop: '3rem' }}>
          <h2>En cours de réalisation</h2>
          <p className="muted">Les bénévoles travaillent actuellement sur ces communes.</p>
          <ul className="dict-list">
            {enCours.filter((d) => norm(d.commune).includes(norm(q))).map((d) => (
              <li key={d.commune}>
                <span>{d.commune}</span>
                <span className="refs" title={d.authors}>{d.authors.split(' et ')[0]}…</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
