'use client';
import Link from 'next/link';
import type { Rendezvous } from '@/lib/types';
import { upcoming, formatRange } from '@/content/agenda';
import { useSession } from '@/lib/session';
import { asset } from '@/lib/paths';
import { Icon } from '../Icon';

export function NextPermanence() {
  const { now, ready } = useSession();
  const list = ready ? upcoming(now, 3, 'permanence') : [];
  return (
    <div className="perm-card">
      <p className="label" style={{ color: 'var(--bordeaux)' }}>Prochaines permanences</p>
      {list.length ? (
        <ul>
          {list.map((r) => {
            const d = new Date(r.start);
            return (
              <li key={r.id}>
                <span className="perm-card__day">{d.toLocaleDateString('fr-FR', { weekday: 'long' })}</span>
                <span className="perm-card__date num">{d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</span>
                <span className="perm-card__time">14 h – 17 h</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="small muted">Chargement…</p>
      )}
      <Link href="/agenda" className="small">Local de la médiathèque, Escaudœuvres →</Link>
    </div>
  );
}

export function UpcomingEvents({ events, compact = true, max = 4 }: { events: Rendezvous[]; compact?: boolean; max?: number }) {
  const { now, ready } = useSession();
  const list = (ready ? events.filter((e) => new Date(e.end) >= now) : events).slice(0, max);
  return (
    <ol className={`events ${compact ? 'events--compact' : ''}`}>
      {list.map((e) => {
        const s = new Date(e.start);
        return (
          <li key={e.id} className="event">
            <div className="event__date" aria-hidden>
              <span className="event__d num">{s.getDate()}</span>
              <span className="event__m">{s.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '')}</span>
              <span className="event__y num">{s.getFullYear()}</span>
            </div>
            <div className="event__body">
              <h3>{e.title}</h3>
              <p className="event__meta">
                <Icon name="calendar" size={16} /> {formatRange(e, false)}
                <br />
                <Icon name="pin" size={16} /> {e.place}
              </p>
              {e.description && <p className="event__desc">{e.description}</p>}
            </div>
            {e.image && <img className="event__img" src={asset(e.image)} alt="" loading="lazy" />}
          </li>
        );
      })}
    </ol>
  );
}
