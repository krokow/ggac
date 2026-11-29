'use client';
import Link from 'next/link';
import { useSession } from '@/lib/session';
import { eur, frDate } from '@/lib/rules';
import { OrderStatusTag } from '@/components/member/OrderStatusTag';

const FLOW = ['payee', 'preparee', 'envoyee'] as const;

export default function Commandes() {
  const { user, orders } = useSession();
  if (!user) return null;
  const mine = orders.filter((o) => o.userId === user.id);
  return (
    <>
      <h2>Mes commandes</h2>
      {!mine.length && <p className="muted">Aucune commande. <Link href="/publications">Parcourir les publications</Link></p>}
      <div className="stack">
        {mine.map((o) => {
          const idx = FLOW.indexOf(o.status as (typeof FLOW)[number]);
          return (
            <article key={o.id} className="panel order">
              <div className="panel__head">
                <h3 className="num">Commande {o.number}</h3>
                <OrderStatusTag status={o.status} />
              </div>
              <p className="small muted">
                Passée le {frDate(o.date)} · règlement {o.paymentMethod === 'helloasso' ? 'HelloAsso' : o.paymentMethod === 'carte' ? 'par carte' : o.paymentMethod === 'cheque' ? 'par chèque' : 'par virement'}
              </p>
              <table className="table">
                <tbody>
                  {o.lines.map((l) => (
                    <tr key={l.ref + l.format}>
                      <td><Link href={`/publications/livre/${l.ref}`}>{l.title}</Link> <span className="small muted">({l.format}{l.luxe ? ', luxe' : ''})</span></td>
                      <td className="num">{l.qty} × {eur(l.unitPrice + (l.luxe ? 12 : 0))}</td>
                    </tr>
                  ))}
                  <tr><td className="muted">Frais d’envoi</td><td className="num">{o.shipping ? eur(o.shipping) : '—'}</td></tr>
                  <tr><td><strong>Total</strong></td><td className="num"><strong>{eur(o.total)}</strong></td></tr>
                </tbody>
              </table>
              {o.status !== 'annulee' && (
                <ol className="order-flow">
                  <li className={o.status !== 'en_attente_paiement' ? 'is-done' : 'is-current'}>Règlement</li>
                  <li className={idx >= 1 ? 'is-done' : idx === 0 ? 'is-current' : ''}>Préparation</li>
                  <li className={idx >= 2 ? 'is-done' : idx === 1 ? 'is-current' : ''}>Envoi</li>
                </ol>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
