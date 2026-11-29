'use client';
import Link from 'next/link';
import { useSession } from '@/lib/session';
import { eur } from '@/lib/rules';
import { Cover } from '../Cover';
import { Icon } from '../Icon';
import { Summary } from './Summary';
import { useCartTotals } from './useCartTotals';

export function CartView() {
  const { ready, setQty, removeLine } = useSession();
  const { lines } = useCartTotals();
  if (!ready) return <p className="muted">Chargement du panier…</p>;
  if (!lines.length)
    return (
      <div className="empty panel">
        <p style={{ fontFamily: 'var(--serif)', fontSize: '1.3rem' }}>Votre panier est vide.</p>
        <Link href="/publications" className="btn">Parcourir les publications</Link>
      </div>
    );
  return (
    <div className="with-aside with-aside--right">
      <div>
        {lines.map((l) => (
          <div key={`${l.ref}-${l.format}-${l.luxe}`} className="cart-line">
            <Cover book={l.book} />
            <div>
              <Link href={`/publications/livre/${l.ref}`} className="cart-line__title">{l.book.title}</Link>
              <div className="small muted">
                {l.book.subtitle && <>{l.book.subtitle} · </>}
                {l.ref} · {l.format === 'papier' ? `Papier${l.luxe ? ', version luxe' : ''}` : 'Numérique'}
              </div>
            </div>
            {l.format === 'papier' ? (
              <div className="qty">
                <button onClick={() => setQty(l.ref, l.format, l.qty - 1, l.luxe)} aria-label="Diminuer">−</button>
                <input type="number" min={1} value={l.qty} onChange={(e) => setQty(l.ref, l.format, Number(e.target.value) || 1, l.luxe)} aria-label="Quantité" />
                <button onClick={() => setQty(l.ref, l.format, l.qty + 1, l.luxe)} aria-label="Augmenter">+</button>
              </div>
            ) : (
              <span className="small muted">1 licence</span>
            )}
            <span className="cart-line__price">{l.total === 0 ? 'Offert' : eur(l.total)}</span>
            <button className="cart-line__remove" onClick={() => removeLine(l.ref, l.format, l.luxe)} aria-label={`Retirer ${l.book.title}`}>
              <Icon name="close" size={18} />
            </button>
          </div>
        ))}
        <p style={{ marginTop: '1.5rem' }}><Link href="/publications" className="link-arrow">Continuer mes achats</Link></p>
      </div>
      <Summary>
        <Link href="/commande" className="btn btn--block btn--lg">Passer commande</Link>
      </Summary>
    </div>
  );
}
