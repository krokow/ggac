/**
 * Base des décès depuis 1970.
 * Production : import des fichiers INSEE, filtrés sur les communes de la zone d'action (≈185 000 lignes, Postgres).
 * Démonstration : jeu de données FICTIF généré de façon déterministe, mêmes critères de recherche.
 */
import type { DeathRecord } from './types';
import { COMMUNES_ZONE } from '@/content/catalogue';

const NOMS = [
  'BACHELET', 'BEAUVAIS', 'BERNARD', 'BAILLEUL', 'DUPONT', 'DUPOND', 'LEMAIRE', 'LEFEBVRE', 'DELATTRE', 'DUBOIS',
  'MORTIER', 'ROBERT', 'DEHAUT', 'HAVET', 'LEDIEU', 'DELBARRE', 'BRACQ', 'OBLIN', 'GRATPANCHE', 'BASSELET',
  'DORIGNY', 'PLOUQUET', 'CARLIER', 'DUMINY', 'LECLERCQ', 'HENNEBERT', 'LALLART', 'BONIFACE', 'LEGRAND', 'DOUCHET',
  'GERNEZ', 'LASSELIN', 'DUSSEAU', 'CLAISSE', 'RICHEZ', 'RENARD', 'LADRIÈRE', 'GABET', 'MACHU', 'BRACQUE',
  'WIART', 'POTEAU', 'TABARY', 'CANONNE', 'DESSAINT', 'FOULON', 'GUINET', 'HERBIN', 'MAIRESSE', 'LESNE',
];
const PRENOMS_M = ['Jean', 'Pierre', 'Louis', 'André', 'Marcel', 'René', 'Henri', 'Georges', 'Paul', 'Jules', 'Maurice', 'Roger', 'Fernand', 'Albert', 'Joseph', 'Gérard', 'Michel', 'Émile'];
const PRENOMS_F = ['Marie', 'Jeanne', 'Marguerite', 'Germaine', 'Louise', 'Madeleine', 'Suzanne', 'Yvonne', 'Marcelle', 'Lucienne', 'Simone', 'Paulette', 'Odette', 'Renée', 'Andrée', 'Hélène', 'Juliette', 'Berthe'];
const AILLEURS: [string, string][] = [['Lille', '59'], ['Douai', '59'], ['Valenciennes', '59'], ['Arras', '62'], ['Saint-Quentin', '02'], ['Paris', '75'], ['Amiens', '80'], ['Bruxelles (Belgique)', '99'], ['Charleroi (Belgique)', '99']];

/** Département approximatif des communes de la zone (59 par défaut, 62 pour l'Artois). */
const dept = (c: string) => (/(Artois|Baralle|Boursies|Buissy|Hendecourt|Inchy-en|Quéant|Marquion|Sains-lès|Sauchy|Pronville|Villers-lès-Cagnicourt|Hermies|Lebucquière|Vélu|Graincourt|Mœuvres|Doignies|Épinoy)/.test(c) ? '62' : '59');

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let cache: DeathRecord[] | null = null;

export function demoDeaths(count = 6000): DeathRecord[] {
  if (cache) return cache;
  const r = rng(1970);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const pad = (n: number) => String(n).padStart(2, '0');
  const out: DeathRecord[] = [];
  for (let i = 0; i < count; i++) {
    const sexe = r() < 0.5 ? 'M' : 'F';
    const birthY = 1880 + Math.floor(r() * 80);
    const deathY = Math.max(1970, birthY + 45 + Math.floor(r() * 50));
    if (deathY > 2025) continue;
    const zoneBirth = r() < 0.75;
    const zoneDeath = !zoneBirth || r() < 0.6;
    const nc = zoneBirth ? pick(COMMUNES_ZONE) : pick(AILLEURS)[0];
    const dc = zoneDeath ? pick(COMMUNES_ZONE) : pick(AILLEURS)[0];
    const deptOf = (c: string) => AILLEURS.find((a) => a[0] === c)?.[1] ?? dept(c);
    const p1 = sexe === 'M' ? pick(PRENOMS_M) : pick(PRENOMS_F);
    const p2 = r() < 0.6 ? ' ' + (sexe === 'M' ? pick(PRENOMS_M) : pick(PRENOMS_F)) : '';
    out.push({
      id: i + 1,
      nom: pick(NOMS),
      prenoms: p1 + p2,
      sexe,
      naissanceDate: `${birthY}-${pad(1 + Math.floor(r() * 12))}-${pad(1 + Math.floor(r() * 28))}`,
      naissanceCommune: nc,
      naissanceDept: deptOf(nc),
      decesDate: `${deathY}-${pad(1 + Math.floor(r() * 12))}-${pad(1 + Math.floor(r() * 28))}`,
      decesCommune: dc,
      decesDept: deptOf(dc),
    });
  }
  cache = out;
  return out;
}

export interface DeathQuery {
  nom: string;
  nomMode: 'commence' | 'contient';
  prenom?: string;
  prenomMode?: 'commence' | 'contient';
  sexe?: '' | 'M' | 'F';
  lieu?: string; // commune ou n° de département
  evenement?: '' | 'naissance' | 'deces';
  anneeDe?: number;
  anneeA?: number;
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().trim();

export const MAX_RESULTS = 50;

export function searchDeaths(q: DeathQuery, data = demoDeaths()) {
  const nom = norm(q.nom);
  const prenom = norm(q.prenom ?? '');
  const lieu = norm(q.lieu ?? '');
  const isDept = /^\d{2,3}$/.test(lieu);
  const match = (v: string, t: string, mode?: string) => (mode === 'contient' ? norm(v).includes(t) : norm(v).startsWith(t));
  const results = data.filter((d) => {
    if (!match(d.nom, nom, q.nomMode)) return false;
    if (prenom && !norm(d.prenoms).split(' ').some((p) => match(p, prenom, q.prenomMode)) && !match(d.prenoms, prenom, q.prenomMode)) return false;
    if (q.sexe && d.sexe !== q.sexe) return false;
    const ev = q.evenement;
    if (lieu) {
      const okN = isDept ? d.naissanceDept === lieu : norm(d.naissanceCommune).startsWith(lieu);
      const okD = isDept ? d.decesDept === lieu : norm(d.decesCommune).startsWith(lieu);
      if (ev === 'naissance' ? !okN : ev === 'deces' ? !okD : !(okN || okD)) return false;
    }
    if (q.anneeDe || q.anneeA) {
      const yN = Number(d.naissanceDate.slice(0, 4));
      const yD = Number(d.decesDate.slice(0, 4));
      const inR = (y: number) => (!q.anneeDe || y >= q.anneeDe) && (!q.anneeA || y <= q.anneeA);
      if (ev === 'naissance' ? !inR(yN) : ev === 'deces' ? !inR(yD) : !(inR(yN) || inR(yD))) return false;
    }
    return true;
  });
  results.sort((a, b) => a.nom.localeCompare(b.nom, 'fr') || a.prenoms.localeCompare(b.prenoms, 'fr') || a.naissanceDate.localeCompare(b.naissanceDate));
  return { total: results.length, rows: results.slice(0, MAX_RESULTS) };
}
