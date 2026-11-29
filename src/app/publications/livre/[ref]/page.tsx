import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { BOOKS, BOOK_MAP, COLLECTIONS } from '@/content/catalogue';
import { bookThickness, bookWeight } from '@/lib/rules';
import { PageHead } from '@/components/PageHead';
import { BookCard } from '@/components/BookCard';
import { BookGallery } from '@/components/book/BookGallery';
import { BuyBox } from '@/components/book/BuyBox';

type Params = { ref: string };

export function generateStaticParams(): Params[] {
  return BOOKS.map((b) => ({ ref: b.ref }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const b = BOOK_MAP.get((await params).ref);
  return { title: b ? `${b.title}${b.tome ? ` — ${b.tome}` : ''}` : 'Publication', description: b?.description };
}

export default async function BookPage({ params }: { params: Promise<Params> }) {
  const book = BOOK_MAP.get((await params).ref);
  if (!book) notFound();
  const coll = COLLECTIONS[book.collection];
  const siblings = book.commune ? BOOKS.filter((b) => b.commune === book.commune && b.ref !== book.ref) : [];
  const sameColl = BOOKS.filter((b) => b.collection === book.collection && b.ref !== book.ref && !siblings.includes(b)).slice(0, 6);

  return (
    <>
      <PageHead
        title=""
        crumbs={[{ label: 'Publications', href: '/publications' }, { label: coll.title, href: `/publications/${coll.slug}` }, { label: book.ref }]}
      />
      <div className="wrap">
        <article className="book" style={{ marginTop: '-1rem' }}>
          <BookGallery book={book} />
          <div>
            <p className="label book__coll">{coll.title}</p>
            <h1>{book.title}</h1>
            {book.subtitle && <p className="book__subtitle">{book.subtitle}</p>}
            {book.authors && <p className="book__authors">{book.authors.includes('G.G.A.C.') ? 'Édition du G.G.A.C.' : `Par ${book.authors}`}</p>}
            {book.description && <p>{book.description}</p>}

            <dl className="book__specs">
              <div><dt>Référence</dt><dd>{book.ref}</dd></div>
              {book.pages && <div><dt>Pages</dt><dd>{book.pages}</dd></div>}
              {book.biographies && <div><dt>Biographies</dt><dd>{book.biographies.toLocaleString('fr-FR')}</dd></div>}
              {book.period && <div><dt>Période</dt><dd>{book.period[0]}–{book.period[1]}</dd></div>}
              {book.pages && book.pricePaper != null && <div><dt>Poids</dt><dd>{bookWeight(book.pages)} g</dd></div>}
              {book.pages && book.pricePaper != null && <div><dt>Épaisseur</dt><dd>{bookThickness(book.pages).toLocaleString('fr-FR')} cm</dd></div>}
            </dl>

            <BuyBox book={book} />

            {book.summary && book.summary.length > 0 && (
              <section style={{ marginTop: '2.5rem' }}>
                <h2>Sommaire</h2>
                <ul className="book__summary">
                  {book.summary.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </section>
            )}
            {book.collection === 'dictionnaires' && (
              <section style={{ marginTop: '2.5rem' }}>
                <h2>Noms de famille et lieux</h2>
                <p className="muted">
                  La liste des patronymes étudiés et des lieux associés (reprise de l’ancien site) sera affichée ici, avec une recherche par
                  nom.
                </p>
              </section>
            )}
          </div>
        </article>

        {siblings.length > 0 && (
          <section className="coll-block" style={{ marginTop: '3rem' }}>
            <h2>Autres tomes — {book.commune}</h2>
            <div className="book-grid">{siblings.map((b) => <BookCard key={b.ref} book={b} />)}</div>
          </section>
        )}
        {sameColl.length > 0 && (
          <section className="coll-block" style={{ marginTop: '2rem' }}>
            <div className="section-head">
              <h2>Dans la même collection</h2>
              <Link href={`/publications/${coll.slug}`} className="link-arrow">{coll.title}</Link>
            </div>
            <div className="book-grid book-grid--row">{sameColl.map((b) => <BookCard key={b.ref} book={b} />)}</div>
          </section>
        )}
      </div>
    </>
  );
}
