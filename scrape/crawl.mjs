#!/usr/bin/env node
/**
 * Extraction complète du site actuel du G.G.A.C. avant refonte.
 *
 * Pour chaque page du site (même domaine), le script enregistre :
 *   - le HTML rendu, le texte brut et une version Markdown du contenu
 *   - une capture pleine page desktop (1440 px) et mobile (390 px)
 *   - les métadonnées : titre, description, titres h1-h6, liens, images, iframes (Calaméo…), formulaires, tableaux
 *   - les styles calculés des éléments clés (polices, tailles, couleurs)
 * Et globalement :
 *   - toutes les images, feuilles de style, polices et scripts chargés (assets/)
 *   - les documents liés (PDF, DOC, XLS…) (documents/)
 *   - la structure du menu, le plan du site, la palette de couleurs, les polices utilisées
 *   - un récapitulatif lisible : SUMMARY.md
 *
 * Option : avec GGAC_EMAIL et GGAC_PASSWORD, un 2e passage est fait connecté (espace membre),
 * enregistré dans output/membre/. Le script ne soumet AUCUN formulaire à part celui de connexion
 * et ignore les liens de déconnexion, mot de passe, suppression, panier, etc.
 *
 * Usage :  npm install && npx playwright install chromium && npm run crawl
 */
import { chromium } from 'playwright';
import TurndownService from 'turndown';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

// ---------------------------------------------------------------- configuration
const START_URL = process.env.START_URL || 'https://www.ggac.fr/';
const OUT_ROOT = path.resolve(process.env.OUT_DIR || 'output');
const MAX_PAGES = Number(process.env.MAX_PAGES || 1000);
const MAX_VARIANTS_PER_PATH = Number(process.env.MAX_VARIANTS_PER_PATH || 60); // limite les ?id= infinis (agenda…)
const DELAY_MS = Number(process.env.DELAY_MS || 300);
const MAX_DOC_BYTES = Number(process.env.MAX_DOC_MB || 60) * 1024 * 1024;
const SCREENSHOTS = process.env.SCREENSHOTS !== '0';
const EMAIL = process.env.GGAC_EMAIL || '';
const PASSWORD = process.env.GGAC_PASSWORD || '';

// Liens jamais suivis (actions, déconnexion, réinitialisation de mot de passe…)
const SKIP_RE = new RegExp(
  process.env.SKIP_RE ||
    '(logout|log-out|deconnex|déconnex|disconnect|signout|' +
      'oubli|forgot|reset|motdepasse|mot-de-passe|mot_de_passe|password|mdp|' +
      'supprim|delete|remove|effacer|' +
      'panier|cart|basket|ajouter|add-to|addtocart|' +
      'mailto:|tel:|javascript:)',
  'i',
);

const DOC_EXT = /\.(pdf|docx?|xlsx?|pptx?|odt|ods|odp|rtf|txt|csv|zip|rar|7z|ged|gedcom)(\?|$)/i;
const MEDIA_EXT = /\.(jpe?g|png|gif|webp|svg|bmp|ico|tiff?|mp4|webm|mp3|wav|avi|mov|woff2?|ttf|otf|eot|css|js)(\?|$)/i;

// ---------------------------------------------------------------- utilitaires
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (s, n = 8) => crypto.createHash('sha1').update(s).digest('hex').slice(0, n);

const startHost = new URL(START_URL).hostname.replace(/^www\./, '');
const isInternal = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '') === startHost;
  } catch {
    return false;
  }
};

function normalize(raw, base) {
  try {
    const u = new URL(raw, base);
    if (!/^https?:$/.test(u.protocol)) return null;
    u.hash = '';
    u.hostname = u.hostname.toLowerCase();
    // retire les paramètres de session courants
    for (const k of [...u.searchParams.keys()]) {
      if (/^(phpsessid|sid|sessionid|jsessionid|utm_.*|fbclid|gclid)$/i.test(k)) u.searchParams.delete(k);
    }
    return u.toString();
  } catch {
    return null;
  }
}

