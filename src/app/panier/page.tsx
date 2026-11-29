import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { CartView } from '@/components/shop/CartView';

export const metadata: Metadata = { title: 'Panier' };

export default function Panier() {
  return (
    <>
      <PageHead title="Panier" crumbs={[{ label: 'Panier' }]} />
      <div className="wrap"><CartView /></div>
    </>
  );
}
