/**
 * Règles métier du cahier des charges, en fonctions pures (testables, partagées front/back).
 */
import type { Book, CartLine, Formule, Role, User } from './types';

// ------------------------------------------------------------------ rôles

export const ROLE_LABEL: Record<Role, string> = {
  visiteur: 'Visiteur',
  inscrit: 'Inscrit',
  membre: 'Membre',
  benevole: 'Bénévole',
  admin: 'Administrateur',
  superadmin: 'Super administrateur',
};

const RANK: Record<Role, number> = { visiteur: 0, inscrit: 1, membre: 2, benevole: 3, admin: 4, superadmin: 5 };
export const atLeast = (role: Role, min: Role) => RANK[role] >= RANK[min];
export const isAdherent = (u?: User | null) => !!u && atLeast(u.role, 'membre');
export const isStaff = (u?: User | null) => !!u && atLeast(u.role, 'admin') && !u.disabled;

// ------------------------------------------------------------------ cycle d'adhésion
/*
 * Adhésion = année civile.
 * - Du 1er décembre de l'année N au 31 janvier N+1 : message de renouvellement à chaque connexion
 *   tant que la cotisation N+1 n'est pas réglée (membres ET bénévoles).
 * - À partir du 1er février N+1 : un membre non renouvelé ne garde que son compte et ses commandes.
 *   Les bénévoles et administrateurs conservent leurs accès.
 */

/** Année de cotisation « attendue » à la date donnée (janvier compte encore pour l'année précédente). */
export function membershipYearFor(now: Date) {
  return now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
}

/** La cotisation couvre-t-elle l'année en cours (avec la tolérance de janvier) ? */
export function isMembershipCurrent(u: User, now: Date) {
  if (!u.paidYear) return false;
  return u.paidYear >= membershipYearFor(now);
}

/** Échéance de l'adhésion : 31 décembre de l'année payée. */
export function membershipEnd(u: User) {
  return u.paidYear ? new Date(u.paidYear, 11, 31) : null;
}

/** Faut-il afficher le message de renouvellement ? */
export function showRenewalNotice(u: User | null | undefined, now: Date) {
  if (!u || !isAdherent(u)) return false;
  const m = now.getMonth();
  const inWindow = m === 11 || m === 0; // décembre ou janvier
  if (!inWindow) return false;
  const nextYear = m === 11 ? now.getFullYear() + 1 : now.getFullYear();
  return (u.paidYear ?? 0) < nextYear;
}

/** Année pour laquelle on propose de renouveler. */
export function renewalYear(now: Date) {
  return now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
}

/** Accès aux ressources réservées (bibliothèque numérique, bases de données). */
export function hasMemberAccess(u: User | null | undefined, now: Date) {
  if (!u || u.disabled) return false;
  if (atLeast(u.role, 'benevole')) return true;
  if (u.role === 'membre') return isMembershipCurrent(u, now);
  return false;
}

/** Pourquoi l'accès est-il refusé ? (message utilisateur) */
export function accessDeniedReason(u: User | null | undefined, now: Date): string | null {
  if (!u) return 'Connectez-vous avec votre compte adhérent pour accéder à cette rubrique.';
  if (u.disabled) return 'Votre accès a été désactivé. Contactez l’association.';
  if (u.role === 'inscrit')
    return 'Cette rubrique est réservée aux adhérents du G.G.A.C. Adhérez pour y accéder.';
  if (u.role === 'membre' && !isMembershipCurrent(u, now))
    return `Votre adhésion ${u.paidYear ?? ''} est arrivée à échéance. Renouvelez-la pour retrouver l’accès à la bibliothèque numérique et aux bases de données.`;
  return null;
}

/** Lecture d'une publication numérique. */
export function canRead(u: User | null | undefined, book: Book, now: Date) {
  if (!hasMemberAccess(u, now) || !u) return false;
  if (atLeast(u.role, 'benevole')) return true;
  if (book.digitalFreeForMembers) return true;
  return u.digitalPurchases.includes(book.ref);
}

/** Le visiteur peut-il acheter la version numérique ? */
export function canBuyDigital(u: User | null | undefined, book: Book) {
  if (book.priceDigital == null) return false;
  if (book.digitalMembersOnly) return isAdherent(u);
  return true;
}

/** Prix numérique effectif (Farda gratuit pour les membres). */
export function digitalPrice(u: User | null | undefined, book: Book, now: Date) {
  if (book.digitalFreeForMembers && hasMemberAccess(u, now)) return 0;
  return book.priceDigital ?? 0;
}

