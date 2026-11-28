# Extraction du site actuel ggac.fr

Le script `crawl.mjs` parcourt tout le site actuel et enregistre, pour chaque page :

| Fichier | Contenu |
|---|---|
| `page.html` | HTML rendu |
| `contenu.md` / `texte.txt` | contenu de la page en Markdown et en texte brut |
| `capture-desktop.png` / `capture-mobile.png` | captures pleine page (1440 px et 390 px) |
| `meta.json` | titre, description, titres h1-h6, liens, images, iframes (Calaméo…), formulaires et leurs champs, tableaux, menus |
| `styles.json` | polices, tailles, couleurs des éléments clés, palette de la page |

Et pour l'ensemble du site : `SUMMARY.md` (récapitulatif lisible), `navigation.json` (menus), `palette.json`, `polices.json`, `assets/` (toutes les images, CSS, polices et scripts), `documents/` (PDF et autres fichiers liés), les liens internes et externes, et les erreurs.

## Lancer l'extraction

Il faut Node.js 18 ou plus récent.

```bash
cd scrape
npm install
npx playwright install chromium
npm run crawl
```

Résultat dans `scrape/output/public/`. Comptez quelques minutes à quelques dizaines de minutes selon le nombre de pages.

### Avec l'espace membre (recommandé)

Avec un compte adhérent (idéalement un compte bénévole qui voit toute la bibliothèque) :

```bash
GGAC_EMAIL="adresse@exemple.fr" GGAC_PASSWORD="motdepasse" npm run crawl
```

Sous Windows (PowerShell) :

```powershell
$env:GGAC_EMAIL="adresse@exemple.fr"; $env:GGAC_PASSWORD="motdepasse"; npm run crawl
```

Le passage connecté est enregistré dans `scrape/output/membre/`. Le script ne soumet aucun formulaire à part celui de connexion. Il ne suit pas les liens de déconnexion, de mot de passe oublié, de suppression ni de panier. Il n'utilise pas le moteur de recherche de la base des décès.

⚠️ `output/membre/` peut contenir des données personnelles du compte utilisé : carte de membre, reçu fiscal, nom, adresse. Ne poussez ce dossier que dans un dépôt privé.

### Réglages facultatifs (variables d'environnement)

| Variable | Défaut | Rôle |
|---|---|---|
| `START_URL` | `https://www.ggac.fr/` | adresse de départ |
| `MAX_PAGES` | `1000` | nombre maximum de pages |
| `MAX_VARIANTS_PER_PATH` | `60` | nombre max d'URL `page.php?…` par chemin (évite les agendas infinis) |
| `DELAY_MS` | `300` | pause entre deux pages |
| `SCREENSHOTS` | `1` | `0` pour désactiver les captures |
| `MAX_DOC_MB` | `60` | taille max d'un document téléchargé |
| `SKIP_RE` | (voir le script) | expression régulière des liens à ne jamais suivre |

## Renvoyer le résultat

```bash
cd ..   # racine du dépôt
git add scrape/output
git commit -m "Extraction du site actuel"
git push origin claude/magical-mayer-vmuxdo
```

Si le dossier dépasse ~1 Go, ou si GitHub refuse un fichier de plus de 100 Mo (un gros PDF, par exemple), relancez avec `MAX_DOC_MB=50`, ou compressez `scrape/output` en ZIP et envoyez-le autrement.
