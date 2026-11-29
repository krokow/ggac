/** Modèle de données du site. Les mêmes types serviront à la base Postgres en production. */

export type Role = 'visiteur' | 'inscrit' | 'membre' | 'benevole' | 'admin' | 'superadmin';

export type Formule = 'individuel' | 'couple' | 'donateur' | 'bienfaiteur';

export interface Address {
  line1: string;
  line2?: string;
  postalCode: string;
  city: string;
  country: string;
}

export interface User {
  id: string;
  role: Role;
  memberNumber?: number;
  civility: 'M.' | 'Mme';
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  shippingAddress: Address;
  billingAddress?: Address;
  /** Année de première adhésion */
  affiliationYear?: number;
  /** Dernière année civile de cotisation réglée */
  paidYear?: number;
  formule?: Formule;
  /** Références des publications numériques achetées */
  digitalPurchases: string[];
  /** Accès désactivé par un administrateur */
  disabled?: boolean;
  /** Pour les administrateurs : modules gérés */
  adminScopes?: AdminScope[];
}

export type AdminScope = 'utilisateurs' | 'contenus' | 'boutique' | 'agenda' | 'bases' | 'statistiques';

export type Collection =
  | 'farda'
  | 'dictionnaires'
  | 'editions'
  | 'genealogies'
  | 'fardes'
  | 'gratuites';

export interface Book {
  ref: string;
  collection: Collection;
  title: string;
  subtitle?: string;
  commune?: string;
  edition?: string | null;
  tome?: string | null;
  authors?: string;
  biographies?: number | null;
  period?: [number, number] | null;
  pages: number | null;
  pricePaper: number | null;
  priceDigital: number | null;
  /** Version numérique vendue uniquement aux membres */
  digitalMembersOnly?: boolean;
  /** Version numérique gratuite pour les membres (Farda, publications gratuites) */
  digitalFreeForMembers?: boolean;
  /** Impression et téléchargement autorisés dans la liseuse (Farda uniquement) */
  printable?: boolean;
  cover: string | null;
  images?: string[];
  number?: number;
  date?: string;
  summary?: string[];
  description?: string;
  luxeAvailable?: boolean;
}

export interface Rendezvous {
  id: string;
  kind: 'permanence' | 'manifestation';
  start: string; // ISO
  end: string; // ISO
  title: string;
  place: string;
  description?: string;
  image?: string | null;
}

export interface ContentPage {
  slug: string;
  title: string;
  menuTitle?: string;
  lead?: string;
  html: string;
  children?: ContentPage[];
  /** Page non encore reprise de l'ancien site (démo) */
  pending?: boolean;
  /** Lien vers une page applicative plutôt qu'un contenu */
  href?: string;
}

export interface Rubrique {
  slug: string;
  title: string;
  banners: string[];
  pages: ContentPage[];
}

export interface CartLine {
  ref: string;
  format: 'papier' | 'numerique';
  qty: number;
  luxe?: boolean;
}

export type OrderStatus = 'en_attente_paiement' | 'payee' | 'preparee' | 'envoyee' | 'annulee';

export interface Order {
  id: string;
  number: string;
  userId: string;
  date: string;
  lines: (CartLine & { title: string; unitPrice: number })[];
  shipping: number;
  total: number;
  status: OrderStatus;
  paymentMethod: 'carte' | 'helloasso' | 'cheque' | 'virement';
}

export interface DeathRecord {
  id: number;
  nom: string;
  prenoms: string;
  sexe: 'M' | 'F';
  naissanceDate: string; // AAAA-MM-JJ
  naissanceCommune: string;
  naissanceDept: string;
  decesDate: string;
  decesCommune: string;
  decesDept: string;
}
