'use client';
import { eur } from '@/lib/rules';
import { useCartTotals } from './useCartTotals';

export function Summary({ children }: { children?: React.ReactNode }) {
  const { subtotal, ship, total } = useCartTotals();
  return (
    <aside className="panel summary">
      <h2 style={{ fontSize: '1.25rem' }}>Récapitulatif</h2>
      <dl>
        <dt>Sous-total</dt>
        <dd>{eur(subtotal)}</dd>
        <dt>
          Frais d’envoi
          {ship.mode !== 'aucun' && (
            <span className="small muted" style={{ display: 'block' }}>
              {ship.mode === 'lettre' ? 'Lettre suivie' : 'Colis'} · {ship.weight.toLocaleString('fr-FR')} g ·{' '}
              {ship.thickness.toLocaleString('fr-FR')} cm
            </span>
          )}
        </dt>
        <dd>{ship.mode === 'aucun' ? '—' : eur(ship.price)}</dd>
        <dt className="total">Total</dt>
        <dd className="total">{eur(total)}</dd>
      </dl>
      <p className="small muted">
        Association non assujettie à la TVA. Frais d’envoi pour la France métropolitaine, calculés selon le poids et l’épaisseur des
        livres. Les versions numériques ne sont pas expédiées.
      </p>
      {children}
    </aside>
  );
}
