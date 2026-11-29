'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Book } from '@/lib/types';
import { useSession } from '@/lib/session';
import { canBuyDigital, canRead, digitalPrice, eur, LUXE_SUPPLEMENT } from '@/lib/rules';
import { Icon } from '../Icon';

export function BuyBox({ book }: { book: Book }) {
  const { user, now, addToCart, ready } = useSession();
  const readable = ready && canRead(user, book, now);
  const owned = !!user?.digitalPurchases.includes(book.ref);
  const digitalOk = canBuyDigital(user, book);
  const dPrice = digitalPrice(user, book, now);
  const hasPaper = book.pricePaper != null;
  const hasDigital = (book.priceDigital ?? 0) > 0;
  const [format, setFormat] = useState<'papier' | 'numerique'>(hasPaper ? 'papier' : 'numerique');
  const [luxe, setLuxe] = useState(false);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const freeForMember = book.digitalFreeForMembers && dPrice === 0;
  const digitalDisabled = !digitalOk || owned || freeForMember;

  return (
    <div className="buybox">
      {readable && (
        <p style={{ marginTop: 0 }}>
          <Link className="read-link" href={`/espace-membre/lecture/${book.ref}`}>
            <Icon name="eye" /> Lire la version numérique dans ma bibliothèque
          </Link>
        </p>
      )}

      {(hasPaper || hasDigital) ? (
        <>
          <fieldset style={{ border: 0, padding: 0, margin: 0, background: 'none' }}>
            <legend className="sr-only">Format</legend>
            <div className="choice-list">
              {hasPaper && (
                <label className="choice">
                  <input type="radio" name="format" checked={format === 'papier'} onChange={() => setFormat('papier')} />
                  <span>Version papier<small>Imprimée à la demande, expédiée sous 2 à 3 semaines</small></span>
                  <span className="choice__price">{eur(book.pricePaper! + (luxe && format === 'papier' ? LUXE_SUPPLEMENT : 0))}</span>
                </label>
              )}
              {hasDigital && (
                <label className="choice" aria-disabled={digitalDisabled} style={digitalDisabled ? { opacity: 0.65, cursor: 'default' } : undefined}>
                  <input type="radio" name="format" checked={format === 'numerique'} disabled={digitalDisabled} onChange={() => setFormat('numerique')} />
                  <span>
                    Version numérique
                    <small>
                      {owned
                        ? 'Déjà dans votre bibliothèque'
                        : freeForMember
                          ? 'Gratuite pour vous, dans votre bibliothèque numérique'
                          : !digitalOk
                            ? 'Réservée aux membres de l’association'
                            : 'Lecture en ligne dans l’espace membre'}
                    </small>
                  </span>
                  <span className="choice__price">{freeForMember ? 'Offerte' : eur(dPrice)}</span>
                </label>
              )}
            </div>
          </fieldset>

          {format === 'papier' && book.luxeAvailable && (
            <label className="check" style={{ marginBottom: '1rem' }}>
              <input type="checkbox" checked={luxe} onChange={(e) => setLuxe(e.target.checked)} />
              <span>Version luxe : couverture rigide bordeaux, titre en lettres dorées (+ {eur(LUXE_SUPPLEMENT)})</span>
            </label>
          )}

          <div className="buybox__row">
            {format === 'papier' && (
              <div className="qty" aria-label="Quantité">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Diminuer">−</button>
                <input type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} aria-label="Quantité" />
                <button onClick={() => setQty((q) => q + 1)} aria-label="Augmenter">+</button>
              </div>
            )}
            <button
              className="btn"
              disabled={format === 'numerique' && digitalDisabled}
              onClick={() => {
                addToCart({ ref: book.ref, format, qty: format === 'papier' ? qty : 1, luxe: format === 'papier' && luxe ? true : undefined });
                setAdded(true);
              }}
            >
              <Icon name="cart" size={18} /> Ajouter au panier
            </button>
            {added && (
              <span className="small" role="status">
                <Icon name="check" size={16} /> Ajouté. <Link href="/panier">Voir le panier</Link>
              </span>
            )}
          </div>
          {!user && book.digitalMembersOnly && (
            <p className="small muted" style={{ marginBottom: 0, marginTop: '1rem' }}>
              Membre du G.G.A.C. ? <Link href="/connexion">Connectez-vous</Link> pour acheter la version numérique.
            </p>
          )}
        </>
      ) : (
        <p style={{ margin: 0 }}>
          {readable ? 'Publication offerte aux membres.' : <>Publication offerte aux membres dans la bibliothèque numérique. <Link href="/adhesion">Adhérer</Link></>}
        </p>
      )}
    </div>
  );
}
