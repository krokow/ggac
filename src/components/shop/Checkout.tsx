'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Address, Order } from '@/lib/types';
import { useSession } from '@/lib/session';
import { eur } from '@/lib/rules';
import { Icon } from '../Icon';
import { Summary } from './Summary';
import { useCartTotals } from './useCartTotals';

const STEPS = ['Coordonnées', 'Livraison', 'Paiement', 'Confirmation'];
type Pay = Order['paymentMethod'];

export function Checkout() {
  const { ready, user, cart, addOrder, clearCart } = useSession();
  const { lines, ship, total } = useCartTotals();
  const [step, setStep] = useState(1);
  const [addr, setAddr] = useState<Address | null>(null);
  const [billingSame, setBillingSame] = useState(true);
  const [pay, setPay] = useState<Pay>('helloasso');
  const [done, setDone] = useState<Order | null>(null);
  const needsShipping = ship.mode !== 'aucun';

  if (!ready) return <p className="muted">Chargement…</p>;
  if (!done && !cart.length)
    return <div className="empty panel"><p>Votre panier est vide.</p><Link href="/publications" className="btn">Voir les publications</Link></div>;

  const a = addr ?? user?.shippingAddress ?? { line1: '', postalCode: '', city: '', country: 'France' };
  const current = done ? 4 : !user ? 1 : step;

  return (
    <>
      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s} className={i + 1 === current ? 'is-current' : i + 1 < current ? 'is-done' : ''}>{s}</li>
        ))}
      </ol>

      {done ? (
        <div className="panel" style={{ maxWidth: 720 }}>
          <div className="notice notice--ok" style={{ marginBottom: '1.2rem' }}>
            <Icon name="check" />
            <div><strong>Commande {done.number} enregistrée</strong>Un e-mail de confirmation vous a été envoyé ({user?.email}).</div>
          </div>
          {done.paymentMethod === 'cheque' || done.paymentMethod === 'virement' ? (
            <p>
              Votre commande sera préparée dès réception de votre règlement de <strong>{eur(done.total)}</strong>{' '}
              {done.paymentMethod === 'cheque'
                ? 'par chèque à l’ordre du G.G.A.C., à envoyer à : G.G.A.C., B.P. 11, 59161 Escaudœuvres, en indiquant le n° de commande.'
                : 'par virement (IBAN indiqué dans l’e-mail), en indiquant le n° de commande en référence.'}
            </p>
          ) : (
            <p>Paiement reçu. Votre commande est transmise aux bénévoles pour préparation ; vous serez prévenu par e-mail lors de l’envoi.</p>
          )}
          {done.lines.some((l) => l.format === 'numerique') && (
            <p>Les versions numériques sont disponibles {done.paymentMethod === 'cheque' || done.paymentMethod === 'virement' ? 'dès validation du paiement' : 'dès maintenant'} dans votre bibliothèque.</p>
          )}
          <div className="hero__actions">
            <Link href="/espace-membre/commandes" className="btn btn--azur">Suivre mes commandes</Link>
            <Link href="/publications" className="btn btn--quiet">Retour aux publications</Link>
          </div>
        </div>
      ) : (
        <div className="with-aside with-aside--right">
          <div>
            {!user && (
              <div className="panel">
                <h2>Identifiez-vous pour commander</h2>
                <p>Un compte permet de suivre vos commandes et de retrouver vos publications numériques.</p>
                <div className="hero__actions">
                  <Link href="/connexion?suite=/commande" className="btn">J’ai déjà un compte</Link>
                  <Link href="/inscription?suite=/commande" className="btn btn--quiet">Créer un compte</Link>
                </div>
                <p className="small muted" style={{ marginTop: '1rem', marginBottom: 0 }}>Démo : choisissez un profil dans le panneau « Démo » en bas de l’écran.</p>
              </div>
            )}

            {user && step === 1 && (
              <form className="stack" onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
                <fieldset>
                  <legend>Vos coordonnées</legend>
                  <div className="form-grid">
                    <label className="field"><span>Prénom</span><input className="input" defaultValue={user.firstName} required /></label>
                    <label className="field"><span>Nom</span><input className="input" defaultValue={user.lastName} required /></label>
                    <label className="field"><span>E-mail</span><input className="input" type="email" defaultValue={user.email} required /></label>
                    <label className="field"><span>Téléphone <span className="hint">(facultatif)</span></span><input className="input" defaultValue={user.phone} /></label>
                  </div>
                </fieldset>
                <button className="btn btn--lg">Continuer</button>
              </form>
            )}

            {user && step === 2 && (
              <form onSubmit={(e) => { e.preventDefault(); setStep(3); }}>
                {needsShipping ? (
                  <fieldset>
                    <legend>Adresse de livraison</legend>
                    <div className="form-grid">
                      <label className="field span-2"><span>Adresse</span><input className="input" value={a.line1} onChange={(e) => setAddr({ ...a, line1: e.target.value })} required /></label>
                      <label className="field"><span>Code postal</span><input className="input" value={a.postalCode} onChange={(e) => setAddr({ ...a, postalCode: e.target.value })} required /></label>
                      <label className="field"><span>Ville</span><input className="input" value={a.city} onChange={(e) => setAddr({ ...a, city: e.target.value })} required /></label>
                      <label className="field"><span>Pays</span>
                        <select className="select" value={a.country} onChange={(e) => setAddr({ ...a, country: e.target.value })}>
                          <option>France</option><option>Belgique</option><option>Autre pays</option>
                        </select>
                      </label>
                    </div>
                    {a.country !== 'France' && <p className="notice notice--warn small" style={{ marginTop: '1rem' }}>Envoi hors France : les frais seront ajustés par l’association avant validation.</p>}
                    <label className="check" style={{ marginTop: '1rem' }}>
                      <input type="checkbox" checked={billingSame} onChange={(e) => setBillingSame(e.target.checked)} />
                      <span>Adresse de facturation identique</span>
                    </label>
                  </fieldset>
                ) : (
                  <div className="notice notice--info" style={{ marginBottom: '1.5rem' }}><Icon name="info" /><div>Commande uniquement numérique : aucun envoi postal.</div></div>
                )}
                {!billingSame && (
                  <fieldset>
                    <legend>Adresse de facturation</legend>
                    <div className="form-grid">
                      <label className="field span-2"><span>Adresse</span><input className="input" required /></label>
                      <label className="field"><span>Code postal</span><input className="input" required /></label>
                      <label className="field"><span>Ville</span><input className="input" required /></label>
                    </div>
                  </fieldset>
                )}
                <div className="hero__actions" style={{ marginTop: 0 }}>
                  <button type="button" className="btn btn--quiet" onClick={() => setStep(1)}>Retour</button>
                  <button className="btn btn--lg">Continuer vers le paiement</button>
                </div>
              </form>
            )}

            {user && step === 3 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const o: Order = {
                    id: `o-${Date.now()}`,
                    number: `C-2026-${String(170 + Math.floor(Math.random() * 800)).padStart(4, '0')}`,
                    userId: user.id,
                    date: new Date().toISOString().slice(0, 10),
                    lines: lines.map((l) => ({ ref: l.ref, format: l.format, qty: l.qty, luxe: l.luxe, title: l.book.title, unitPrice: l.unit })),
                    shipping: ship.price,
                    total,
                    status: pay === 'cheque' || pay === 'virement' ? 'en_attente_paiement' : 'payee',
                    paymentMethod: pay,
                  };
                  addOrder(o);
                  clearCart();
                  setDone(o);
                  window.scrollTo({ top: 0 });
                }}
              >
                <fieldset>
                  <legend>Mode de règlement</legend>
                  <p className="small muted" style={{ marginTop: 0 }}>
                    Démo : les trois options du devis sont présentées. Une seule (ou deux) sera retenue avec l’association.
                  </p>
                  <div className="choice-list">
                    <label className="choice">
                      <input type="radio" name="pay" checked={pay === 'helloasso'} onChange={() => setPay('helloasso')} />
                      <span>Carte bancaire via HelloAsso<small>Plateforme des associations, sans commission. Une contribution volontaire à HelloAsso vous sera proposée.</small></span>
                      <span />
                    </label>
                    <label className="choice">
                      <input type="radio" name="pay" checked={pay === 'carte'} onChange={() => setPay('carte')} />
                      <span>Carte bancaire sur le site<small>Paiement sécurisé (Stripe)</small></span>
                      <Icon name="card" />
                    </label>
                    <label className="choice">
                      <input type="radio" name="pay" checked={pay === 'cheque'} onChange={() => setPay('cheque')} />
                      <span>Chèque<small>À l’ordre du G.G.A.C. La commande est préparée à réception.</small></span>
                      <span />
                    </label>
                    <label className="choice">
                      <input type="radio" name="pay" checked={pay === 'virement'} onChange={() => setPay('virement')} />
                      <span>Virement bancaire<small>Coordonnées bancaires envoyées par e-mail.</small></span>
                      <span />
                    </label>
                  </div>
                </fieldset>
                <label className="check" style={{ marginBottom: '1.2rem' }}>
                  <input type="checkbox" required />
                  <span>J’ai lu et j’accepte les <Link href="/mentions-legales#cgv">conditions générales de vente</Link>.</span>
                </label>
                <div className="hero__actions" style={{ marginTop: 0 }}>
                  <button type="button" className="btn btn--quiet" onClick={() => setStep(2)}>Retour</button>
                  <button className="btn btn--lg">{pay === 'cheque' || pay === 'virement' ? 'Valider la commande' : `Payer ${eur(total)}`}</button>
                </div>
              </form>
            )}
          </div>
          <Summary>
            <ul className="small" style={{ paddingLeft: '1.1em', margin: 0 }}>
              {lines.map((l) => (
                <li key={`${l.ref}-${l.format}-${l.luxe}`}>{l.qty > 1 ? `${l.qty} × ` : ''}{l.book.commune ?? l.book.title} ({l.format})</li>
              ))}
            </ul>
          </Summary>
        </div>
      )}
    </>
  );
}
