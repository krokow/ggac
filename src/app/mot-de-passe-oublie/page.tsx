import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { ForgotForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Première connexion ou mot de passe oublié' };

export default function Page() {
  return (
    <>
      <PageHead title="Première connexion ou mot de passe oublié" crumbs={[{ label: 'Espace membre', href: '/espace-membre' }, { label: 'Première connexion ou mot de passe oublié' }]} lead="Indiquez votre adresse e-mail : vous recevrez un lien pour choisir un nouveau mot de passe." />
      <div className="wrap" style={{ maxWidth: 600 }}>
        <Suspense fallback={null}><ForgotForm /></Suspense>
      </div>
    </>
  );
}
