/** Préfixe les chemins de fichiers statiques (GitHub Pages sert le site sous /ggac). */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const asset = (p?: string | null) => (p ? (p.startsWith('/') ? BASE + p : p) : '');
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO === '1';

/** Réécrit les src="/…" et href="/…" d'un contenu HTML issu du CMS. */
export const withBase = (html: string) => html.replace(/(src|href)="\/(?!\/)/g, `$1="${BASE}/`);
