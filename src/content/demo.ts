/**
 * Comptes et données de démonstration (GitHub Pages). Aucune donnée réelle d'adhérent.
 */
import type { Order, Role, User } from '@/lib/types';

const addr = (line1: string, postalCode: string, city: string) => ({ line1, postalCode, city, country: 'France' });

export const DEMO_USERS: Record<Exclude<Role, 'visiteur'> | 'membre_echu', User> = {
  inscrit: {
    id: 'u-inscrit', role: 'inscrit', civility: 'Mme', firstName: 'Claire', lastName: 'Martin',
    email: 'claire.martin@exemple.fr', shippingAddress: addr('12 rue des Tilleuls', '75011', 'Paris'),
    digitalPurchases: [],
  },
  membre: {
    id: 'u-membre', role: 'membre', memberNumber: 1342, civility: 'M.', firstName: 'Jean', lastName: 'Dupont',
    email: 'jean.dupont@exemple.fr', phone: '06 12 34 56 78', shippingAddress: addr('4 place d’Armes', '59400', 'Cambrai'),
    affiliationYear: 2011, paidYear: 2026, formule: 'individuel', digitalPurchases: ['DF45', 'DF49', 'E013'],
  },
  membre_echu: {
    id: 'u-echu', role: 'membre', memberNumber: 987, civility: 'Mme', firstName: 'Odile', lastName: 'Lefebvre',
    email: 'odile.lefebvre@exemple.fr', shippingAddress: addr('18 rue de Cambrai', '59540', 'Caudry'),
    affiliationYear: 2004, paidYear: 2025, formule: 'couple', digitalPurchases: ['DF92'],
  },
  benevole: {
    id: 'u-benevole', role: 'benevole', memberNumber: 412, civility: 'M.', firstName: 'Michel', lastName: 'Lemaire',
    email: 'michel.lemaire@exemple.fr', shippingAddress: addr('7 rue Jean Jaurès', '59161', 'Escaudœuvres'),
    affiliationYear: 1998, paidYear: 2026, formule: 'individuel', digitalPurchases: [],
  },
  admin: {
    id: 'u-admin', role: 'admin', memberNumber: 205, civility: 'Mme', firstName: 'Sophie', lastName: 'Bachelet',
    email: 'sophie.bachelet@exemple.fr', shippingAddress: addr('2 rue de Bouchain', '59161', 'Escaudœuvres'),
    affiliationYear: 1995, paidYear: 2026, formule: 'couple', digitalPurchases: [], adminScopes: ['utilisateurs', 'boutique'],
  },
  superadmin: {
    id: 'u-super', role: 'superadmin', memberNumber: 3, civility: 'M.', firstName: 'Président', lastName: 'G.G.A.C.',
    email: 'admin@exemple.fr', shippingAddress: addr('B.P. 11', '59161', 'Escaudœuvres'),
    affiliationYear: 1990, paidYear: 2026, formule: 'bienfaiteur', digitalPurchases: [],
    adminScopes: ['utilisateurs', 'contenus', 'boutique', 'agenda', 'bases', 'statistiques'],
  },
};

/** Compte bénévole partagé, connecté automatiquement depuis l'IP fixe du local. */
export const LOCAL_ACCOUNT: User = {
  id: 'u-local', role: 'benevole', memberNumber: 1, civility: 'M.', firstName: '', lastName: 'G.G.A.C.',
  email: 'local@ggac.fr', shippingAddress: addr('292 rue Jean Jaurès', '59161', 'Escaudœuvres'),
  affiliationYear: 1969, paidYear: 2026, digitalPurchases: [],
};

export const DEMO_PROFILES: { key: keyof typeof DEMO_USERS | 'visiteur' | 'local'; label: string; hint: string }[] = [
  { key: 'visiteur', label: 'Visiteur', hint: 'Non connecté' },
  { key: 'inscrit', label: 'Inscrit', hint: 'Compte client, non adhérent' },
  { key: 'membre', label: 'Membre à jour', hint: 'Cotisation 2026 réglée' },
  { key: 'membre_echu', label: 'Membre non renouvelé', hint: 'Dernière cotisation : 2025' },
  { key: 'benevole', label: 'Bénévole', hint: 'Accès à toute la bibliothèque' },
  { key: 'local', label: 'Poste du local', hint: 'Connexion auto. par IP' },
  { key: 'admin', label: 'Administrateur', hint: 'Gère utilisateurs et boutique' },
  { key: 'superadmin', label: 'Super admin', hint: 'Tous les droits' },
];

export const DEMO_ORDERS: Order[] = [
  {
    id: 'o1', number: 'C-2026-0142', userId: 'u-membre', date: '2026-10-14', status: 'envoyee', paymentMethod: 'helloasso',
    lines: [
      { ref: 'DF45', format: 'papier', qty: 1, title: 'Dictionnaire des familles d’Anneux', unitPrice: 30 },
      { ref: 'FA101', format: 'papier', qty: 1, title: 'Farda n° 101', unitPrice: 4 },
    ],
    shipping: 9, total: 43,
  },
  {
    id: 'o2', number: 'C-2026-0157', userId: 'u-membre', date: '2026-11-21', status: 'preparee', paymentMethod: 'cheque',
    lines: [{ ref: 'DF49', format: 'numerique', qty: 1, title: 'Dictionnaire des familles de Cantaing-sur-Escaut', unitPrice: 10 }],
    shipping: 0, total: 10,
  },
  {
    id: 'o3', number: 'C-2026-0161', userId: 'u-inscrit', date: '2026-11-26', status: 'payee', paymentMethod: 'carte',
    lines: [
      { ref: 'DF92', format: 'papier', qty: 1, title: 'Dictionnaire des familles de Baralle', unitPrice: 35, luxe: true },
    ],
    shipping: 12, total: 59,
  },
  {
    id: 'o4', number: 'C-2026-0163', userId: 'u-echu', date: '2026-11-28', status: 'en_attente_paiement', paymentMethod: 'virement',
    lines: [{ ref: 'FA100', format: 'papier', qty: 2, title: 'Farda n° 100', unitPrice: 4 }],
    shipping: 6.4, total: 14.4,
  },
];