function slugFor(u, used) {
  const url = new URL(u);
  let s = (url.pathname + (url.search ? '_' + url.search.slice(1) : ''))
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 100);
  if (!s) s = 'accueil';
  if (used.has(s)) s = `${s}-${sha(u, 6)}`;
  used.add(s);
  return s;
}

async function write(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, data);
}
const writeJSON = (file, obj) => write(file, JSON.stringify(obj, null, 2));

function assetPathFor(u, contentType = '') {
  const url = new URL(u);
  let kind = 'autres';
  if (/image\//.test(contentType) || /\.(jpe?g|png|gif|webp|svg|bmp|ico|tiff?)(\?|$)/i.test(u)) kind = 'images';
  else if (/font|woff|ttf|otf|eot/.test(contentType) || /\.(woff2?|ttf|otf|eot)(\?|$)/i.test(u)) kind = 'polices';
  else if (/css/.test(contentType) || /\.css(\?|$)/i.test(u)) kind = 'css';
  else if (/javascript/.test(contentType) || /\.js(\?|$)/i.test(u)) kind = 'js';
  let p = decodeURIComponent(url.pathname).replace(/[<>:"|?*\\]/g, '_');
  if (p.endsWith('/')) p += 'index';
  if (url.search) {
    const ext = path.extname(p);
    p = p.slice(0, p.length - ext.length) + '__' + sha(url.search, 6) + ext;
  }
  return path.join('assets', kind, url.hostname, p);
}

// ---------------------------------------------------------------- extraction dans la page
/* Exécuté dans le navigateur : renvoie toutes les infos structurées de la page. */
function extractInPage() {
  const abs = (u) => {
    try {
      return new URL(u, location.href).toString();
    } catch {
      return u;
    }
  };
  const txt = (el) => (el?.innerText || el?.textContent || '').replace(/\s+/g, ' ').trim();

  const meta = {};
  document.querySelectorAll('meta[name], meta[property]').forEach((m) => {
    meta[m.getAttribute('name') || m.getAttribute('property')] = m.getAttribute('content');
  });

  const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => ({
    level: Number(h.tagName[1]),
    text: txt(h),
  }));

  const links = [...document.querySelectorAll('a[href]')].map((a) => ({
    href: abs(a.getAttribute('href')),
    rawHref: a.getAttribute('href'),
    text: txt(a) || a.querySelector('img')?.alt || '',
    target: a.target || undefined,
  }));

  const images = [...document.querySelectorAll('img')].map((img) => ({
    src: abs(img.currentSrc || img.getAttribute('src') || ''),
    srcset: img.getAttribute('srcset') || undefined,
    alt: img.alt,
    title: img.title || undefined,
    width: img.naturalWidth,
    height: img.naturalHeight,
    displayed: `${img.clientWidth}x${img.clientHeight}`,
    inLink: img.closest('a') ? abs(img.closest('a').getAttribute('href') || '') : undefined,
  }));

  // images de fond (CSS inline ou calculé)
  const bgImages = new Set();
  document.querySelectorAll('*').forEach((el) => {
    const bg = getComputedStyle(el).backgroundImage;
    if (bg && bg !== 'none') for (const m of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)) bgImages.add(abs(m[1]));
  });

  const iframes = [...document.querySelectorAll('iframe, embed, object')].map((f) => ({
    tag: f.tagName.toLowerCase(),
    src: abs(f.getAttribute('src') || f.getAttribute('data') || ''),
    width: f.getAttribute('width'),
    height: f.getAttribute('height'),
  }));

  const forms = [...document.querySelectorAll('form')].map((f) => ({
    action: abs(f.getAttribute('action') || location.href),
    method: (f.getAttribute('method') || 'get').toLowerCase(),
    id: f.id || undefined,
    fields: [...f.querySelectorAll('input, select, textarea, button')].map((i) => {
      const label =
        (i.id && document.querySelector(`label[for="${CSS.escape(i.id)}"]`)?.innerText) ||
        i.closest('label')?.innerText ||
        i.closest('tr')?.innerText ||
        '';
      return {
        tag: i.tagName.toLowerCase(),
        type: i.getAttribute('type') || undefined,
        name: i.getAttribute('name') || undefined,
        id: i.id || undefined,
        placeholder: i.getAttribute('placeholder') || undefined,
        required: i.required || undefined,
        value: i.type === 'password' || i.type === 'hidden' ? undefined : i.value || undefined,
        label: label.replace(/\s+/g, ' ').trim().slice(0, 150) || undefined,
        options:
          i.tagName === 'SELECT' ? [...i.options].map((o) => ({ value: o.value, text: o.text.trim() })) : undefined,
      };
    }),
  }));

  const tables = [...document.querySelectorAll('table')]
    .filter((t) => t.innerText.trim().length > 0)
    .map((t) => [...t.rows].map((r) => [...r.cells].map((c) => txt(c))))
    .filter((rows) => rows.some((r) => r.length > 1));

  // Arbres de navigation : listes <ul>/<ol> de premier niveau contenant au moins 3 liens
  const serializeList = (ul) =>
    [...ul.children]
      .filter((li) => li.tagName === 'LI')
      .map((li) => {
        const a = li.querySelector(':scope > a, :scope > * > a');
        const sub = li.querySelector(':scope ul, :scope ol');
        const own = a ? txt(a) : txt(li.cloneNode(false)) || (li.firstChild?.textContent || '').trim();
        return {
          text: own,
          href: a ? abs(a.getAttribute('href')) : undefined,
          children: sub ? serializeList(sub) : undefined,
        };
      });
  const navs = [...document.querySelectorAll('nav, ul, ol')]
    .filter((el) => !el.parentElement?.closest('ul, ol, nav'))
    .map((el) => {
      const list = el.tagName === 'NAV' ? el.querySelector('ul, ol') : el;
      const linkCount = el.querySelectorAll('a').length;
      return list && linkCount >= 3
        ? {
            selector:
              el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''),
            linkCount,
            tree: serializeList(list),
          }
        : null;
    })
    .filter(Boolean);

  // Styles calculés des éléments clés
  const pick = (el) => {
    if (!el) return null;
    const s = getComputedStyle(el);
    return {
      fontFamily: s.fontFamily,
      fontSize: s.fontSize,
      fontWeight: s.fontWeight,
      fontStyle: s.fontStyle,
      lineHeight: s.lineHeight,
      letterSpacing: s.letterSpacing,
      textTransform: s.textTransform,
      color: s.color,
      backgroundColor: s.backgroundColor,
      backgroundImage: s.backgroundImage !== 'none' ? s.backgroundImage : undefined,
      border: s.border,
      borderRadius: s.borderRadius,
      padding: s.padding,
      margin: s.margin,
      width: s.width,
      textAlign: s.textAlign,
    };
  };
  const styleTargets = {
    body: 'body', header: 'header, #header, .header, #entete, #bandeau', nav: 'nav, #menu, .menu',
    navLink: 'nav a, #menu a, .menu a', main: 'main, #content, #contenu, .content, #main',
    h1: 'h1', h2: 'h2', h3: 'h3', h4: 'h4', p: 'p', link: 'p a, a', strong: 'strong, b',
    table: 'table', th: 'th', td: 'td', button: 'button, input[type=submit], .button, .bouton',
    input: 'input[type=text], input[type=email], input:not([type])', footer: 'footer, #footer, #pied, .footer',
  };
  const styles = {};
  for (const [k, sel] of Object.entries(styleTargets)) styles[k] = pick(document.querySelector(sel));

  // Palette : comptage des couleurs calculées
  const colors = {};
  const bump = (c, w) => {
    if (!c || c === 'rgba(0, 0, 0, 0)' || c === 'transparent') return;
    colors[c] = (colors[c] || 0) + w;
  };
  document.querySelectorAll('body *').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const s = getComputedStyle(el);
    const area = Math.min(r.width * r.height, 500000) / 1000;
    bump(s.backgroundColor, area);
    if (el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) bump(s.color, 5);
    if (s.borderTopWidth !== '0px' && s.borderTopStyle !== 'none') bump(s.borderTopColor, 1);
  });
  bump(getComputedStyle(document.body).backgroundColor, 1000);

  // Polices déclarées et utilisées
  const fontFaces = [];
  for (const sheet of document.styleSheets) {
    try {
      for (const rule of sheet.cssRules) {
        if (rule.constructor.name === 'CSSFontFaceRule' || rule.type === 5) {
          fontFaces.push({ family: rule.style.getPropertyValue('font-family'), src: rule.style.getPropertyValue('src'), weight: rule.style.getPropertyValue('font-weight') });
        }
      }
    } catch { /* feuille externe CORS */ }
  }
  const usedFamilies = {};
  document.querySelectorAll('body *').forEach((el) => {
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      const f = getComputedStyle(el).fontFamily;
      usedFamilies[f] = (usedFamilies[f] || 0) + 1;
    }
  });

  const stylesheets = [...document.querySelectorAll('link[rel~=stylesheet]')].map((l) => abs(l.href));
  const scripts = [...document.querySelectorAll('script[src]')].map((s) => abs(s.src));
  const inlineCss = [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n\n/* ---- */\n\n');

  return {
    url: location.href,
    title: document.title,
    lang: document.documentElement.lang || undefined,
    charset: document.characterSet,
    doctype: document.doctype ? `<!DOCTYPE ${document.doctype.name}${document.doctype.publicId ? ' PUBLIC "' + document.doctype.publicId + '"' : ''}>` : null,
    meta,
    headings,
    links,
    images,
    bgImages: [...bgImages],
    iframes,
    forms,
    tables,
    navs,
    styles,
    colors,
    fontFaces,
    usedFamilies,
    stylesheets,
    scripts,
    inlineCss,
    generator: meta.generator,
    text: document.body?.innerText || '',
    pageHeight: document.documentElement.scrollHeight,
  };
}

