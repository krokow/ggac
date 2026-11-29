"""Construit les données de démonstration à partir de l'extraction du site actuel (scrape/output)."""
import json, re, sys, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = ROOT / 'scrape/output/public/pages'
IMG = ROOT / 'scrape/output/public/assets/images/www.ggac.fr'
OUT = ROOT / 'src/content/generated'
PUB = ROOT / 'public/img'

def text(slug):
    return (PAGES / slug / 'texte.txt').read_text()

def num(s):
    return int(re.sub(r'\D', '', s))

def copy_img(rel, dest):
    src = IMG / rel
    if not src.exists():
        return None
    d = PUB / dest
    d.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, d)
    return '/img/' + dest

# ---------- Dictionnaires des familles
t = text('index-php-page-26')
t = t[t.find('Télécharger le bon de commande'):t.find('Page mise à jour')]
blocks = re.split(r'\n\s*(?:Agrandir)?\s*\t \t?\n', t)
books, upcoming = [], []
for b in re.split(r'\n[\s\xa0]*(?:\t[\xa0 ]*){4,}\n', t):
    b = b.strip()
    m = re.search(r'DF(\d+) : ([^\n]+)\n\(([^)]*(?:\([^)]*\)[^)]*)*)\)', b, re.S)
    if m:
        ref = 'DF%s' % m.group(1)
        title = m.group(2).strip()
        authors = re.sub(r'\s+', ' ', m.group(3)).strip()
        tome = re.search(r'Tome\s+([IVX]+)\s*:\s*Noms de famille de\s+(\w)\s+à\s+(\w)', b)
        bio = re.search(r'([\d  ]+) biographies de (\d{4}) à (\d{4}) - (\d+) pages', b)
        paper = re.search(r'Version papier : (\d+) €', b)
        digital = re.search(r'Version numérique : (\d+) €', b)
        commune = re.sub(r'\s*\(.*\)$', '', title)
        cover = copy_img(f'fichiers/image/{ref}.jpg', f'couvertures/{ref}.jpg')
        books.append({
            'ref': ref,
            'collection': 'dictionnaires',
            'title': ("Dictionnaire des familles d'" if re.match(r'^[AEIOUÉÈÊYH]', commune) else 'Dictionnaire des familles de ') + commune,
            'commune': commune,
            'edition': '2e édition' if '2e édition' in title else None,
            'tome': f"Tome {tome.group(1)} ({tome.group(2)}-{tome.group(3)})" if tome else None,
            'authors': authors,
            'biographies': num(bio.group(1)) if bio else None,
            'period': [int(bio.group(2)), int(bio.group(3))] if bio else None,
            'pages': int(bio.group(4)) if bio else None,
            'pricePaper': int(paper.group(1)) if paper else None,
            'priceDigital': int(digital.group(1)) if digital else None,
            'digitalMembersOnly': True,
            'cover': cover,
        })
    else:
        m2 = re.search(r'([^\n\t]+)\n\(([^)]*)\)\s*\n\s*En cours de réalisation', b)
        if m2:
            upcoming.append({'commune': m2.group(1).strip(), 'authors': re.sub(r'\s+', ' ', m2.group(2))})

# ---------- Farda
farda = []
for slug in ['index-php-page-136', 'index-php-page-144']:
    t = text(slug)
    for m in re.finditer(r'Farda n° (\d+) \(([^)]+?) - (\d+) pages\) :\n(.*?)(?=\nFarda n° \d+ \(|\nPage mise à jour|$)', t, re.S):
        n = int(m.group(1))
        items = [l.strip() for l in m.group(4).split('\n') if l.strip() and l.strip() not in ('Agrandir',) and not l.strip().endswith(':')]
        cover = copy_img(f'fichiers/image/farda{n}.jpg', f'couvertures/farda{n}.jpg')
        farda.append({
            'ref': f'FA{n}', 'collection': 'farda', 'number': n,
            'title': f'Farda n° {n}', 'date': m.group(2), 'pages': int(m.group(3)),
            'summary': items[:40], 'pricePaper': 4, 'priceDigital': 3, 'digitalFreeForMembers': True,
            'cover': cover,
        })

# ---------- Agenda (manifestations)
t = text('agenda-php')
t = t[t.find('Manifestations'):t.find('Page mise à jour')]
events = []
imgs = sorted([p.name for p in (IMG / 'images').glob('agenda_*m.jpg')])
agenda_imgs = json.loads((PAGES / 'agenda-php/meta.json').read_text())['images']
agenda_imgs = [i['src'].split('/')[-1] for i in agenda_imgs if 'agenda_' in i['src']]
for k, m in enumerate(re.finditer(r'Agrandir\n([^\n]+)\n([^\n]+)\n\n([^\n]+)', t)):
    img = copy_img(f'images/{agenda_imgs[k]}', f'agenda/{agenda_imgs[k]}') if k < len(agenda_imgs) else None
    events.append({'title': m.group(1).strip(), 'when': m.group(2).strip(), 'description': m.group(3).strip(), 'image': img})

# ---------- autres images utiles
copy_img('images/banniere.jpg', 'ancien/banniere.jpg')
for f in ['cth-105.jpg', 'jadis-149.jpg', 'visuel_non_dispo.jpg']:
    copy_img(f'fichiers/image/{f}', f'divers/{f}')

OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'dictionnaires.json').write_text(json.dumps(books, ensure_ascii=False, indent=1))
(OUT / 'dictionnaires-en-cours.json').write_text(json.dumps(upcoming, ensure_ascii=False, indent=1))
(OUT / 'farda.json').write_text(json.dumps(sorted(farda, key=lambda f: -f['number']), ensure_ascii=False, indent=1))
(OUT / 'manifestations.json').write_text(json.dumps(events, ensure_ascii=False, indent=1))
print(len(books), 'dictionnaires', len(upcoming), 'en cours', len(farda), 'farda', len(events), 'manifestations')
print(sum(1 for b in books if b['cover']), 'couvertures DF')
