'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { upcoming } from '@/content/agenda';
import { useSession } from '@/lib/session';
import { Icon } from './Icon';

/** Bandeau des 5 prochains rendez-vous de l'agenda (défilement doux, pausable). */
export function Ticker() {
  const { now, ready } = useSession();
  const items = ready ? upcoming(now, 5) : [];
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const t = setInterval(() => setI((x) => (x + 1) % items.length), 5000);
    return () => clearInterval(t);
  }, [paused, items.length]);

  if (!items.length) return <div className="ticker" aria-hidden><div className="wrap" /></div>;

  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <section className="ticker" aria-label="Prochains rendez-vous" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="wrap">
        <span className="ticker__label">À venir</span>
        <div className="ticker__viewport" aria-live={paused ? 'polite' : 'off'}>
          {items.map((r, k) => (
            <p key={r.id} className={`ticker__item ${k === i ? 'is-active' : ''}`} aria-hidden={k !== i} style={{ margin: 0 }}>
              <Link href="/agenda" tabIndex={k === i ? 0 : -1}>
                <time dateTime={r.start}>{fmt(r.start)}</time>
                {r.kind === 'permanence' ? 'Permanence au local, 14 h – 17 h' : `${r.title} — ${r.place}`}
              </Link>
            </p>
          ))}
        </div>
        <span className="ticker__count small muted num">{i + 1}/{items.length}</span>
        <div className="ticker__ctrl">
          <button onClick={() => setI((x) => (x - 1 + items.length) % items.length)} aria-label="Rendez-vous précédent"><Icon name="prev" size={16} /></button>
          <button onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Reprendre le défilement' : 'Mettre en pause'}><Icon name={paused ? 'play' : 'pause'} size={16} /></button>
          <button onClick={() => setI((x) => (x + 1) % items.length)} aria-label="Rendez-vous suivant"><Icon name="next" size={16} /></button>
        </div>
      </div>
    </section>
  );
}