async function autoScroll(page) {
  await page
    .evaluate(async () => {
      await new Promise((resolve) => {
        let y = 0;
        const step = () => {
          window.scrollBy(0, 600);
          y += 600;
          if (y < document.documentElement.scrollHeight && y < 30000) setTimeout(step, 80);
          else {
            window.scrollTo(0, 0);
            resolve();
          }
        };
        step();
      });
    })
    .catch(() => {});
}

// ---------------------------------------------------------------- crawl
async function crawl({ context, outDir, label, startUrls, skipKnown = new Set() }) {
  const turndown = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' });
  turndown.remove(['script', 'style', 'noscript']);

  const queue = [...startUrls];
  const seen = new Set(queue);
  const variants = new Map();
  const usedSlugs = new Set();
  const pages = [];
  const documents = new Map(); // url -> {file, size, referrers}
  const errors = [];
  const external = new Map();

  const page = await context.newPage();
  page.setDefaultTimeout(45000);

  while (queue.length && pages.length < MAX_PAGES) {
    const url = queue.shift();
    const t0 = Date.now();
    let resp;
    try {
      resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    } catch (e) {
      try {
        resp = await page.goto(url, { waitUntil: 'load', timeout: 45000 });
      } catch (e2) {
        errors.push({ url, error: String(e2.message || e2).split('\n')[0] });
        console.log(`  ✗ ${url} — ${errors.at(-1).error}`);
        continue;
      }
    }
    const status = resp?.status();
    const ctype = resp?.headers()['content-type'] || '';
    const finalUrl = normalize(page.url()) || url;

    // Une URL qui renvoie un document (PDF…) : on le télécharge au lieu de l'analyser
    if (!/html/i.test(ctype) && ctype) {
      documents.set(url, { contentType: ctype, referrers: [] });
      continue;
    }
    if (finalUrl !== url && seen.has(finalUrl) && pages.some((p) => p.url === finalUrl)) {
      pages.find((p) => p.url === finalUrl).aliases.push(url);
      continue;
    }
    seen.add(finalUrl);

    await autoScroll(page);
    await page.waitForTimeout(300);

    let data;
    try {
      data = await page.evaluate(extractInPage);
    } catch (e) {
      errors.push({ url, error: 'extract: ' + e.message });
      continue;
    }
    if (skipKnown.size && skipKnown.has(finalUrl) && label !== 'public') {
      // en mode membre, on garde quand même la page : elle peut différer une fois connecté
    }

    const slug = slugFor(finalUrl, usedSlugs);
    const dir = path.join(outDir, 'pages', slug);
    const html = await page.content();
    const bodyHtml = await page.evaluate(() => document.body?.innerHTML || '');
    let markdown = '';
    try {
      markdown = turndown.turndown(bodyHtml);
    } catch {
      markdown = data.text;
    }

    const { text, inlineCss, colors, usedFamilies, fontFaces, styles, ...metaRest } = data;
    await write(path.join(dir, 'page.html'), html);
    await write(path.join(dir, 'texte.txt'), text);
    await write(path.join(dir, 'contenu.md'), `# ${data.title}\n\nSource : ${finalUrl}\n\n---\n\n${markdown}\n`);
    await writeJSON(path.join(dir, 'meta.json'), { ...metaRest, status, slug, requestedUrl: url });
    await writeJSON(path.join(dir, 'styles.json'), { styles, usedFamilies, fontFaces, colors });
    if (inlineCss.trim()) await write(path.join(dir, 'inline.css'), inlineCss);

    if (SCREENSHOTS) {
      try {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.screenshot({ path: path.join(dir, 'capture-desktop.png'), fullPage: true });
        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForTimeout(250);
        await page.screenshot({ path: path.join(dir, 'capture-mobile.png'), fullPage: true });
      } catch (e) {
        errors.push({ url, error: 'screenshot: ' + e.message.split('\n')[0] });
      } finally {
        await page.setViewportSize({ width: 1440, height: 900 });
      }
    }

    pages.push({
      url: finalUrl,
      aliases: finalUrl !== url ? [url] : [],
      slug,
      status,
      title: data.title,
      h1: data.headings.find((h) => h.level === 1)?.text,
      words: text.split(/\s+/).filter(Boolean).length,
      images: data.images.length,
      forms: data.forms.length,
      iframes: data.iframes.map((f) => f.src),
      generator: data.generator,
      ms: Date.now() - t0,
      _colors: colors,
      _families: usedFamilies,
      _fontFaces: fontFaces,
      _navs: data.navs,
      _links: data.links,
      _imgs: [...data.images.map((i) => i.src), ...data.bgImages],
    });
    console.log(`  ✓ [${label}] ${pages.length}/${seen.size} ${finalUrl}  (${data.title})`);

    // file d'attente
    for (const l of data.links) {
      const n = normalize(l.rawHref || l.href, finalUrl);
      if (!n || SKIP_RE.test(l.rawHref || '') || SKIP_RE.test(n)) continue;
      if (!isInternal(n)) {
        const e = external.get(n) || { url: n, text: l.text, from: new Set() };
        e.from.add(finalUrl);
        external.set(n, e);
        continue;
      }
      if (DOC_EXT.test(n)) {
        const d = documents.get(n) || { referrers: [], linkText: l.text };
        d.referrers.push(finalUrl);
        documents.set(n, d);
        continue;
      }
      if (MEDIA_EXT.test(n)) continue;
      if (seen.has(n)) continue;
      const u = new URL(n);
      const k = u.origin + u.pathname;
      const v = (variants.get(k) || 0) + 1;
      variants.set(k, v);
      if (v > MAX_VARIANTS_PER_PATH) continue;
      seen.add(n);
      queue.push(n);
    }
    await sleep(DELAY_MS);
  }
  await page.close();

  // téléchargement des documents
  console.log(`  ↓ ${documents.size} documents liés…`);
  for (const [u, d] of documents) {
    try {
      const r = await context.request.get(u, { timeout: 120000 });
      if (!r.ok()) {
        d.error = `HTTP ${r.status()}`;
        continue;
      }
      const buf = await r.body();
      d.size = buf.length;
      d.contentType = r.headers()['content-type'];
      if (buf.length > MAX_DOC_BYTES) {
        d.error = 'trop volumineux, non téléchargé';
        continue;
      }
      const name = decodeURIComponent(new URL(u).pathname.split('/').pop() || 'document') || 'document';
      const file = path.join('documents', `${sha(u, 6)}-${name.replace(/[^\w.\-]+/g, '_')}`);
      await write(path.join(outDir, file), buf);
      d.file = file;
      await sleep(DELAY_MS);
    } catch (e) {
      d.error = e.message.split('\n')[0];
    }
  }

  return { pages, documents, errors, external, queueLeft: queue.length };
}

