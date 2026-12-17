# TABLÉO — démo statique

Démo front-end d'une épicerie en ligne et d'accompagnement alimentaire pour les familles en Ontario.
Le site est entièrement statique : aucun backend, aucun paiement, aucune donnée transmise.

## Stack

- React 19 + TypeScript
- Vite 7 (build multi-fichiers + build autonome de secours pour l'ouverture locale)
- Tailwind CSS 4
- Icônes Lucide

## Démarrer

```bash
npm install
npm run dev
```

Build de production :

```bash
npm run check   # typecheck + build
npm run preview
```

Le build est généré dans `dist/` : `index.html` (coquille), assets JS/CSS et polices hashés dans `dist/assets/`, images dans `dist/images/`. L'admin est isolé dans un chunk chargé uniquement à l'ouverture de `#/admin`.
`dist/standalone.html` est un build autonome de secours : un double-clic sur `index.html` y redirige automatiquement, car les modules ES ne peuvent pas être chargés directement en `file://`.

## URLs & langues

Le site utilise React Router avec des URLs réelles :

- `/fr`, `/en`
- `/fr/a-propos`, `/en/about`
- `/fr/contact`, `/en/contact`
- `/fr/recettes`, `/en/recipes`
- `/fr/recettes/:slug`, `/en/recipes/:slug`
- `/fr/produits/:slug`, `/en/products/:slug`
- `/fr/commande`, `/en/checkout`
- `/fr/compte`, `/en/account`
- `/admin`

Les routes EN, la bascule de langue, `lang`, les titres de page, canonical et `hreflang` sont en place. La version EN est traduite via un dictionnaire central (`src/i18n/en.ts` + overrides) appliqué au rendu. Les chaînes très dynamiques non couvertes peuvent encore apparaître en français.

## Accès admin

- URL directe : `/admin`
- Lien discret en pied de page : « Poste de pilotage (équipe) »
- Retour au site famille : bouton « Voir le site famille » dans la sidebar ou le header.

Le back-office est une démo sans authentification : ses données sont fictives et les actions sont simulées (toasts). Il reste volontairement en français, car c'est un outil interne pour l'équipe d'opérations en Ontario ; le site famille est, lui, bilingue FR/EN.

## Images & production

Dans la démo, l’admin permet de choisir une image sur l’ordinateur ; elle est redimensionnée dans le navigateur et conservée localement pour l’aperçu.

En production, les fichiers vont sur **o2switch**, pas dans Neon :

1. l’admin envoie l’image à une API d’upload authentifiée ;
2. l’API valide, redimensionne et écrit le fichier sur o2switch ;
3. elle renvoie une URL publique ;
4. Neon stocke uniquement une ligne `media` (URL, dimensions, MIME, alt FR/EN, auteur).

L’API d’upload peut être un petit endpoint PHP sur o2switch, protégé par un jeton court, avec `.htaccess` interdisant l’exécution de scripts dans le dossier des images.

## Déploiement

### o2switch

- Déployer le contenu de `dist/` dans `public_html/` (à la racine du domaine).
- Le fichier `public/.htaccess` est copié dans `dist/` : il gère le fallback SPA pour `/fr`, `/en`, `/admin`, les articles et les produits.
- Prévoir les dossiers réels `api/` (PHP) et `uploads/` (images) : ils sont exclus du fallback React et servis directement.
- Le site doit être servi en HTTPS.
- Si le site est déployé dans un sous-dossier, adapter `<base href="/">` dans `index.html`.

### Netlify

Le fichier `netlify.toml` est fourni (build `npm run build`, publication `dist/`).
Connectez le dépôt ou glissez-déposez `dist/` dans Netlify.

### Vercel

- Framework preset : Vite
- Build command : `npm run build`
- Output directory : `dist`

### Hébergement statique classique

Déposez le contenu de `dist/` (index.html + assets/ + images/ + fonts/ + favicon.svg + robots.txt) à la racine du site. `standalone.html` peut être conservé pour l'ouverture locale, mais l'entrée de production reste `index.html` servie en HTTP.

## Fonctionnalités de la démo

- Catalogue de 12 produits essentiels et fiches produit.
- Panier persistant (localStorage) avec lignes séparées par format et prix ajusté selon le format.
- Checkout de démonstration : coordonnées, créneau, politique de substitution, code promo.
- Codes promo de démo : `TOURNEE10` ou `COUPDEPOUCE` (-10 $).
- Recettes filtrables, recherche insensible aux accents et pagination réelle.
- Avis clients ajoutables et persistés localement.
- Espace Famille : connexion sans mot de passe par code à 4 chiffres (code affiché en démo), session persistée.
- Tableau de bord famille : suivi de commande en 4 étapes, réassort 1 clic, préférences du foyer éditables, coupons et support.
- Création automatique de l'Espace Famille à la première commande.
- Back-office admin 8 modules : KPIs et rituels, kanban commandes/substitutions, achats partenaires, catalogue/marges/stock hybride, tournées/zones/qualité, familles/incidents, contenus/communication, gestion autonome & imports/exports.
- Barre d'annonce dynamique : carrousel bilingue, liens cliquables, pause au survol/focus, gestion des annonces, du ton et de la planification dans l'admin.
- Sélecteur de langue en liste (header, menu mobile, footer) avec liens réels `hreflang` et préférence mémorisée.
- Gestion autonome : CRUD produits avec aperçu direct de la carte, activation/pause, duplication, imports `.xlsx/.csv` et 5 exports Excel/CSV/PDF.
- Newsletter et contact simulés (aucun envoi).
- Modales accessibles (Échap, clic sur le fond), toasts, SEO de base.
- Typographie cohérente : DM Serif Display pour les grands slogans, titres de sections, noms de catégories et logo ; DM Sans pour les textes, fiches recettes, boutons, badges, prix, panier et menu (polices auto-hébergées).
- Motion système : transitions de pages, révélation des sections au scroll, entrées de modales, micro-interactions boutons/panier, toasts animés, avec respect de `prefers-reduced-motion`.

## Limites connues (avant une vraie mise en production)

- Pas de routing complet : la navigation principale utilise l'état React ; seul l'admin dispose d'un accès URL (`#/admin`).
- Pas de backend : panier, avis, compte, newsletter, messages de contact et actions admin restent locaux au navigateur.
- Pas d'authentification admin : le poste de pilotage est une démo à protéger avant toute mise en production.
- Paiement non connecté : les boutons express et le formulaire carte n'effectuent aucune transaction.
- Données produits, prix et images de démonstration (photos Pexels, licence Pexels).
- Pas de tests automatisés ni de CI dans cette version.

## Build & production

Le build est désormais standard : `index.html` reste une coquille minimale, le CSS/JS est hashé dans `dist/assets/`, et le back-office est chargé à la demande via `React.lazy` dans un chunk séparé. Les visiteurs du site famille ne téléchargent donc pas l'admin.

`npm run build` enchaîne `build:prod` et `build:standalone` :
- `build:prod` : sortie multi-fichiers pour Netlify / Vercel / serveur.
- `build:standalone` : `dist/standalone.html` autonome, utile uniquement pour ouvrir la démo par double-clic.

Pour aller plus loin : cache long sur les assets hashés, prefetch du chunk admin au survol du lien, et CI avec tests.

## Backend de production (phase 1)

Le socle Neon + API est prêt, sans encore brancher le frontend :

```bash
cp .env.example .env
npm run db:migrate
npm run db:seed
npm run api:dev
```

API read-only disponible sur `http://localhost:8787` :
- `/api/health`
- `/api/announcements?lang=fr|en`
- `/api/products?lang=fr|en`
- `/api/products/:slug?lang=fr|en`
- `/api/articles?lang=fr|en`
- `/api/articles/:slug?lang=fr|en`
- `/api/zones`

Le guide pas à pas (Neon, API Node, o2switch, DNS, SSL, upload) est dans **`DEPLOYMENT.md`**.
Une architecture cible Vercel (site + API) + Neon + o2switch (images) est décrite dans **`VERCEL_DEPLOYMENT.md`**.

## Structure recommandée

```
src/
  admin/
    AdminApp.tsx            Shell admin (sidebar, header, routage des modules)
    types.ts                Types opérationnels
    data/adminData.ts       Données de démo (commandes, partenaires, zones, coûts…)
    components/AdminUI.tsx  Sidebar, header, cartes, badges, styles partagés
    modules/
      DashboardModule.tsx   KPIs, rituels, marge
      OrdersModule.tsx      Kanban commandes & substitutions
      ProcurementModule.tsx Achats partenaires
      CatalogModule.tsx     Catalogue, calculateur de marge, stock hybride
      LogisticsModule.tsx   Tournées, zones, qualité, rappel
      FamiliesModule.tsx    CRM familles, incidents
      ContentModule.tsx     Recettes, coupons, onglet Annonces
      AnnouncementsPanel.tsx Gestion du carrousel d'annonces
      DataManagementModule.tsx CRUD produits, imports, exports Excel/CSV/PDF
  app/
    routes.ts               Chemins FR/EN, slugs et parsing d'URL
  i18n/
    en.ts                   Dictionnaire anglais central
    en.overrides.ts         Compléments (panier vide, confirmation, connexion)
    useEnglishDomTranslation.ts Traduction du rendu EN
  components/               Header, Footer, AnnouncementBar, panier, modales, toasts
  assets/fonts/             DM Sans & DM Serif Display auto-hébergées
  data/                     Données de démonstration (famille, annonces)
  hooks/                    Comportements partagés
  pages/                    Accueil, produit, recettes, article, mission, contact, checkout, espace famille
  utils/                    Helpers panier
  types.ts                  Types partagés
db/
  schema.ts                 Schéma Drizzle PostgreSQL
  migrations/               Migrations versionnées
  seed.ts                   Seed produits/articles/annonces/partenaires/zones
server/
  app.ts                    API Hono read-only + routes admin
  index.ts                  Serveur Node local / Railway
  vercel.ts                 Adaptateur Vercel
  auth.ts                   Better Auth
api/
  [...route].ts             Entrée serverless Vercel
deploy/
  vercel.env.example        Variables Vercel à recopier
o2switch/
  upload.php                Upload sécurisé des images
  config.example.php        Secret, dossier et URL publique
  *.htaccess                Protection API et dossier images
public/
  images/                   Photos locales optimisées
  fonts/OFL.txt             Licence des polices
  .htaccess                 Fallback SPA o2switch
  favicon.svg
  robots.txt
```

Cette séparation garde le site famille et le poste de pilotage indépendants. Pour une vraie mise en production, on brancherait l'admin sur une API (commandes, partenaires, stocks, familles) et on ajouterait une authentification + rôles (opérations, achats, direction).
