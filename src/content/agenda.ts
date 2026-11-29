import type { Rendezvous } from '@/lib/types';
import { SITE } from './site';
import manifestationsRaw from './generated/manifestations.json';

/** Jours fériés fixes + mobiles 2026-2028 (le local est fermé). */
const FERIES = new Set([
  '2026-12-25', '2027-01-01', '2027-03-29', '2027-05-01', '2027-05-06', '2027-05-08', '2027-05-17',
  '2027-07-14', '2027-08-15', '2027-11-01', '2027-11-11', '2027-12-25', '2028-01-01', '2028-04-17',
  '2028-05-01', '2028-05-08', '2028-05-25', '2028-06-05',
]);

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Permanences : tous les mercredis + 4e samedi du mois, 14 h-17 h, sauf juillet/août et fériés. */
function generatePermanences(from: Date, months: number): Rendezvous[] {
  const out: Rendezvous[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), 1);
  const end = new Date(from.getFullYear(), from.getMonth() + months, 1);
  while (d < end) {
    const m = d.getMonth();
    const isWed = d.getDay() === 3;
    const isFourthSat = d.getDay() === 6 && d.getDate() > 21 && d.getDate() <= 28;
    if ((isWed || isFourthSat) && m !== 6 && m !== 7 && !FERIES.has(iso(d))) {
      out.push({
        id: `perm-${iso(d)}`,
        kind: 'permanence',
        start: `${iso(d)}T14:00:00`,
        end: `${iso(d)}T17:00:00`,
        title: 'Permanence au local',
        place: `${SITE.local.label}, ${SITE.local.street}, ${SITE.local.city}`,
      });
    }
    d.setDate(d.getDate() + 1);
  }
  return out;
}

const MANIF_DATES: [string, string, string][] = [
  ['2026-11-28T10:00:00', '2026-11-29T18:00:00', 'Salle des fêtes de Fontaine-Notre-Dame (59)'],
  ['2027-02-06T10:00:00', '2027-02-07T18:00:00', 'Parc des sports Didier Mounier, Chevry-Cossigny (77)'],
  ['2027-03-13T14:00:00', '2027-03-14T18:00:00', 'Salle des fêtes d’Esnes (59)'],
  ['2027-03-20T14:00:00', '2027-03-21T18:00:00', 'Salle des fêtes d’Ors (59)'],
  ['2027-04-03T10:00:00', '2027-04-04T18:00:00', 'Salle Sèvre-et-Maine, Vertou (44)'],
];

const MANIFESTATIONS: Rendezvous[] = manifestationsRaw.map((m, i) => ({
  id: `manif-${i}`,
  kind: 'manifestation',
  start: MANIF_DATES[i]?.[0] ?? '2027-01-01T10:00:00',
  end: MANIF_DATES[i]?.[1] ?? '2027-01-01T18:00:00',
  title: m.title.charAt(0).toUpperCase() + m.title.slice(1),
  place: MANIF_DATES[i]?.[2] ?? m.when,
  description: m.description,
  image: m.image,
}));

export const AGENDA: Rendezvous[] = [...generatePermanences(new Date(2026, 10, 1), 14), ...MANIFESTATIONS].sort(
  (a, b) => a.start.localeCompare(b.start),
);

export function upcoming(now: Date, n = 5, kind?: Rendezvous['kind']) {
  return AGENDA.filter((r) => new Date(r.end) >= now && (!kind || r.kind === kind)).slice(0, n);
}

export function formatRange(r: Rendezvous, withTime = true) {
  const s = new Date(r.start);
  const e = new Date(r.end);
  const day = (d: Date) => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const time = (d: Date) => `${d.getHours()} h${d.getMinutes() ? String(d.getMinutes()).padStart(2, '0') : ''}`;
  const sameDay = iso(s) === iso(e);
  if (sameDay) return `${day(s)}${withTime ? `, ${time(s)} – ${time(e)}` : ''}`;
  return `Du ${s.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' })} au ${day(e)}`;
}