// ---------------------------------------------------------------- capture des ressources (images, css, polices)
function attachAssetRecorder(context, outDir, assets) {
  context.on('response', async (resp) => {
    try {
      const u = resp.url();
      if (!/^https?:/.test(u) || assets.has(u)) return;
      const status = resp.status();
      if (status < 200 || status >= 300) return;
      const ct = resp.headers()['content-type'] || '';
      const type = resp.request().resourceType();
      if (!['image', 'stylesheet', 'font', 'script', 'media'].includes(type) && !/image|font|css/.test(ct)) return;
      assets.set(u, { pending: true });
      const buf = await resp.body();
      const rel = assetPathFor(u, ct);
      await write(path.join(outDir, rel), buf);
      assets.set(u, { file: rel, contentType: ct, size: buf.length, type });
    } catch {
      /* réponse non lisible (redirect, stream) */
    }
  });
}

async function fetchMissingImages(context, outDir, assets, urls) {
  for (const u of urls) {
    if (!u || !/^https?:/.test(u) || assets.has(u)) continue;
    try {
      const r = await context.request.get(u, { timeout: 60000 });
      if (!r.ok()) continue;
      const buf = await r.body();
      const ct = r.headers()['content-type'] || '';
      const rel = assetPathFor(u, ct);
      await write(path.join(outDir, rel), buf);
      assets.set(u, { file: rel, contentType: ct, size: buf.length, type: 'image (direct)' });
    } catch { /* ignore */ }
  }
}

