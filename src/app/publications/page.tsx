import Link from 'next/link';
import type { Metadata } from 'next';
import { COLLECTIONS, booksIn, nouveautes } from '@/content/catalogue';
import type { Collection } from '@/lib/types';
import { PageHead } from '@/components/PageHead';
import { BookCard } from '@/components/BookCard';
import { CollectionNav } from '@/components/CollectionNav';

export const metadata: Metadata = { title: 'Publications' };

const ORDER: Collection[] = ['farda', 'dictionnaires', 'editions', 'genealogies', 'fardes'];

export default function Publications() {
  return (
    <>
      <PageHead
        title="Publications"
        crumbs={[{ label: 'Publications' }]}
        lead="Toutes nos publications sont imprimées à la demande et toujours disponibles, en version papier ou numérique. Les versions numériques se lisent dans l’espace membre."
      />
      <div className="wrap">
        <CollectionNav />
        <section className="coll-block" id="nouveautes">
          <div className="coll-block__head">
            <div>
              <h2>Nouveautés</h2>
              <p>Le dernier numéro de Farda et les derniers dictionnaires parus.</p>
            </div>
          </div>
          <div className="book-grid book-grid--row">
            {nouveautes().map((b) => <BookCard key={b.ref} book={b} />)}
          </div>
        </section>
        {ORDER.map((c) => {
          const list = booksIn(c);
          const info = COLLECTIONS[c];
          return (
            <section key={c} className="coll-block">
              <div className="coll-block__head">
                <div>
                  <h2>{info.title}</h2>
                  <p>{info.intro}</p>
                </div>
                <Link className="link-arrow" href={`/publications/${info.slug}`}>
                  {list.length > 6 ? `Voir les ${list.length} titres` : 'Voir la collection'}
                </Link>
              </div>
              <div className="book-grid book-grid--row">
                {list.slice(0, 6).map((b) => <BookCard key={b.ref} book={b} />)}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
