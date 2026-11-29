/** Données fictives pour l'administration de démonstration. */
import type { User } from '@/lib/types';
import { DEMO_USERS } from './demo';

const NOMS = ['Bachelet', 'Beauvais', 'Carlier', 'Dehaut', 'Delattre', 'Dorigny', 'Dubois', 'Foulon', 'Gernez', 'Havet', 'Ledieu', 'Lesne', 'Mairesse', 'Mortier', 'Plouquet', 'Poteau', 'Richez', 'Tabary', 'Canonne', 'Dessaint', 'Hennebert', 'Lallart', 'Boniface', 'Douchet', 'Claisse', 'Renard', 'Gabet', 'Machu', 'Oblin', 'Bracq'];
const PRENOMS = ['Anne', 'Bernard', 'Catherine', 'Daniel', 'Élise', 'François', 'Gisèle', 'Henri', 'Isabelle', 'Jacques', 'Lucie', 'Marc', 'Nicole', 'Olivier', 'Pascale', 'Robert', 'Sylvie', 'Thierry', 'Véronique', 'Yves'];
const VILLES: [string, string][] = [['59400', 'Cambrai'], ['59540', 'Caudry'], ['59161', 'Escaudœuvres'], ['59360', 'Le Cateau-Cambrésis'], ['62860', 'Marquion'], ['59000', 'Lille'], ['75015', 'Paris'], ['44120', 'Vertou'], ['59157', 'Beauvois-en-Cambrésis']];

export const ADMIN_USERS: User[] = [
  ...Object.values(DEMO_USERS),
  ...Array.from({ length: 36 }, (_, i): User => {
    const role = i % 11 === 0 ? 'benevole' : i % 7 === 3 ? 'inscrit' : 'membre';
    const v = VILLES[i % VILLES.length];
    return {
      id: `g-${i}`,
      role,
      memberNumber: role === 'inscrit' ? undefined : 1100 + i * 7,
      civility: i % 2 ? 'M.' : 'Mme',
      firstName: PRENOMS[(i * 3) % PRENOMS.length],
      lastName: NOMS[i % NOMS.length].toUpperCase(),
      email: `${PRENOMS[(i * 3) % PRENOMS.length].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')}.${NOMS[i % NOMS.length].toLowerCase()}@exemple.fr`,
      shippingAddress: { line1: `${1 + i} rue de la Gare`, postalCode: v[0], city: v[1], country: 'France' },
      affiliationYear: role === 'inscrit' ? undefined : 1995 + (i % 30),
      paidYear: role === 'inscrit' ? undefined : i % 5 === 1 ? 2025 : i % 13 === 2 ? 2023 : 2026,
      formule: i % 4 === 0 ? 'couple' : i % 9 === 0 ? 'bienfaiteur' : 'individuel',
      digitalPurchases: i % 3 === 0 ? ['DF45'] : [],
      disabled: i === 17,
    };
  }),
];

/** Statistiques de fréquentation simulées (30 derniers jours). */
export const VISITS_30 = Array.from({ length: 30 }, (_, i) => {
  const wd = (i + 3) % 7;
  const base = 70 + Math.round(30 * Math.sin(i / 4)) + (wd === 3 || wd === 6 ? 25 : 0);
  return { day: i, visitors: base, pages: Math.round(base * (3.1 + ((i * 7) % 10) / 10)) };
});

export const DURATIONS: [string, number][] = [
  ['0-30 s', 412], ['30-60 s', 188], ['1-2 min', 236], ['2-4 min', 301], ['4-6 min', 174], ['6-8 min', 98], ['8-10 min', 61], ['10-15 min', 72], ['15 min et +', 117],
];
export const SOURCES: [string, number][] = [['Entrée directe', 46], ['Moteurs de recherche', 39], ['Sites Internet', 15]];
export const ENGINES: [string, number][] = [['Google', 81], ['Bing', 9], ['Qwant', 5], ['DuckDuckGo', 3], ['Autres', 2]];
export const LANGS: [string, number][] = [['Français', 91], ['Anglais', 4], ['Néerlandais', 3], ['Autres', 2]];

export const BLOCKED_IPS = [
  { ip: '185.220.101.47', reason: 'Tentative d’injection SQL (URL)', at: '2026-11-29T03:12:00', until: 'minuit' },
  { ip: '92.184.105.12', reason: '3 erreurs d’identification (o.lefebvre…)', at: '2026-11-29T10:41:00', until: 'minuit' },
  { ip: '45.155.205.233', reason: 'Tentative d’injection (formulaire de recherche)', at: '2026-11-28T22:05:00', until: 'minuit' },
];

export const BACKUPS = ['2026-11-01', '2026-10-01', '2026-09-01', '2026-08-01', '2026-07-01', '2026-06-01'].map((d, i) => ({ date: d, size: `${(48.6 - i * 0.4).toFixed(1)} Mo` }));
