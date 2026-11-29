'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { dictionnairesParCommune, DICTIONNAIRES_EN_COURS } from '@/content/catalogue';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[-'’\s]+/g, ' ').trim();

export function CommuneFinder() {
  const [q, setQ] = useState('');
  const all = useMemo(() => dictionnairesParCommune(), []);
  const n = norm(q);
  const hits = n.length >= 2 ? all.filter(([c]) => norm(c).includes(n)).slice(0, 6) : [];
  const soon = n.length >= 2 ? DICTIONNAIRES_EN_COURS.filter((d) => norm(d.commune).includes(n)).slice(0, 3) : [];

  return (
    <div className="finder__box">
      <label className="field">
        <span>Nom de la commune</span>
        <input className="input input--lg" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex. : Caudry, Masnières, Iwuy…" autoComplete="off" />
      </label>
      <div aria-live="polite">
        {hits.length > 0 && (
          <ul className="finder__results">
            {hits.map(([commune, books]) => (
              <li key={commune}>
                <Link href={`/publications/livre/${books[0].ref}`}>
                  <strong>{commune}</strong>
                  <span className="muted small">
                    {books.length > 1 ? `${books.length} tomes` : `${books[0].pages} pages`} · {books.map((b) => b.ref).join(', ')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {soon.map((d) => (
          <p key={d.commune} className="small" style={{ margin: '0.5rem 0 0' }}>
            <span className="tag tag--or">En préparation</span> {d.commune} — {d.authors}
          </p>
        ))}
        {n.length >= 2 && !hits.length && !soon.length && (
          <p className="small muted" style={{ marginTop: '0.75rem' }}>
            Pas encore de dictionnaire pour cette commune. <Link href="/contact">Proposez-nous votre aide</Link> : chaque dictionnaire est
            le fruit du travail de bénévoles.
          </p>
        )}
        {!n && (
          <p className="small muted" style={{ marginTop: '0.75rem' }}>
            Ou consultez <Link href="/publications/dictionnaires">la liste complète par commune</Link>.
          </p>
        )}
      </div>
    </div>
  );
}
