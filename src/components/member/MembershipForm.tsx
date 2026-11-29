'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Formule } from '@/lib/types';
import { useSession } from '@/lib/session';
import { COTISATIONS, eur, renewalYear, splitPayment, isMembershipCurrent, membershipYearFor } from '@/lib/rules';
import { Icon } from '../Icon';

export function MembershipForm() {
  const { user, now, updateUser, ready } = useSession();
  const [formule, setFormule] = useState<Formule>(user?.formule ?? 'individuel');
  const [abroad, setAbroad] = useState(false);
  const base = COTISATIONS[formule].amount + (abroad ? 21 : 0);
  const [amount, setAmount] = useState<number | ''>('');
  const paid = amount === '' ? base : amount;
  const split = splitPayment(formule, paid, abroad);
  const [done, setDone] = useState(false);
  const year = user && isMembershipCurrent(user, now) ? renewalYear(now) : membershipYearFor(now) + (now.getMonth() === 11 ? 1 : 0);
  const isRenewal = !!user?.memberNumber;

  if (!ready) return null;
  if (done)
    return (
      <div className="notice notice--ok">
        <Icon name="check" />
        <div>
          <strong>Merci ! Votre adhésion {year} est enregistrée.</strong>
          Les responsables de l’association en sont informés par e-mail. Vos accès sont {isRenewal ? 'rétablis' : 'ouverts'} immédiatement.
          {split.don > 0 && <> Votre reçu fiscal pour le don de {eur(split.don)} est disponible dans votre espace membre.</>}
          <p style={{ marginTop: '0.6rem' }}><Link href="/espace-membre">Aller à mon espace membre</Link></p>
        </div>
      </div>
    );

  if (!user)
    return (
      <div className="panel">
        <p>Pour adhérer en ligne, créez d’abord votre compte (ou connectez-vous si vous en avez déjà un).</p>
        <div className="hero__actions" style={{ marginTop: 0 }}>
          <Link href="/inscription?suite=/adhesion" className="btn">Créer mon compte</Link>
          <Link href="/connexion?suite=/adhesion" className="btn btn--quiet">Se connecter</Link>
        </div>
      </div>
    );

  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault();
        updateUser({ paidYear: year, formule, role: user.role === 'inscrit' ? 'membre' : user.role, memberNumber: user.memberNumber ?? 1400, affiliationYear: user.affiliationYear ?? year });
        setDone(true);
      }}
    >
      <p style={{ marginTop: 0 }}>
        {isRenewal ? <>Renouvellement pour <strong>{year}</strong> — membre n° {user.memberNumber}</> : <>Première adhésion pour <strong>{year}</strong></>}
      </p>
      <div className="choice-list" role="radiogroup" aria-label="Formule">
        {(Object.keys(COTISATIONS) as Formule[]).map((k) => (
          <label key={k} className="choice">
            <input type="radio" name="formule" checked={formule === k} onChange={() => { setFormule(k); setAmount(''); }} />
            <span>{COTISATIONS[k].label}<small>{COTISATIONS[k].detail}</small></span>
            <span className="choice__price">{eur(COTISATIONS[k].amount)}</span>
          </label>
        ))}
      </div>
      <label className="check" style={{ margin: '1rem 0' }}>
        <input type="checkbox" checked={abroad} onChange={(e) => { setAbroad(e.target.checked); setAmount(''); }} />
        <span>J’habite dans les DOM-TOM ou à l’étranger (+ 21 € pour l’envoi de Farda)</span>
      </label>
      <div className="form-grid">
        <label className="field">
          <span>Montant versé <span className="hint">— vous pouvez arrondir pour faire un don</span></span>
          <input className="input input--lg num" type="number" min={base} step="1" value={amount === '' ? base : amount} onChange={(e) => setAmount(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))} />
        </label>
        <div className="panel" style={{ background: 'var(--paper)', alignSelf: 'end' }}>
          <dl className="kv small">
            <dt>Cotisation</dt><dd>{eur(split.due)}</dd>
            <dt>Don</dt><dd>{eur(split.don)}</dd>
            {split.don > 0 && (<><dt>Coût réel du don</dt><dd>{eur(split.don - split.taxReduction)}</dd></>)}
          </dl>
        </div>
      </div>
      {paid < base && <p className="notice notice--warn small" style={{ marginTop: '1rem' }}>Le montant doit couvrir au moins la cotisation ({eur(base)}).</p>}
      <p className="small muted" style={{ marginTop: '1rem' }}>Le paiement s’effectue ensuite selon l’option retenue (carte, HelloAsso, ou chèque/virement validé par un administrateur).</p>
      <button className="btn btn--lg" disabled={paid < base}>Régler {eur(paid)}</button>
    </form>
  );
}