// ---------------------------------------------------------------- rapport
function toHex(rgb) {
  const m = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!m) return rgb;
  const hex = '#' + [m[1], m[2], m[3]].map((x) => Number(x).toString(16).padStart(2, '0')).join('');
  return m[4] !== undefined && Number(m[4]) < 1 ? `${hex} (alpha ${m[4]})` : hex;
}

async function writeReports(outDir, label, result, assets) {
  const { pages, documents, errors, external, queueLeft } = result;

  // palette & polices agrégées
  const colors = {};
  const families = {};
  const faces = new Map();
  for (const p of pages) {
    for (const [c, n] of Object.entries(p._colors)) colors[c] = (colors[c] || 0) + n;
    for (const [f, n] of Object.entries(p._families)) families[f] = (families[f] || 0) + n;
    for (const f of p._fontFaces) faces.set(f.family + f.src, f);
  }
  const palette = Object.entries(colors)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 40)
    .map(([c, w]) => ({ color: c, hex: toHex(c), weight: Math.round(w) }));
  const fonts = Object.entries(families).sort((a, b) => b[1] - a[1]).map(([family, count]) => ({ family, count }));

  // navigation : on prend les arbres de la page d'accueil + ceux présents sur la majorité des pages
  const navCount = new Map();
  for (const p of pages) for (const n of p._navs) {
    const key = JSON.stringify(n.tree);
    const e = navCount.get(key) || { ...n, pages: 0 };
    e.pages++;
    navCount.set(key, e);
  }
  const navigation = [...navCount.values()].sort((a, b) => b.pages - a.pages).slice(0, 10);

  // graphe des liens internes
  const linkGraph = pages.map((p) => ({
    url: p.url,
    linksTo: [...new Set(p._links.map((l) => normalize(l.rawHref || l.href, p.url)).filter((u) => u && isInternal(u)))],
  }));

  const cleanPages = pages.map(({ _colors, _families, _fontFaces, _navs, _links, _imgs, ...rest }) => rest);
  const docs = [...documents].map(([url, d]) => ({ url, ...d, referrers: [...new Set(d.referrers || [])] }));
  const ext = [...external.values()].map((e) => ({ url: e.url, text: e.text, from: [...e.from] }));
  const assetList = [...assets].filter(([, a]) => a.file).map(([url, a]) => ({ url, ...a }));

  await writeJSON(path.join(outDir, 'pages.json'), cleanPages);
  await writeJSON(path.join(outDir, 'navigation.json'), navigation);
  await writeJSON(path.join(outDir, 'liens-internes.json'), linkGraph);
  await writeJSON(path.join(outDir, 'liens-externes.json'), ext);
  await writeJSON(path.join(outDir, 'documents.json'), docs);
  await writeJSON(path.join(outDir, 'assets.json'), assetList);
  await writeJSON(path.join(outDir, 'palette.json'), palette);
  await writeJSON(path.join(outDir, 'polices.json'), { utilisees: fonts, fontFaces: [...faces.values()] });
  await writeJSON(path.join(outDir, 'erreurs.json'), errors);

  const navMd = (tree, depth = 0) =>
    tree.map((n) => `${'  '.repeat(depth)}- ${n.text || '(sans texte)'}${n.href ? ` — ${n.href}` : ''}\n${n.children ? navMd(n.children, depth + 1) : ''}`).join('');

  const bytes = assetList.reduce((s, a) => s + (a.size || 0), 0);
  const md = `# Extraction du site ${START_URL} — ${label}

Date : ${new Date().toISOString()}

- Pages analysées : **${pages.length}**${queueLeft ? ` (limite atteinte, ${queueLeft} URL non visitées)` : ''}
- Ressources capturées : **${assetList.length}** (${(bytes / 1048576).toFixed(1)} Mo) — images, CSS, polices, scripts
- Documents liés : **${docs.length}** (${docs.filter((d) => d.file).length} téléchargés)
- Liens externes : **${ext.length}**
- Erreurs : **${errors.length}**
- Générateur / CMS détecté : ${[...new Set(pages.map((p) => p.generator).filter(Boolean))].join(', ') || 'aucun'}

## Navigation principale

${navigation.slice(0, 3).map((n, i) => `### Menu ${i + 1} — \`${n.selector}\` (présent sur ${n.pages} pages)\n\n${navMd(n.tree)}`).join('\n')}

