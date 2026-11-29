'use client';
/**
 * Liseuse sécurisée (option C2 du devis).
 * Production : chaque page est une image générée côté serveur, filigranée au nom du lecteur et servie par une URL signée à durée
 * limitée ; le PDF n'est jamais envoyé au navigateur. Démo : pages simulées en HTML, même interface.
 */
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BOOK_MAP } from '@/content/catalogue';
import { useSession } from '@/lib/session';
import { canRead } from '@/lib/rules';
import { asset } from '@/lib/paths';
import type { Book } from '@/lib/types';
import { Icon } from '../Icon';
import { MemberGate } from '../member/MemberShell';

const PAGE_LIMIT = 120; // pages consultables par session

interface PageData { n: number; kind: 'cover' | 'toc' | 'text'; title?: string; lines?: number; items?: string[] }

function buildPages(b: Book): PageData[] {
  const total = Math.min(b.pages ?? 40, 400);
  const pages: PageData[] = [{ n: 1, kind: 'cover' }];
  const items = b.summary ?? [];
  if (items.length) pages.push({ n: 2, kind: 'toc', items });
  const heads = items.length ? items.map((s) => s.replace(/\s*\(p\.\s*\d+\)\s*$/, '')) : [];
  for (let n = pages.length + 1; n <= total; n++) {
    const h = heads[(n - 3) % Math.max(1, heads.length)];
    const isHead = heads.length ? (n - 3) % Math.ceil((total - 2) / heads.length) === 0 : n % 6 === 3;
    pages.push({
      n,
      kind: 'text',
      title: isHead ? (h ?? (b.collection === 'dictionnaires' ? `Familles — ${String.fromCharCode(65 + ((n * 7) % 26))}` : undefined)) : undefined,
      lines: 26 + ((n * 13) % 9),
    });
  }
  return pages;
}

