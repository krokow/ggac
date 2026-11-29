import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { COLLECTIONS, booksIn, DICTIONNAIRES_EN_COURS } from '@/content/catalogue';
import type { Collection } from '@/lib/types';
import { PageHead } from '@/components/PageHead';
import { BookCard } from '@/components/BookCard';
import { CollectionNav } from '@/components/CollectionNav';
import { DictionnaireIndex } from '@/components/DictionnaireIndex';

type Params = { collection: string };

export function generateStaticParams(): Params[] {
  return Object.values(COLLECTIONS).map((c) => ({ collection: c.slug }));
}

const bySlug = (slug: string) => (Object.keys(COLLECTIONS) as Collection[]).find((k) => COLLECTIONS[k].slug === slug);

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const k = bySlug((await params).collection);
  return { title: k ? COLLECTIONS[k].title : 'Publications' };
}

export default async function CollectionPage({ params }: { params: Promise<Params> }) {
  const k = bySlug((await params).collection);
  if (!k) notFound();
  const info = COLLECTIONS[k];
  const books = booksIn(k);

  return (
    <>
      <PageHead title={info.title} lead={info.intro} crumbs={[{ label: 'Publications', href: '/publications' }, { label: info.title }]} />
      <div className="wrap">
        <CollectionNav current={info.slug} />
        {k === 'dictionnaires' ? (
          <>
            <div className="notice notice--gold" style={{ marginBottom: '2rem' }}>
              <div>
                <strong>Version luxe et frais d’envoi</strong>
                Couverture rigide bordeaux et titre en lettres dorées : supplément de 12 €. Les frais d’envoi sont calculés automatiquement
                dans le panier selon le poids et l’épaisseur des livres commandés. La version numérique est réservée aux membres.
              </div>
            </div>
            <DictionnaireIndex books={books} enCours={DICTIONNAIRES_EN_COURS} />
          </>
        ) : (
          <>
            {k === 'farda' && (
              <div className="notice notice--info" style={{ marginBottom: '2rem' }}>
                <div>
                  <strong>Tous les numéros sont disponibles</strong>
                  Version papier : 4 € le numéro (+ frais d’envoi). Version numérique : gratuite pour les membres dans la bibliothèque
                  numérique, 3 € le numéro pour les non-membres. Les sommaires des numéros 1 à 90 seront repris de l’ancien site.
                </div>
              </div>
            )}
            <div className="book-grid">
              {books.map((b) => <BookCard key={b.ref} book={b} />)}
            </div>
          </>
        )}
      </div>
    </>
  );
}
