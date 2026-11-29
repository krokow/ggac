import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { SiteSearch } from '@/components/SiteSearch';

export const metadata: Metadata = { title: 'Recherche' };

export default function Recherche() {
  return (
    <>
      <PageHead title="Recherche" crumbs={[{ label: 'Recherche' }]} />
      <div className="wrap" style={{ maxWidth: 900 }}>
        <Suspense fallback={null}><SiteSearch /></Suspense>
      </div>
    </>
  );
}
