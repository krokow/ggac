'use client';
import { useState } from 'react';
import { DEMO_PROFILES } from '@/content/demo';
import { useSession, type ProfileKey } from '@/lib/session';
import { IS_DEMO } from '@/lib/paths';
import { Icon } from './Icon';

const DATES: { value: string | null; label: string }[] = [
  { value: null, label: 'Aujourd’hui' },
  { value: '2026-12-15', label: '15 décembre 2026 (période de renouvellement)' },
  { value: '2027-02-10', label: '10 février 2027 (après la date limite)' },
  { value: '2027-06-01', label: '1er juin 2027' },
];

/** Panneau de démonstration : changer de profil et simuler une date (n'existe pas en production). */
export function DemoBar() {
  const { profile, setProfile, simulatedDate, setSimulatedDate, clearCart } = useSession();
  const [open, setOpen] = useState(false);
  if (!IS_DEMO) return null;
  const current = DEMO_PROFILES.find((p) => p.key === profile);

  return (
    <aside className={`demobar ${open ? 'is-open' : ''}`} aria-label="Démonstration">
      <button className="demobar__toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="demobar__dot" /> Démo<span className="demobar__label"> · {current?.label}</span>
        {simulatedDate && <span className="demobar__date demobar__label"> · {new Date(simulatedDate).toLocaleDateString('fr-FR')}</span>}
        <Icon name={open ? 'down' : 'up'} size={16} />
      </button>
      {open && (
        <div className="demobar__panel">
          <p className="small" style={{ marginTop: 0 }}>
            Version de démonstration : données fictives, rien n’est enregistré sur un serveur. Changez de profil pour voir le site
            comme chaque catégorie d’utilisateur.
          </p>
          <fieldset className="demobar__profiles">
            <legend className="label">Se connecter en tant que</legend>
            {DEMO_PROFILES.map((p) => (
              <label key={p.key} className="demobar__opt">
                <input type="radio" name="demo-profile" checked={profile === p.key} onChange={() => setProfile(p.key as ProfileKey)} />
                <span>
                  {p.label}
                  <small>{p.hint}</small>
                </span>
              </label>
            ))}
          </fieldset>
          <label className="field" style={{ marginTop: 12 }}>
            <span className="label">Simuler la date</span>
            <select className="select" value={simulatedDate ?? ''} onChange={(e) => setSimulatedDate(e.target.value || null)}>
              {DATES.map((d) => (
                <option key={d.label} value={d.value ?? ''}>{d.label}</option>
              ))}
            </select>
          </label>
          <button
            className="btn btn--quiet btn--sm"
            style={{ marginTop: 12 }}
            onClick={() => {
              clearCart();
              try {
                Object.keys(localStorage).filter((k) => k.startsWith('ggac-demo')).forEach((k) => localStorage.removeItem(k));
              } catch {}
              location.reload();
            }}
          >
            Réinitialiser la démo
          </button>
        </div>
      )}
    </aside>
  );
}
