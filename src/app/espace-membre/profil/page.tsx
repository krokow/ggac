'use client';
import { useState } from 'react';
import type { Address } from '@/lib/types';
import { useSession } from '@/lib/session';
import { ROLE_LABEL } from '@/lib/rules';
import { Icon } from '@/components/Icon';

function AddressFields({ value, onChange, prefix }: { value?: Address; onChange: (a: Address) => void; prefix: string }) {
  const a = value ?? { line1: '', postalCode: '', city: '', country: 'France' };
  return (
    <div className="form-grid">
      <label className="field span-2"><span>Adresse</span><input className="input" value={a.line1} onChange={(e) => onChange({ ...a, line1: e.target.value })} name={`${prefix}-line1`} /></label>
      <label className="field"><span>Code postal</span><input className="input" value={a.postalCode} onChange={(e) => onChange({ ...a, postalCode: e.target.value })} /></label>
      <label className="field"><span>Ville</span><input className="input" value={a.city} onChange={(e) => onChange({ ...a, city: e.target.value })} /></label>
      <label className="field"><span>Pays</span><input className="input" value={a.country} onChange={(e) => onChange({ ...a, country: e.target.value })} /></label>
    </div>
  );
}

export default function Profil() {
  const { user, updateUser } = useSession();
  const [draft, setDraft] = useState(user);
  const [saved, setSaved] = useState(false);
  const [sameBilling, setSameBilling] = useState(!user?.billingAddress);
  if (!user || !draft) return null;
  const set = (p: Partial<typeof draft>) => { setDraft({ ...draft, ...p }); setSaved(false); };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        updateUser({ civility: draft.civility, firstName: draft.firstName, lastName: draft.lastName, email: draft.email, phone: draft.phone, shippingAddress: draft.shippingAddress, billingAddress: sameBilling ? undefined : draft.billingAddress });
        setSaved(true);
      }}
      style={{ maxWidth: 820 }}
    >
      <h2>Mes informations</h2>
      {saved && <div className="notice notice--ok" style={{ marginBottom: '1.5rem' }}><Icon name="check" /><div>Vos informations ont été enregistrées.</div></div>}

      <fieldset>
        <legend>Adhésion</legend>
        <p className="small muted" style={{ marginTop: 0 }}>Ces informations sont gérées par l’association. Pour toute correction, écrivez-nous.</p>
        <div className="form-grid">
          <label className="field"><span>Catégorie</span><input className="input" readOnly value={ROLE_LABEL[user.role]} /></label>
          <label className="field"><span>N° de membre</span><input className="input" readOnly value={user.memberNumber ?? '—'} /></label>
          <label className="field"><span>Affiliation</span><input className="input" readOnly value={user.affiliationYear ?? '—'} /></label>
          <label className="field"><span>Adhésion valable jusqu’au</span><input className="input" readOnly value={user.paidYear ? `31/12/${user.paidYear}` : '—'} /></label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Identité et contact</legend>
        <div className="form-grid">
          <label className="field"><span>Civilité</span>
            <select className="select" value={draft.civility} onChange={(e) => set({ civility: e.target.value as 'M.' | 'Mme' })}><option>Mme</option><option>M.</option></select>
          </label>
          <span />
          <label className="field"><span>Prénom</span><input className="input" value={draft.firstName} onChange={(e) => set({ firstName: e.target.value })} /></label>
          <label className="field"><span>Nom</span><input className="input" value={draft.lastName} onChange={(e) => set({ lastName: e.target.value })} /></label>
          <label className="field"><span>E-mail</span><input className="input" type="email" value={draft.email} onChange={(e) => set({ email: e.target.value })} /></label>
          <label className="field"><span>Téléphone</span><input className="input" value={draft.phone ?? ''} onChange={(e) => set({ phone: e.target.value })} /></label>
        </div>
      </fieldset>

      <fieldset>
        <legend>Adresse de livraison</legend>
        <AddressFields prefix="ship" value={draft.shippingAddress} onChange={(a) => set({ shippingAddress: a })} />
        <label className="check" style={{ marginTop: '1rem' }}>
          <input type="checkbox" checked={sameBilling} onChange={(e) => setSameBilling(e.target.checked)} />
          <span>Adresse de facturation identique</span>
        </label>
      </fieldset>
      {!sameBilling && (
        <fieldset>
          <legend>Adresse de facturation</legend>
          <AddressFields prefix="bill" value={draft.billingAddress} onChange={(a) => set({ billingAddress: a })} />
        </fieldset>
      )}

      <fieldset>
        <legend>Mot de passe</legend>
        <div className="form-grid">
          <label className="field"><span>Mot de passe actuel</span><input className="input" type="password" autoComplete="current-password" /></label>
          <label className="field"><span>Nouveau mot de passe</span><input className="input" type="password" minLength={12} autoComplete="new-password" /></label>
        </div>
      </fieldset>
      <button className="btn btn--lg">Enregistrer</button>
    </form>
  );
}
