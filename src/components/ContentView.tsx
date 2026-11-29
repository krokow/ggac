import Link from 'next/link';
import type { ContentPage, Rubrique } from '@/lib/types';
import { pageHref } from '@/content/rubriques';
import { asset, withBase } from '@/lib/paths';
import { PageHead } from './PageHead';

/** Gabarit commun des pages de contenu : bannière de la rubrique, sous-navigation, texte. */
export function ContentView({ rubrique, page, sub }: { rubrique: Rubrique; page: ContentPage; sub?: ContentPage }) {
  const current = sub ?? page;
  const crumbs = [
    { label: rubrique.title },
    ...(sub ? [{ label: page.title, href: pageHref(rubrique.slug, page) }] : []),
    { label: current.title },
  ];
  return (
    <>
      {rubrique.banners.length > 0 && (
        <div className="page-banner" aria-hidden>
          <img src={asset(rubrique.banners[0])} alt="" />
        </div>
      )}
      <PageHead title={current.title} lead={current.lead} crumbs={crumbs} />
      <div className="wrap with-aside">
        <nav className="subnav" aria-label={rubrique.title}>
          <h2>{rubrique.title}</h2>
          <ul>
            {rubrique.pages.map((p) => (
              <li key={p.slug}>
                <Link href={pageHref(rubrique.slug, p)} aria-current={p.slug === page.slug && !sub ? 'page' : undefined}>
                  {p.menuTitle ?? p.title}
                </Link>
                {p.slug === page.slug && p.children && (
                  <ul>
                    {p.children.map((c) => (
                      <li key={c.slug}>
                        <Link href={pageHref(rubrique.slug, c, p.slug)} aria-current={sub?.slug === c.slug ? 'page' : undefined}>
                          {c.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div>
          {current.pending ? (
            <div className="pending-block">
              <p className="label">Contenu à reprendre</p>
              <p style={{ marginBottom: 0 }}>
                Le texte de cette page sera repris de l’ancien site lors de la migration des contenus. Les administrateurs pourront
                ensuite le modifier depuis l’interface d’administration (textes mis en forme, images, carrousel).
              </p>
            </div>
          ) : (
            <div className="prose" dangerouslySetInnerHTML={{ __html: withBase(current.html) }} />
          )}
          {!sub && page.children && page.children.length > 0 && (
            <section style={{ marginTop: '2.5rem' }}>
              <h2>Dans cette rubrique</h2>
              <ul>
                {page.children.map((c) => (
                  <li key={c.slug}><Link href={pageHref(rubrique.slug, c, page.slug)}>{c.title}</Link></li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