// ------------------------------------------------------------------ cotisations & dons

export const COTISATIONS: Record<Formule, { label: string; amount: number; detail: string }> = {
  individuel: { label: 'Membre adhérent — personne seule', amount: 30, detail: 'Cotisation individuelle' },
  couple: { label: 'Membre adhérent — couple', amount: 35, detail: 'Deux personnes, une seule revue' },
  donateur: { label: 'Membre donateur', amount: 75, detail: 'Personne morale' },
  bienfaiteur: { label: 'Membre bienfaiteur', amount: 80, detail: 'Personne physique' },
};
export const SUPPLEMENT_POSTAL_ETRANGER = 21;

/** Tout montant versé au-delà de la cotisation est un don, ouvrant droit à un reçu fiscal. */
export function splitPayment(formule: Formule, paid: number, abroad = false) {
  const due = COTISATIONS[formule].amount + (abroad ? SUPPLEMENT_POSTAL_ETRANGER : 0);
  const don = Math.max(0, Math.round((paid - due) * 100) / 100);
  return { due, don, taxReduction: Math.round(don * 0.66 * 100) / 100 };
}

// ------------------------------------------------------------------ poids, épaisseur, frais d'envoi

/** poids (g) = nb pages × 2,5 + 47 */
export const bookWeight = (pages: number) => Math.round(pages * 2.5 + 47);
/** épaisseur (cm) = nb pages × 0,0049 + 0,3 */
export const bookThickness = (pages: number) => Math.round((pages * 0.0049 + 0.3) * 100) / 100;

export const LUXE_SUPPLEMENT = 12;
/** Une reliure rigide ajoute environ 250 g et 0,4 cm (valeur à confirmer avec l'imprimeur). */
const LUXE_WEIGHT = 250;
const LUXE_THICKNESS = 0.4;

export interface ShippingBracket {
  maxWeight: number; // grammes (Infinity pour la dernière tranche)
  price: number;
}

/** Grille par tranche de poids, gérée dans l'administration. Valeurs de démonstration. */
export const SHIPPING_GRID: { lettre: ShippingBracket[]; colis: ShippingBracket[]; lettreMaxThickness: number } = {
  lettreMaxThickness: 3,
  lettre: [
    { maxWeight: 100, price: 4.3 },
    { maxWeight: 250, price: 6.4 },
    { maxWeight: 500, price: 8.6 },
    { maxWeight: 1000, price: 10.2 },
    { maxWeight: 2000, price: 12.4 },
  ],
  colis: [
    { maxWeight: 1000, price: 9.0 },
    { maxWeight: 2000, price: 12.0 },
    { maxWeight: 5000, price: 18.0 },
    { maxWeight: 10000, price: 25.0 },
    { maxWeight: Infinity, price: 32.0 },
  ],
};

export interface ShippingQuote {
  weight: number;
  thickness: number;
  mode: 'aucun' | 'lettre' | 'colis';
  price: number;
}

export function shippingQuote(lines: CartLine[], books: Map<string, Book>, grid = SHIPPING_GRID): ShippingQuote {
  let weight = 0;
  let thickness = 0;
  for (const l of lines) {
    if (l.format !== 'papier') continue;
    const b = books.get(l.ref);
    if (!b?.pages) continue;
    weight += (bookWeight(b.pages) + (l.luxe ? LUXE_WEIGHT : 0)) * l.qty;
    thickness += (bookThickness(b.pages) + (l.luxe ? LUXE_THICKNESS : 0)) * l.qty;
  }
  thickness = Math.round(thickness * 100) / 100;
  if (weight === 0) return { weight, thickness, mode: 'aucun', price: 0 };
  const lettre = thickness <= grid.lettreMaxThickness ? grid.lettre.find((b) => weight <= b.maxWeight) : undefined;
  if (lettre) return { weight, thickness, mode: 'lettre', price: lettre.price };
  const colis = grid.colis.find((b) => weight <= b.maxWeight)!;
  return { weight, thickness, mode: 'colis', price: colis.price };
}

export function linePrice(l: CartLine, b: Book, u: User | null | undefined, now: Date) {
  const unit = l.format === 'papier' ? (b.pricePaper ?? 0) + (l.luxe ? LUXE_SUPPLEMENT : 0) : digitalPrice(u, b, now);
  return { unit, total: unit * l.qty };
}

// ------------------------------------------------------------------ format

export const eur = (n: number) =>
  n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0 });

export const frDate = (d: Date | string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Date(d).toLocaleDateString('fr-FR', opts);
