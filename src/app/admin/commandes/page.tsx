'use client';
import { useState } from 'react';
import type { Order, OrderStatus } from '@/lib/types';
import { useSession } from '@/lib/session';
import { ADMIN_USERS } from '@/content/demo-admin';
import { eur, frDate } from '@/lib/rules';
import { AdminHead } from '@/components/admin/AdminShell';
import { OrderStatusTag, ORDER_STATUS } from '@/components/member/OrderStatusTag';

export default function Commandes() {
  const { orders } = useSession();
  const [state, setState] = useState<Record<string, OrderStatus>>({});
  const [filter, setFilter] = useState<OrderStatus | ''>('');
  const status = (o: Order) => state[o.id] ?? o.status;
  const list = orders.filter((o) => !filter || status(o) === filter);
  const who = (id: string) => ADMIN_USERS.find((u) => u.id === id);
  const set = (o: Order, s: OrderStatus) => setState((x) => ({ ...x, [o.id]: s }));

  return (
    <>
      <AdminHead title="Commandes" />
      <div className="filters">
        <div className="seg">
          <button aria-pressed={filter === ''} onClick={() => setFilter('')}>Toutes</button>
          {(Object.keys(ORDER_STATUS) as OrderStatus[]).filter((s) => s !== 'annulee').map((s) => (
            <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}>{ORDER_STATUS[s].label}</button>
          ))}
        </div>
      </div>
      <div className="table-scroll">
        <table className="table">
          <thead><tr><th>N°</th><th>Date</th><th>Client</th><th>Articles</th><th className="num">Total</th><th>État</th><th>Action</th></tr></thead>
          <tbody>
            {list.map((o) => {
              const u = who(o.userId);
              const s = status(o);
              return (
                <tr key={o.id}>
                  <td className="num">{o.number}</td>
                  <td>{frDate(o.date, { day: 'numeric', month: 'short' })}</td>
                  <td>{u ? `${u.firstName} ${u.lastName}` : '—'}{u?.memberNumber && <><br /><span className="small muted">n° {u.memberNumber}</span></>}</td>
                  <td className="small">{o.lines.map((l) => <div key={l.ref + l.format}>{l.qty} × {l.ref} <span className="muted">({l.format}{l.luxe ? ', luxe' : ''})</span></div>)}</td>
                  <td className="num">{eur(o.total)}<br /><span className="small muted">{o.paymentMethod}</span></td>
                  <td><OrderStatusTag status={s} /></td>
                  <td>
                    {s === 'en_attente_paiement' && <button className="btn btn--sm btn--azur" onClick={() => set(o, 'payee')}>Valider le règlement</button>}
                    {s === 'payee' && <button className="btn btn--sm" onClick={() => set(o, o.lines.every((l) => l.format === 'numerique') ? 'envoyee' : 'preparee')}>Valider la préparation</button>}
                    {s === 'preparee' && <button className="btn btn--sm" onClick={() => set(o, 'envoyee')}>Valider l’envoi</button>}
                    {s === 'envoyee' && <span className="small muted">Client prévenu par e-mail</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small muted" style={{ marginTop: '1rem' }}>Chaque validation envoie un e-mail au client. La validation d’un règlement par chèque ou virement débloque les versions numériques.</p>
    </>
  );
}
