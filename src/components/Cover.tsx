import type { Book } from '@/lib/types';
import { asset } from '@/lib/paths';

/** Couverture : visuel fourni, ou couverture typographique reprenant la maquette jaune des publications. */
export function Cover({ book, className = '', eager = false }: { book: Book; className?: string; eager?: boolean }) {
  if (book.cover) {
    return (
      <div className={`cover ${className}`}>
        <img src={asset(book.cover)} alt={`Couverture : ${book.title}`} loading={eager ? 'eager' : 'lazy'} width={220} height={311} />
      </div>
    );
  }
  return (
    <div className={`cover cover--typo ${className}`} role="img" aria-label={`Couverture : ${book.title}`}>
      <span className="c-org">Groupe des Généalogistes Amateurs du Cambrésis</span>
      <span className="c-title">{book.title}</span>
      <img className="c-mark" src={asset('/img/logo-blasons.png')} alt="" />
      <span className="c-ref">{book.ref}</span>
    </div>
  );
}
