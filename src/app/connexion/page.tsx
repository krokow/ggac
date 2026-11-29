import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { LoginForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Connexion' };

export default function Page() {
  return (
    <>
      <PageHead title="Connexion" crumbs={[{ label: 'Espace membre', href: '/espace-membre' }, { label: 'Connexion' }]} lead="Accédez à votre espace membre, vos commandes et vos publications numériques." />
      <div className="wrap" style={{ maxWidth: 600 }}>
        <Suspense fallback={null}><LoginForm /></Suspense>
      </div>
    </>
  );
}
