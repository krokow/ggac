/**
 * Rubriques et pages de contenu (gérées dans l'administration en production).
 * Les textes marqués `pending` n'ont pas encore été repris de l'ancien site.
 */
import type { Rubrique } from '@/lib/types';
import { SITE } from './site';

const pending = (title: string, slug: string, lead?: string) => ({
  slug,
  title,
  lead,
  pending: true,
  html: '',
});

export const RUBRIQUES: Rubrique[] = [
  {
    slug: 'association',
    title: 'L’association',
    banners: ['/img/ancien/banniere.jpg'],
    pages: [
      { slug: 'agenda', title: 'Agenda', href: '/agenda', html: '' },
      pending('Présentation du G.G.A.C.', 'presentation', 'Qui sommes-nous, ce que nous faisons, comment nous rejoindre.'),
      pending('Rapport moral de l’assemblée générale 2025', 'assemblee-generale-2025'),
      pending('Scaldobrésia 2025', 'scaldobresia-2025', '6e congrès européen de Généalogie et d’Histoire locale.'),
      pending('Reconnaissance du bénévolat au G.G.A.C.', 'retraite-et-benevolat'),
      {
        slug: 'zone-d-action',
        title: 'Zone d’action',
        lead: `Le G.G.A.C. couvre ${SITE.communes} communes du Cambrésis historique, à cheval sur le Nord et le Pas-de-Calais.`,
        html: `<p>Nos travaux, nos publications et nos bases de données portent sur les ${SITE.communes} communes de notre zone d’action. La carte interactive et la liste complète des communes seront reprises de l’ancien site.</p>`,
        pending: true,
      },
      { slug: 'adhesion', title: 'Adhésion', href: '/adhesion', html: '' },
      pending('Conseil d’administration', 'conseil-d-administration'),
      pending('Membres fondateurs', 'membres-fondateurs'),
      pending('Membres donateurs', 'membres-donateurs'),
    ],
  },
  {
    slug: 'publications',
    title: 'Publications',
    banners: [],
    pages: [
      { slug: 'nouveautes', title: 'Nouvelles publications', href: '/publications#nouveautes', html: '' },
      { slug: 'farda', title: 'Farda', href: '/publications/farda', html: '' },
      {
        slug: 'questions-des-membres',
        title: 'Questions des membres',
        lead: 'Cette rubrique est la vôtre ! Vous pouvez adresser vos questions généalogiques à notre association.',
        html: `
<p>Pour ce faire, formulez vos demandes de manière rédigée (sans tableaux), en indiquant vos nom et numéro d’adhérent.</p>
<div class="columns-2">
  <div><h3>Par courrier</h3><p>G.G.A.C.<br>B.P. 11<br>59161 Escaudœuvres</p></div>
  <div><h3>Par e-mail</h3><p><a href="mailto:contact@ggac.fr">contact@ggac.fr</a></p></div>
</div>
<p>Les questions doivent être précises (lieux, dates). Celles trop vagues ou hors de la zone d’action du G.G.A.C. ne seront pas traitées. Les réponses sont publiées uniquement dans notre bulletin interne <em>Farda</em>.</p>
<h2>Questions parues dans Farda n° 101 (juillet 2026)</h2>
<dl class="questions">
  <dt><span class="ref">26.II.01</span> LIMAL, XVIII<sup>e</sup>, Le Cateau-Cambrésis</dt>
  <dd><p>Je vous écris suite à l’article sur la famille LIMAL–de NIMAL du Farda n° 99 (novembre 2025). Je ne comprends pas bien ce qui est écrit page 27 concernant ceux de Cambrai. J’avais étudié ce mariage DELIMAL x MORTIER qui a eu lieu au Cateau-Cambrésis le 30 septembre 1792 (erreur de transcription sur Farda).</p><p class="signature">Françoise DUPONT-GONTARETTI — 787</p></dd>
  <dt><span class="ref">26.II.02</span> Étymologie du patronyme DUMINY</dt>
  <dd><p>Peut-on me renseigner sur la signification du nom DUMINY, DUMAISNIL ?</p><p class="signature">François DUMAISNIL — 152</p></dd>
  <dt><span class="ref">26.II.03</span> Les Poilus</dt>
  <dd><p>Est-ce que les Poilus étaient pris en photo dans leur caserne avant de partir au front ? Si oui, où peut-on les trouver ?</p><p class="signature">Cécile FÉDORKO — 1259</p></dd>
</dl>
<p class="muted">Les questions des numéros précédents (1 à 110) seront reprises dans des sous-pages, comme sur l’ancien site.</p>`,
        children: [
          pending('Questions des Farda n° 91 à 100', 'farda-91-100'),
          pending('Questions des Farda n° 101 à 110', 'farda-101-110'),
        ],
      },
      { slug: 'editions', title: 'Éditions du G.G.A.C.', href: '/publications/editions', html: '' },
      { slug: 'genealogies', title: 'Généalogies du Cambrésis', href: '/publications/genealogies', html: '' },
      { slug: 'fardes', title: 'Fardes cambrésiennes', href: '/publications/fardes', html: '' },
      { slug: 'dictionnaires', title: 'Dictionnaires des familles', href: '/publications/dictionnaires', html: '' },
    ],
  },
  {
    slug: 'bibliotheque',
    title: 'Bibliothèque',
    banners: [],
    pages: [
      pending('Bulletins et revues', 'bulletins-et-revues', 'Les revues reçues et consultables au local.'),
      pending('Contrats de mariage et autres…', 'contrats-de-mariage'),
      pending('Catalogue de la bibliothèque', 'catalogue'),
    ],
  },
  {
    slug: 'ressources',
    title: 'Ressources',
    banners: [],
    pages: [
      pending('Archives en ligne', 'archives-en-ligne', 'Liens vers les archives départementales numérisées, en France métropolitaine et outre-mer.'),
      pending('Armorial', 'armorial'),
      pending('Pairies du Cambrésis', 'pairies-du-cambresis'),
      pending('Paroisses de Cambrai', 'paroisses-de-cambrai'),
      pending('Carte de Cassini', 'carte-de-cassini'),
      {
        slug: 'revue-des-revues',
        title: 'Revue des revues',
        lead: 'Les derniers numéros des revues d’histoire locale du Cambrésis.',
        html: `
<article class="revue">
  <img src="/img/divers/cth-105.jpg" alt="Couverture de Cambrésis Terre d’Histoire n° 105" width="110">
  <div>
    <h2>Cambrésis Terre d’Histoire n° 105 <small>juin 2026</small></h2>
    <ul>
      <li>En marge de l’histoire de l’abbaye de Vaucelles : les sorcières de Montécouvez (1607-1608).</li>
      <li>Le braconnage en Cambrésis au XVIII<sup>e</sup> siècle.</li>
      <li>Sur les derniers pas des quatre Filles de la Charité d’Arras, guillotinées à Cambrai le 26 juin 1794.</li>
      <li>Le docteur Paul TIMAL (1884-1959).</li>
      <li>Paul ROYLE, du crash de Fontaine-au-Pire (18 mai 1940) à « la Grande Évasion » !</li>
    </ul>
    <p class="muted">Commande : Cambrésis Terre d’Histoire, 727 rue Haute, 59258 Les Rues-des-Vignes.</p>
  </div>
</article>
<article class="revue">
  <img src="/img/divers/jadis-149.jpg" alt="Couverture de Jadis en Cambrésis n° 149" width="110">
  <div>
    <h2>Jadis en Cambrésis n° 149 <small>mai 2026</small></h2>
    <ul>
      <li>Le Cateau : le destin d’Adèle PATURLE, jeune héritière au début du XIX<sup>e</sup> siècle.</li>
      <li>Le garde d’Ancien Régime en Cambrésis.</li>
      <li>Alexis CUVELLIER, un Ch’ti de Cambrai en Algérie.</li>
      <li>Louise de BETTIGNIES (compléments).</li>
    </ul>
    <p class="muted">Commande : Les Amis du Cambrésis, 13 rue de Cantaing, 59400 Cambrai.</p>
  </div>
</article>`,
      },
      pending('Liens utiles', 'liens-utiles'),
    ],
  },
];

export function findPage(rubrique: string, page: string, sub?: string) {
  const r = RUBRIQUES.find((x) => x.slug === rubrique);
  const p = r?.pages.find((x) => x.slug === page);
  const s = sub ? p?.children?.find((x) => x.slug === sub) : undefined;
  return { rubrique: r, page: p, sub: s };
}

export const pageHref = (r: string, p: { slug: string; href?: string }, parent?: string) =>
  p.href ?? (parent ? `/${r}/${parent}/${p.slug}` : `/${r}/${p.slug}`);