## Palette (couleurs les plus présentes, pondérées par surface)

| Couleur | Hex | Poids |
|---|---|---|
${palette.slice(0, 20).map((c) => `| ${c.color} | \`${c.hex}\` | ${c.weight} |`).join('\n')}

## Polices

${fonts.slice(0, 15).map((f) => `- \`${f.family}\` — ${f.count} éléments`).join('\n')}

${faces.size ? `@font-face déclarées :\n\n${[...faces.values()].map((f) => `- ${f.family} ${f.weight || ''} — ${f.src}`).join('\n')}` : ''}

## Pages

| # | Titre | URL | Mots | Images | Formulaires | Dossier |
|---|---|---|---|---|---|---|
${cleanPages.map((p, i) => `| ${i + 1} | ${(p.title || '').replace(/\|/g, '/')} | ${p.url} | ${p.words} | ${p.images} | ${p.forms} | \`pages/${p.slug}\` |`).join('\n')}

## Iframes / contenus intégrés (Calaméo, cartes, vidéos…)

${[...new Set(cleanPages.flatMap((p) => p.iframes))].map((s) => `- ${s}`).join('\n') || 'Aucun'}

## Documents

${docs.map((d) => `- ${d.linkText ? `**${d.linkText}** — ` : ''}${d.url} ${d.file ? `→ \`${d.file}\`` : `(${d.error || 'non téléchargé'})`}`).join('\n') || 'Aucun'}

## Erreurs

${errors.map((e) => `- ${e.url} : ${e.error}`).join('\n') || 'Aucune'}
`;
  await write(path.join(outDir, 'SUMMARY.md'), md);
}