function Page({ p, book, mark }: { p: PageData; book: Book; mark: string }) {
  return (
    <div className="rpage" onContextMenu={(e) => e.preventDefault()}>
      {p.kind === 'cover' ? (
        book.cover ? <img src={asset(book.cover)} alt="" draggable={false} /> : (
          <div className="rpage__typo"><span>{book.title}</span><small>{book.ref}</small></div>
        )
      ) : p.kind === 'toc' ? (
        <div className="rpage__body">
          <h3>Sommaire</h3>
          <ol>{p.items!.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </div>
      ) : (
        <div className="rpage__body">
          {p.title && <h3>{p.title}</h3>}
          {Array.from({ length: p.lines! - (p.title ? 3 : 0) }, (_, i) => (
            <span key={i} className="rline" style={{ width: `${i % 7 === 6 ? 45 + ((i * 17 + p.n) % 30) : 92 + ((i * 7 + p.n) % 8)}%` }} />
          ))}
        </div>
      )}
      <span className="rpage__num num">{p.n}</span>
      <div className="watermark" aria-hidden>
        {Array.from({ length: 6 }, (_, i) => <span key={i}>{mark}</span>)}
      </div>
    </div>
  );
}

export function Reader({ bookRef }: { bookRef: string }) {
  const { user, now, ready } = useSession();
  const book = BOOK_MAP.get(bookRef);
  const pages = useMemo(() => (book ? buildPages(book) : []), [book]);
  const [i, setI] = useState(0);
  const [spread, setSpread] = useState(true);
  const [thumbs, setThumbs] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [q, setQ] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const seen = useRef(new Set<number>());
  const [seenCount, setSeenCount] = useState(0);

  const step = spread ? 2 : 1;
  const visible = spread ? (i === 0 ? [0] : [i, i + 1].filter((x) => x < pages.length)) : [i];

  useEffect(() => {
    visible.forEach((v) => seen.current.add(v));
    setSeenCount(seen.current.size);
  }, [i, spread]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  if (!ready) return null;
  if (!book) return <div className="wrap"><p>Publication introuvable.</p></div>;
  if (!canRead(user, book, now))
    return (
      <div className="wrap" style={{ padding: '3rem 0' }}>
        <MemberGate>
          <div className="panel gate">
            <Icon name="lock" size={28} />
            <h2>Publication non disponible</h2>
            <p>Cette publication ne fait pas partie de votre bibliothèque. Vous pouvez acheter sa version numérique.</p>
            <Link href={`/publications/livre/${book.ref}`} className="btn">Voir la fiche</Link>
          </div>
        </MemberGate>
      </div>
    );

  const limited = seenCount > PAGE_LIMIT;
  function go(d: number) {
    setI((x) => {
      if (spread) {
        if (d > 0) return x === 0 ? 1 : Math.min(pages.length - 1, x + 2);
        return x <= 1 ? 0 : x - 2;
      }
      return Math.max(0, Math.min(pages.length - 1, x + d));
    });
  }
  const goTo = (idx: number) => setI(spread && idx > 0 ? (idx % 2 === 1 ? idx : idx - 1) : idx);
  const mark = `${user!.firstName} ${user!.lastName} · n° ${user!.memberNumber ?? '—'} · ${now.toLocaleDateString('fr-FR')}`;
  const results = q.trim().length >= 2
    ? pages.filter((p) => `${p.title ?? ''} ${(p.items ?? []).join(' ')}`.toLowerCase().includes(q.toLowerCase())).slice(0, 30)
    : [];

  return (
    <div className="reader" onContextMenu={(e) => e.preventDefault()}>
      <div className="reader__bar">
        <Link href="/espace-membre/bibliotheque" className="tool-btn"><Icon name="prev" size={18} /> <span className="txt">Bibliothèque</span></Link>
        <div className="reader__title">
          <strong>{book.collection === 'dictionnaires' ? book.title : book.title}</strong>
          <span className="small muted">{book.tome ?? book.date ?? book.ref}</span>
        </div>
        <div className="reader__tools">
          <button className="tool-btn" onClick={() => setShowSearch((s) => !s)} aria-pressed={showSearch} title="Rechercher dans le texte"><Icon name="search" size={18} /></button>
          <button className="tool-btn" onClick={() => setThumbs((t) => !t)} aria-pressed={thumbs} title="Vignettes"><Icon name="grid" size={18} /></button>
          <button className="tool-btn" onClick={() => { setSpread((s) => !s); }} title={spread ? 'Page simple' : 'Double page'}><Icon name={spread ? 'single' : 'spread'} size={18} /></button>
          <button className="tool-btn" onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))} title="Réduire"><Icon name="zoomOut" size={18} /></button>
          <span className="small num" style={{ minWidth: 42, textAlign: 'center' }}>{Math.round(zoom * 100)} %</span>
          <button className="tool-btn" onClick={() => setZoom((z) => Math.min(2.4, z + 0.2))} title="Agrandir"><Icon name="zoomIn" size={18} /></button>
          {book.printable && (
            <>
              <button className="tool-btn" title="Imprimer" onClick={() => alert('Démo : impression autorisée pour Farda uniquement.')}><Icon name="print" size={18} /></button>
              <button className="tool-btn" title="Télécharger" onClick={() => alert('Démo : téléchargement autorisé pour Farda uniquement.')}><Icon name="download" size={18} /></button>
            </>
          )}
        </div>
      </div>

      <div className="reader__main">
        {(thumbs || showSearch) && (
          <aside className="reader__side">
            {showSearch && (
              <div className="reader__search">
                <input className="input" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Mot à rechercher…" />
                <ul>
                  {results.map((p) => (
                    <li key={p.n}><button onClick={() => goTo(p.n - 1)}><span className="num">p. {p.n}</span> {p.title ?? 'Sommaire'}</button></li>
                  ))}
                  {q.trim().length >= 2 && !results.length && <li className="small muted">Aucun résultat.</li>}
                </ul>
              </div>
            )}
            {thumbs && (
              <div className="reader__thumbs">
                {pages.slice(0, 80).map((p, k) => (
                  <button key={p.n} onClick={() => goTo(k)} aria-current={visible.includes(k)} className="thumb">
                    <span className="num">{p.n}</span>
                  </button>
                ))}
              </div>
            )}
          </aside>
        )}
        <div className="reader__stage">
          {limited ? (
            <div className="panel gate" style={{ maxWidth: 520 }}>
              <Icon name="lock" size={28} />
              <h2>Limite de consultation atteinte</h2>
              <p>Pour protéger les publications, le nombre de pages consultées par session est limité ({PAGE_LIMIT}). Revenez plus tard pour poursuivre votre lecture.</p>
            </div>
          ) : (
            <div className={`spread ${visible.length === 2 ? 'is-double' : ''}`} style={{ ['--zoom' as string]: zoom }}>
              {visible.map((v) => <Page key={v} p={pages[v]} book={book} mark={mark} />)}
            </div>
          )}
        </div>
      </div>

      <div className="reader__nav">
        <button className="btn btn--quiet btn--sm" onClick={() => go(-1)} disabled={i === 0}><Icon name="prev" size={16} /> Précédente</button>
        <input
          type="range"
          min={0}
          max={pages.length - 1}
          value={i}
          onChange={(e) => goTo(Number(e.target.value))}
          aria-label="Aller à la page"
        />
        <span className="small num">{visible.map((v) => v + 1).join('–')} / {pages.length}</span>
        <button className="btn btn--quiet btn--sm" onClick={() => go(1)} disabled={i + step > pages.length - 1 && !(spread && i === 0)}>Suivante <Icon name="next" size={16} /></button>
      </div>
    </div>
  );
}
