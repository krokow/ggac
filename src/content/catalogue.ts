import type { Book, Collection } from '@/lib/types';
import dictionnairesRaw from './generated/dictionnaires.json';
import enCoursRaw from './generated/dictionnaires-en-cours.json';
import fardaRaw from './generated/farda.json';

export const COLLECTIONS: Record<Collection, { title: string; slug: string; intro: string; shipping?: string }> = {
  farda: {
    slug: 'farda',
    title: 'Farda',
    intro:
      'Le bulletin interne d’informations du G.G.A.C., trois numéros par an depuis mars 1993 : articles de fond, généalogies, contrats de mariage, revue des revues et questions des membres. La version numérique est gratuite pour les membres. Pour les non-membres, une année n’est disponible qu’à la parution du premier numéro de l’année suivante.',
  },
  dictionnaires: {
    slug: 'dictionnaires',
    title: 'Dictionnaires des familles',
    intro:
      'Ces livres présentent, par ordre alphabétique, les biographies de l’ensemble des habitants d’une commune. Les notices sont établies à partir des registres paroissiaux et de l’état civil, dans le respect du délai légal de 75 ans, et s’appuient sur d’autres sources des archives départementales : registres d’échevinage, contrats de mariage de l’Ancien Régime…',
    shipping: 'Version luxe : couverture rigide bordeaux et titre en lettres dorées, supplément de 12 €.',
  },
  editions: {
    slug: 'editions',
    title: 'Éditions du G.G.A.C.',
    intro: 'Monographies, ouvrages sur les Poilus, souvenirs et études d’histoire locale publiés par l’association.',
  },
  genealogies: {
    slug: 'genealogies',
    title: 'Généalogies du Cambrésis',
    intro: 'Ascendances et descendances de familles et de personnalités du Cambrésis.',
  },
  fardes: {
    slug: 'fardes',
    title: 'Fardes cambrésiennes',
    intro: 'Relevés et dépouillements de sources : tables, registres, rôles et dénombrements.',
  },
  gratuites: {
    slug: 'gratuites',
    title: 'Publications numériques gratuites',
    intro: 'Quatre publications offertes en lecture aux membres dans la bibliothèque numérique.',
  },
};

const dictionnaires: Book[] = (dictionnairesRaw as Book[]).map((b) => ({
  ...b,
  subtitle: [b.tome, b.edition].filter(Boolean).join(' — ') || undefined,
  luxeAvailable: true,
  description: b.biographies
    ? `${b.biographies.toLocaleString('fr-FR')} biographies de ${b.period?.[0]} à ${b.period?.[1]}. Table alphabétique avec filiations et reconstitution à partir des actes et autres documents des Archives départementales.`
    : undefined,
}));

const farda: Book[] = (fardaRaw as Book[]).map((b) => ({ ...b, printable: true }));

/* Fiches de démonstration (à remplacer par l'import du catalogue réel). */
const autres: Book[] = [
  {
    ref: 'E013', collection: 'editions', title: 'Les « Poilus » de Cantaing-sur-Escaut morts pour la France',
    authors: 'G.G.A.C.', pages: 164, pricePaper: 20, priceDigital: 8, cover: null,
    description: 'Biographies et généalogies des soldats de la commune morts pendant la Grande Guerre.',
  },
  {
    ref: 'E039', collection: 'editions', title: 'Mes jeunes années noyelloises et cambrésiennes',
    authors: 'G.G.A.C.', pages: 128, pricePaper: 15, priceDigital: 6, cover: null,
    description: 'Souvenirs d’enfance et de jeunesse entre Noyelles-sur-Escaut et Cambrai.',
  },
  {
    ref: 'E041', collection: 'editions', title: 'Les Poilus d’Esnes morts pour la France',
    authors: 'G.G.A.C.', pages: 196, pricePaper: 22, priceDigital: 8, cover: null,
    description: 'Parution officielle lors de l’exposition des 13 et 14 mars 2027 à Esnes.',
  },
  {
    ref: 'GC12', collection: 'genealogies', title: 'Ascendance de Louis Blériot', authors: 'G.G.A.C.',
    pages: 96, pricePaper: 12, priceDigital: 5, cover: null,
  },
  {
    ref: 'FC21', collection: 'fardes', title: 'Dénombrement de 1778 — châtellenie du Cateau', authors: 'G.G.A.C.',
    pages: 210, pricePaper: 18, priceDigital: 7, cover: null,
  },
  {
    ref: 'E006', collection: 'gratuites', title: 'Ascendance et parentèle de Jean YANNE sur Estrun',
    pages: 40, pricePaper: null, priceDigital: 0, digitalFreeForMembers: true, cover: null,
  },
  {
    ref: 'E035', collection: 'gratuites', title: 'Sainte Saturnine de Sains-lès-Marquion',
    pages: 36, pricePaper: null, priceDigital: 0, digitalFreeForMembers: true, cover: null,
  },
  {
    ref: 'PC09', collection: 'gratuites', title: 'Cambrai (paroisse Saint-Aubert)',
    pages: 64, pricePaper: null, priceDigital: 0, digitalFreeForMembers: true, cover: null,
  },
  {
    ref: 'PC60', collection: 'gratuites', title: 'Palluel', pages: 52, pricePaper: null, priceDigital: 0,
    digitalFreeForMembers: true, cover: null,
  },
];

export const BOOKS: Book[] = [...farda, ...dictionnaires, ...autres];
export const BOOK_MAP = new Map(BOOKS.map((b) => [b.ref, b]));
export const DICTIONNAIRES_EN_COURS = enCoursRaw as { commune: string; authors: string }[];

export const booksIn = (c: Collection) => BOOKS.filter((b) => b.collection === c);

/** Nouveautés : dernier Farda + dernières références de dictionnaires. */
export function nouveautes() {
  const lastDf = [...dictionnaires].sort((a, b) => Number(b.ref.slice(2)) - Number(a.ref.slice(2))).slice(0, 5);
  return [farda[0], ...lastDf].filter(Boolean);
}

/** Dictionnaires regroupés par commune (plusieurs tomes possibles). */
export function dictionnairesParCommune() {
  const map = new Map<string, Book[]>();
  for (const b of dictionnaires) {
    const k = b.commune ?? b.title;
    map.set(k, [...(map.get(k) ?? []), b]);
  }
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], 'fr'));
}

export const COMMUNES_ZONE = [...new Set(dictionnaires.map((d) => d.commune!).filter(Boolean))].sort((a, b) =>
  a.localeCompare(b, 'fr'),
);