// ---------------------------------------------------------------- connexion espace membre
async function login(context) {
  const page = await context.newPage();
  await page.goto(START_URL, { waitUntil: 'networkidle' }).catch(() => {});
  // cherche un lien vers l'espace membre si le formulaire n'est pas sur l'accueil
  if (!(await page.$('input[type=password]'))) {
    const link = await page.$('a:has-text("Espace membre"), a:has-text("espace membre"), a:has-text("Connexion")');
    if (link) {
      await link.click().catch(() => {});
      await page.waitForLoadState('networkidle').catch(() => {});
    }
  }
  const pwd = await page.$('input[type=password]');
  if (!pwd) {
    console.log('  ✗ Formulaire de connexion introuvable, passage membre ignoré.');
    await page.close();
    return null;
  }
  const form = await pwd.evaluateHandle((el) => el.closest('form') || document.body);
  const emailInput = await form.asElement().$('input[type=email], input[type=text], input:not([type])');
  if (!emailInput) {
    console.log('  ✗ Champ e-mail introuvable.');
    await page.close();
    return null;
  }
  await emailInput.fill(EMAIL);
  await pwd.fill(PASSWORD);
  await Promise.all([
    page.waitForLoadState('networkidle').catch(() => {}),
    pwd.press('Enter'),
  ]);
  await page.waitForTimeout(1500);
  const stillLogin = await page.$('input[type=password]');
  const url = normalize(page.url());
  console.log(stillLogin ? '  ⚠ Le formulaire est toujours affiché : identifiants refusés ?' : `  ✓ Connecté, page : ${url}`);
  await page.close();
  return stillLogin ? null : url;
}

