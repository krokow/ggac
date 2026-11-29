import type { Metadata } from 'next';
import { PageHead } from '@/components/PageHead';
import { Checkout } from '@/components/shop/Checkout';

export const metadata: Metadata = { title: 'Commande' };

export default function Commande() {
  return (
    <>
      <PageHead title="Commande" crumbs={[{ label: 'Panier', href: '/panier' }, { label: 'Commande' }]} />
      <div className="wrap"><Checkout /></div>
    </>
  );
}
