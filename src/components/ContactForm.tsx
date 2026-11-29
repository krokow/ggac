'use client';
import { useState } from 'react';
import { useSession } from '@/lib/session';
import { Icon } from './Icon';

/** Les destinataires de chaque objet sont gérés dans l'administration. */
const OBJETS = [
  'Renseignements sur l’association',
  'Adhésion et cotisation',
  'Commandes et publications',
  'Question généalogique (pour Farda)',
  'Proposer mon aide / devenir bénévole',
  'Problème sur le site Internet',
];

export function ContactForm() {
  const { user } = useSession();
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <div className="notice notice--ok"><Icon name="check" /><div><strong>Message envoyé</strong>Merci, nous vous répondrons dès que possible. Une copie vous a été adressée par e-mail.</div></div>
    );
  return (
    <form className="panel" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <div className="form-grid">
        <label className="field span-2">
          <span>Objet</span>
          <select className="select" required defaultValue="">
            <option value="" disabled>Choisir…</option>
            {OBJETS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label className="field"><span>Nom et prénom</span><input className="input" required defaultValue={user ? `${user.firstName} ${user.lastName}`.trim() : ''} /></label>
        <label className="field"><span>Adresse e-mail</span><input className="input" type="email" required defaultValue={user?.email} /></label>
        {user?.memberNumber && <label className="field"><span>N° de membre</span><input className="input" readOnly value={user.memberNumber} /></label>}
        <label className="field span-2"><span>Message</span><textarea className="textarea" required minLength={10} /></label>
        <label className="sr-only" aria-hidden>Ne pas remplir<input tabIndex={-1} autoComplete="off" name="site_web" /></label>
      </div>
      <p className="small muted">Vos données ne servent qu’à vous répondre.</p>
      <button className="btn btn--lg">Envoyer</button>
    </form>
  );
}