// ---------------------------------------------------------------- main
async function main() {
  console.log(`Extraction de ${START_URL} → ${OUT_ROOT}`);
  await fs.mkdir(OUT_ROOT, { recursive: true });
  const browser = await chromium.launch();
  const ctxOpts = {
    viewport: { width: 1440, height: 900 },
    locale: 'fr-FR',
    ignoreHTTPSErrors: true,
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 ggac-refonte-extraction',
  };

  // robots.txt, sitemap.xml
  {
    const ctx = await browser.newContext(ctxOpts);
    for (const f of ['robots.txt', 'sitemap.xml', 'favicon.ico']) {
      try {
        const r = await ctx.request.get(new URL('/' + f, START_URL).toString());
        if (r.ok()) await write(path.join(OUT_ROOT, 'public', f), await r.body());
      } catch { /* absent */ }
    }
    await ctx.close();
  }

  // 1) passage public
  console.log('\n== Passage public ==');
  const pubDir = path.join(OUT_ROOT, 'public');
  const pubCtx = await browser.newContext(ctxOpts);
  const pubAssets = new Map();
  attachAssetRecorder(pubCtx, pubDir, pubAssets);
  let startUrls = [normalize(START_URL)];
  try {
    const sm = await fs.readFile(path.join(pubDir, 'sitemap.xml'), 'utf8');
    for (const m of sm.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
      const n = normalize(m[1]);
      if (n && isInternal(n) && !startUrls.includes(n)) startUrls.push(n);
    }
  } catch { /* pas de sitemap */ }
  const pub = await crawl({ context: pubCtx, outDir: pubDir, label: 'public', startUrls });
  await fetchMissingImages(pubCtx, pubDir, pubAssets, [...new Set(pub.pages.flatMap((p) => p._imgs))]);
  await writeReports(pubDir, 'partie publique', pub, pubAssets);
  await pubCtx.close();

  // 2) passage membre (optionnel)
  if (EMAIL && PASSWORD) {
    console.log('\n== Passage espace membre ==');
    const memDir = path.join(OUT_ROOT, 'membre');
    const memCtx = await browser.newContext(ctxOpts);
    const memAssets = new Map();
    attachAssetRecorder(memCtx, memDir, memAssets);
    const landing = await login(memCtx);
    if (landing) {
      const mem = await crawl({ context: memCtx, outDir: memDir, label: 'membre', startUrls: [landing, normalize(START_URL)] });
      await fetchMissingImages(memCtx, memDir, memAssets, [...new Set(mem.pages.flatMap((p) => p._imgs))]);
      await writeReports(memDir, 'espace membre (connecté)', mem, memAssets);
    }
    await memCtx.close();
  } else {
    console.log('\n(GGAC_EMAIL / GGAC_PASSWORD non fournis : espace membre non exploré)');
  }

  await browser.close();
  console.log(`\nTerminé. Récapitulatif : ${path.join(OUT_ROOT, 'public', 'SUMMARY.md')}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
