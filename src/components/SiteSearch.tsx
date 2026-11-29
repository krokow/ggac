'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { BOOKS, COLLECTIONS } from '@/content/catalogue';
import { RUBRIQUES, pageHref } from '@/content/rubriques';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const strip = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

interface Hit { title: string; href: string; kind: string; excerpt?: string }

export function SiteSearch() {
  const q = useSearchParams().get('q') ?? '';
  const router = useRouter();
  const hits = useMemo<Hit[]>(() => {
    const n = norm(q.trim());
    if (n.length < 2) return [];
    const out: Hit[] = [];
    for (const r of RUBRIQUES)
      for (const p of [...r.pages, ...r.pages.flatMap((x) => (x.children ?? []).map((c) => ({ ...c, parent: x.slug })))]) {
        const text = `${p.title} ${p.lead ?? ''} ${strip(p.html)}`;
        const i = norm(text).indexOf(n);
        if (i >= 0)
          out.push({ title: p.title, href: pageHref(r.slug, p, 'parent' in p ? (p as { parent: string }).parent : undefined), kind: r.title, excerpt: text.slice(Math.max(0, i - 60), i + 120) });
      }
    for (const b of BOOKS) {
      const text = `${b.title} ${b.commune ?? ''} ${b.authors ?? ''} ${b.ref} ${(b.summary ?? []).join(' ')}`;
      const i = norm(text).indexOf(n);
      if (i >= 0) out.push({ title: `${b.title}${b.tome ? ` — ${b.tome}` : ''}`, href: `/publications/livre/${b.ref}`, kind: COLLECTIONS[b.collection].title, excerpt: i > b.title.length ? text.slice(Math.max(0, i - 60), i + 120) : undefined });
    }
    return out.slice(0, 60);
  }, [q]);

  const mark = (s: string) => {
    const i = norm(s).indexOf(norm(q.trim()));
    if (i < 0) return s;
    return <>{s.slice(0, i)}<mark>{s.slice(i, i + q.trim().length)}</mark>{s.slice(i + q.trim().length)}</>;
  };

  return (
    <>
      <form role="search" onSubmit={(e) => { e.preventDefault(); router.push(`/recherche?q=${encodeURIComponent(String(new FormData(e.currentTarget).get('q')))}`); }} style={{ display: 'flex', gap: 8, marginBottom: '2rem' }}>
        <label htmlFor="sq" className="sr-only">Rechercher</label>
        <input id="sq" name="q" className="input input--lg" defaultValue={q} key={q} placeholder="Commune, nom de famille, publication…" />
        <button className="btn btn--lg">Rechercher</button>
      </form>
      {q && <p className="muted">{hits.length} résultat{hits.length > 1 ? 's' : ''} pour « {q} »</p>}
      <ul className="search-results">
        {hits.map((h) => (
          <li key={h.href + h.title}>
            <span className="label">{h.kind}</span>
            <br />
            <Link href={h.href}>{mark(h.title)}</Link>
            {h.excerpt && <p className="small muted" style={{ margin: '0.3rem 0 0' }}>…{mark(h.excerpt)}…</p>}
          </li>
        ))}
      </ul>
      <p className="small muted" style={{ marginTop: '2rem' }}>Pour rechercher une personne décédée depuis 1970, utilisez la <Link href="/espace-membre/deces">base des décès</Link> de l’espace membre.</p>
    </>
  );
}
