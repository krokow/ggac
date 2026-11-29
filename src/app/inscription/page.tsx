import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { SignupForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Créer un compte' };

export default function Page() {
  return (
    <>
      <PageHead title="Créer un compte" crumbs={[{ label: 'Espace membre', href: '/espace-membre' }, { label: 'Créer un compte' }]} lead="Un compte client permet de commander des publications. Pour accéder aux ressources réservées, adhérez ensuite à l’association." />
      <div className="wrap" style={{ maxWidth: 800 }}>
        <Suspense fallback={null}><SignupForm /></Suspense>
      </div>
    </>
  );
}
