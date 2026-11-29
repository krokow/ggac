import Link from 'next/link';
import type { Metadata } from 'next';
import { RUBRIQUES, pageHref } from '@/content/rubriques';
import { COLLECTIONS } from '@/content/catalogue';
import { PageHead } from '@/components/PageHead';

export const metadata: Metadata = { title: 'Plan du site' };

export default function Plan() {
  return (
    <>
      <PageHead title="Plan du site" crumbs={[{ label: 'Plan du site' }]} />
      <div className="wrap sitemap">
        {RUBRIQUES.map((r) => (
          <section key={r.slug}>
            <h2>{r.title}</h2>
            <ul>
              {r.pages.map((p) => (
                <li key={p.slug}>
                  <Link href={pageHref(r.slug, p)}>{p.title}</Link>
                  {p.children && (
                    <ul>{p.children.map((c) => <li key={c.slug}><Link href={pageHref(r.slug, c, p.slug)}>{c.title}</Link></li>)}</ul>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section>
          <h2>Boutique</h2>
          <ul>
            <li><Link href="/publications">Toutes les publications</Link></li>
            {Object.values(COLLECTIONS).filter((c) => c.slug !== 'gratuites').map((c) => <li key={c.slug}><Link href={`/publications/${c.slug}`}>{c.title}</Link></li>)}
            <li><Link href="/panier">Panier</Link></li>
          </ul>
        </section>
        <section>
          <h2>Espace membre</h2>
          <ul>
            <li><Link href="/espace-membre">Accueil de l’espace membre</Link></li>
            <li><Link href="/espace-membre/bibliotheque">Bibliothèque numérique</Link></li>
            <li><Link href="/espace-membre/deces">Base des décès depuis 1970</Link></li>
            <li><Link href="/espace-membre/commandes">Mes commandes</Link></li>
            <li><Link href="/espace-membre/profil">Mes informations</Link></li>
          </ul>
        </section>
        <section>
          <h2>Informations</h2>
          <ul>
            <li><Link href="/agenda">Agenda</Link></li>
            <li><Link href="/adhesion">Adhésion</Link></li>
            <li><Link href="/contact">Nous écrire</Link></li>
            <li><Link href="/mentions-legales">Mentions légales</Link></li>
          </ul>
        </section>
      </div>
    </>
  );
}
