'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useSession, type ProfileKey } from '@/lib/session';
import { DEMO_USERS } from '@/content/demo';
import { Icon } from './Icon';

export function LoginForm() {
  const { setProfile } = useSession();
  const router = useRouter();
  const suite = useSearchParams().get('suite') ?? '/espace-membre';
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  return (
    <form
      className="panel stack"
      onSubmit={(e) => {
        e.preventDefault();
        const email = String(new FormData(e.currentTarget).get('email')).trim().toLowerCase();
        const found = Object.entries(DEMO_USERS).find(([, u]) => u.email === email);
        if (found) {
          setProfile(found[0] as ProfileKey);
          router.push(suite);
        } else {
          const n = attempts + 1;
          setAttempts(n);
          setError(n >= 3
            ? 'Trois tentatives infructueuses : par sécurité, les connexions depuis votre adresse sont bloquées jusqu’à minuit. Un e-mail contenant un lien de déblocage vient de vous être envoyé.'
            : `Adresse e-mail ou mot de passe incorrect (tentative ${n} sur 3).`);
        }
      }}
    >
      {error && <div className={`notice ${attempts >= 3 ? 'notice--warn' : 'notice--info'}`} role="alert"><Icon name={attempts >= 3 ? 'lock' : 'info'} /><div>{error}</div></div>}
      <label className="field"><span>Adresse e-mail</span><input className="input" name="email" type="email" autoComplete="email" required disabled={attempts >= 3} /></label>
      <label className="field"><span>Mot de passe</span><input className="input" name="password" type="password" autoComplete="current-password" required disabled={attempts >= 3} /></label>
      <button className="btn btn--lg btn--block" disabled={attempts >= 3}>Se connecter</button>
      <p className="small" style={{ margin: 0, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Link href="/mot-de-passe-oublie">Première connexion ou mot de passe oublié ?</Link>
        <Link href={`/inscription${suite !== '/espace-membre' ? `?suite=${suite}` : ''}`}>Créer un compte</Link>
      </p>
      <p className="small muted" style={{ margin: 0 }}>
        Démo : utilisez par ex. <code>jean.dupont@exemple.fr</code> (membre) ou <code>michel.lemaire@exemple.fr</code> (bénévole), avec
        n’importe quel mot de passe.
      </p>
    </form>
  );
}

export function SignupForm() {
  const { setProfile } = useSession();
  const router = useRouter();
  const suite = useSearchParams().get('suite') ?? '/espace-membre';
  return (
    <form className="panel" onSubmit={(e) => { e.preventDefault(); setProfile('inscrit'); router.push(suite); }}>
      <div className="form-grid">
        <label className="field"><span>Civilité</span><select className="select"><option>Mme</option><option>M.</option></select></label>
        <span />
        <label className="field"><span>Prénom</span><input className="input" required autoComplete="given-name" /></label>
        <label className="field"><span>Nom</span><input className="input" required autoComplete="family-name" /></label>
        <label className="field span-2"><span>Adresse e-mail</span><input className="input" type="email" required autoComplete="email" /></label>
        <label className="field"><span>Mot de passe <span className="hint">12 caractères minimum</span></span><input className="input" type="password" minLength={12} required autoComplete="new-password" /></label>
        <label className="field"><span>Confirmation</span><input className="input" type="password" minLength={12} required autoComplete="new-password" /></label>
        <label className="field span-2"><span>Adresse postale</span><input className="input" required autoComplete="street-address" /></label>
        <label className="field"><span>Code postal</span><input className="input" required autoComplete="postal-code" /></label>
        <label className="field"><span>Ville</span><input className="input" required autoComplete="address-level2" /></label>
        <label className="field"><span>Pays</span><input className="input" defaultValue="France" autoComplete="country-name" /></label>
        <label className="field"><span>Téléphone <span className="hint">(facultatif)</span></span><input className="input" type="tel" autoComplete="tel" /></label>
      </div>
      <label className="check" style={{ margin: '1.2rem 0' }}>
        <input type="checkbox" required />
        <span>J’accepte que mes données soient utilisées par le G.G.A.C. pour la gestion de mon compte et de mes commandes (<Link href="/mentions-legales#confidentialite">politique de confidentialité</Link>).</span>
      </label>
      <p className="small muted">Un e-mail de confirmation vous sera envoyé pour activer votre compte. Vous êtes déjà adhérent ? Utilisez « première connexion » : votre compte existe déjà.</p>
      <button className="btn btn--lg">Créer mon compte</button>
    </form>
  );
}

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <div className="notice notice--ok"><Icon name="check" /><div><strong>Vérifiez votre messagerie</strong>Si un compte existe pour cette adresse, vous allez recevoir un lien pour choisir votre mot de passe (valable 1 heure).</div></div>
    );
  return (
    <form className="panel stack" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <label className="field"><span>Adresse e-mail</span><input className="input" type="email" required /></label>
      <button className="btn btn--lg">Recevoir le lien</button>
      <p className="small muted" style={{ margin: 0 }}>
        Vous ne recevez rien ? Votre adresse ne nous a peut-être pas été communiquée : écrivez à <a href="mailto:contact@ggac.fr">contact@ggac.fr</a>.
      </p>
    </form>
  );
}
