# Mise en production — conduite à tenir

Architecture retenue pour cette phase :

```text
o2switch
  public_html/        → dist React (site + admin)
  public_html/api/    → upload.php o2switch
  public_html/uploads/→ images

Railway / Fly / autre hôte Node
  api.tableo.ca       → API Hono (lecture Neon)

Neon
  PostgreSQL          → données (aucune image binaire)
```

> État actuel : l’API est en lecture seule (santé, annonces, produits, articles, zones).
> Le frontend utilise encore les données de démonstration. Le branchement du front, l’auth OTP, les commandes et Stripe viennent après cette phase.

## 1. Neon — tâches manuelles

1. Créer un compte et un projet Neon.
2. Choisir la région la plus proche de l’Ontario.
3. Récupérer **l’URL pooled** (`...-pooler...`) avec `sslmode=require`.
4. Créer une branche `preview` pour les tests et garder `main` pour la production.
5. Activer les sauvegardes / Point-in-Time Recovery.
6. Ne jamais exposer cette URL dans le frontend.

## 2. Installation locale

```bash
cp .env.example .env
```

Renseigner dans `.env` :

```env
DATABASE_URL=postgresql://...-pooler.../tableo?sslmode=require
SITE_ORIGINS=http://localhost:5173,http://localhost:4173,https://tableo.ca,https://www.tableo.ca
UPLOAD_SECRET=un-secret-long-et-aleatoire
UPLOAD_PUBLIC_BASE=https://tableo.ca/uploads
```

Puis :

```bash
npm install
npm run db:migrate
npm run db:seed
npm run api:dev
```

Vérifier :

```bash
curl http://localhost:8787/api/health
curl "http://localhost:8787/api/products?lang=fr"
curl "http://localhost:8787/api/articles?lang=en"
```

Les migrations sont dans `db/migrations/`. Elles sont versionnées et ne doivent pas être modifiées à la main en production.

## 3. Déployer l’API Node

Railway est l’option la plus simple. Fly et Vercel ne sont pas nécessaires.

Le dépôt contient déjà :
- `Dockerfile.api` : installe uniquement les dépendances API et lance Hono ;
- `railway.json` : build Docker, healthcheck `/api/health` et redémarrage automatique.

1. Créer le service Railway depuis le dépôt GitHub (ou avec Railway CLI).
2. Railway détecte `railway.json` et construit avec `Dockerfile.api`.
3. Variables d’environnement :

```env
DATABASE_URL=...
SITE_ORIGINS=https://tableo.ca,https://www.tableo.ca
UPLOAD_SECRET=...
```

4. Exposer le domaine `api.tableo.ca` en HTTPS.
5. Tester `https://api.tableo.ca/api/health` et `https://api.tableo.ca/api/products?lang=fr`.

Avant le premier déploiement, exécuter les migrations depuis le poste local :

```powershell
npm run db:migrate
```

Faire une sauvegarde Neon avant toute migration importante.

## 4. o2switch — site et images

1. Lancer localement :

```bash
npm run build
```

2. Envoyer le contenu de `dist/` dans `public_html/` (pas le dossier `dist` lui-même).
3. Vérifier que `public_html/.htaccess` est présent.
4. Créer :

```text
public_html/api/
public_html/uploads/
```

5. Copier `o2switch/upload.php` vers `public_html/api/upload.php`.
6. Copier `o2switch/config.example.php` vers `public_html/api/config.php`, puis renseigner :
   - `secret` : même valeur que `UPLOAD_SECRET` de l’API ;
   - `upload_dir` : chemin réel de `uploads` ;
   - `public_base` : `https://tableo.ca/uploads` ;
   - `allowed_origins`.
7. Copier `o2switch/api.htaccess` vers `public_html/api/.htaccess`.
8. Copier `o2switch/uploads.htaccess` vers `public_html/uploads/.htaccess`.
9. Permissions : dossiers `755`, fichiers `644`.
10. Vérifier PHP/GD sur o2switch :

```bash
php -r 'var_dump(function_exists("imagewebp"), extension_loaded("gd"));'
```

11. Activer HTTPS et vérifier que le dossier `uploads` ne peut pas exécuter de PHP.

### Tester l’upload

Générer un jeton de 5 minutes avec le secret partagé :

```bash
php -r '$e=time()+300; echo $e.".".hash_hmac("sha256", (string)$e, "LE_SECRET");'
```

Puis :

```bash
curl -X POST https://tableo.ca/api/upload.php \
  -H "Authorization: Bearer JETON" \
  -F "file=@mon-image.jpg"
```

La réponse doit contenir `ok: true`, une URL, les dimensions et le poids.

> En production, ce jeton sera généré par une route API admin protégée. L’endpoint PHP est déjà prêt pour ce flux.

## 5. DNS, SSL, cache

- `tableo.ca` et `www.tableo.ca` → o2switch.
- `api.tableo.ca` → service Node (Railway/Fly).
- HTTPS obligatoire partout.
- `dist/.htaccess` gère déjà :
  - le fallback SPA pour `/fr`, `/en`, `/admin`, articles et produits ;
  - l’exclusion de `/api` et `/uploads` ;
  - le cache long des assets hashés ;
  - `index.html` sans cache.

## 6. À faire dans le code après cette phase

1. Brancher le frontend sur `VITE_API_URL` avec TanStack Query.
2. Auth OTP (hachage, expiration, rate limiting, sessions HttpOnly).
3. Rôles admin et protection réelle de `/admin`.
4. Panier et commandes côté serveur.
5. Stripe Checkout + webhooks.
6. Route API `POST /api/admin/upload-token` puis enregistrement `media` dans Neon.
7. Emails Resend, SMS Twilio.
8. Tests Playwright et CI des migrations.
9. Pré-rendu SEO des pages publiques.

## 7. Contrôles avant lancement

- [ ] Migrations appliquées sur `main`.
- [ ] Seed exécuté.
- [ ] `api.tableo.ca/api/health` en 200.
- [ ] `/fr`, `/en`, `/admin` fonctionnent sur o2switch.
- [ ] Upload test réussi et image servie en HTTPS.
- [ ] Sauvegardes Neon activées.
- [ ] Secrets absents du dépôt.
- [ ] Aucun accès direct à Neon depuis le navigateur.
- [ ] Admin protégé avant ouverture publique.
