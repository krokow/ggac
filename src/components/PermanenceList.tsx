'use client';
import { useState } from 'react';
import { upcoming } from '@/content/agenda';
import { useSession } from '@/lib/session';

export function PermanenceList() {
  const { now } = useSession();
  const [n, setN] = useState(10);
  const list = upcoming(now, n, 'permanence');
  let month = '';
  return (
    <>
      <ul className="agenda-perm" style={{ columns: 1 }}>
        {list.flatMap((r) => {
          const d = new Date(r.start);
          const m = d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
          const out = [];
          if (m !== month) {
            month = m;
            out.push(<li key={m} className="m">{m}</li>);
          }
          out.push(
            <li key={r.id}>
              <span>{d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' })}</span>
              <span className="muted">14 h – 17 h</span>
            </li>,
          );
          return out;
        })}
      </ul>
      <button className="btn btn--quiet btn--sm" style={{ marginTop: '1rem' }} onClick={() => setN((x) => x + 10)}>
        Afficher les dates suivantes
      </button>
    </>
  );
}
