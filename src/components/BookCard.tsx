import Link from 'next/link';
import type { Book } from '@/lib/types';
import { eur } from '@/lib/rules';
import { Cover } from './Cover';

export function BookCard({ book, showPrice = true }: { book: Book; showPrice?: boolean }) {
  return (
    <Link href={`/publications/livre/${book.ref}`} className="book-card">
      <Cover book={book} />
      <span className="book-card__title">
        {book.collection === 'dictionnaires' ? book.commune : book.title}
      </span>
      <span className="book-card__meta">
        {book.subtitle && <span>{book.subtitle}</span>}
        {book.date && <span>{book.date}</span>}
        <span className="num">{book.ref}</span>
        {showPrice && book.pricePaper != null && <span className="book-card__price">{eur(book.pricePaper)}</span>}
      </span>
    </Link>
  );
}
