# Nouveau site du G.G.A.C.

Refonte du site du Groupe des Généalogistes Amateurs du Cambrésis (ggac.fr).

**Démo en ligne :** https://krokow.github.io/ggac/ (déployée automatiquement à chaque push).

## Stack

- **Next.js 16** (App Router) + **TypeScript**, CSS écrit à la main (pas de framework UI)
- Polices auto-hébergées (Spectral, Source Sans 3) : aucune requête vers Google
- Cible production : **VPS** (Node + Postgres) — cible démo : **export statique GitHub Pages**

## Deux modes

| | Démo (GitHub Pages) | Production (VPS) |
|---|---|---|
| Build | `npm run build:pages` → `out/` | `npm run build && npm start` |
| Données | catalogue réel extrait de l'ancien site, comptes et base des décès **fictifs** | Postgres |
| Session | profils simulés (panneau « Démo » en bas de l'écran), date simulable | cookie httpOnly côté serveur |
| Paiement, e-mails, PDF | simulés | HelloAsso / Stripe, SMTP, génération serveur |

Le panneau « Démo » permet de voir le site comme un visiteur, un inscrit, un membre à jour, un membre non renouvelé, un bénévole,
le poste du local, un administrateur ou le super administrateur, et de simuler une date (période de renouvellement, après le
1er février…).

## Organisation

```
src/
  app/                 pages (routes en français)
    publications/      catalogue, collections, fiche livre
    espace-membre/     tableau de bord, bibliothèque, liseuse, décès, commandes, profil, carte, reçu
    admin/             administration
    [rubrique]/[page]  pages de contenu gérées dans l'admin
  components/
  content/             données : rubriques, agenda, catalogue (generated/ = extrait de l'ancien site), démo
  lib/
    rules.ts           règles métier du cahier des charges (droits, cycle d'adhésion, poids/épaisseur, frais d'envoi, dons)
    deces.ts           recherche dans la base des décès
    session.tsx        session + panier côté navigateur
  styles/
scrape/                script d'extraction de l'ancien site et son résultat
tools/extract-seed.py  transforme l'extraction en données (catalogue, Farda, agenda)
```

## Développement

```bash
npm install
npm run dev            # http://localhost:3000
npm run build:pages    # export statique dans out/
```

## Reste à faire (production)

- Base Postgres + API (auth, droits par rôle, commandes, adhésions, agenda, pages)
- Import de l'existant : adhérents et droits, pages, catalogue complet (Farda 1-90, éditions…), base des décès INSEE
- Paiement selon l'option retenue (HelloAsso, Stripe ou chèque/virement)
- Liseuse : conversion des PDF en images filigranées côté serveur, URLs signées
- Tâches planifiées : déblocage des IP à minuit, sauvegarde le 1er du mois, bascule des accès le 1er février
- Statistiques d'audience auto-hébergées, protection anti-injection, envoi d'e-mails
