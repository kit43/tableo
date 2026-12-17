# Déploiement Vercel + Neon + o2switch (images)

Architecture cible :

```text
tableo.ca / www.tableo.ca → Vercel
  - site React (dist)
  - API Hono sous /api/*
  - Better Auth (même origine, cookies simples)

Neon → PostgreSQL

uploads.tableo.ca → o2switch
  - api/upload.php
  - uploads/ (images)
```

## 1. Préparer Vercel

- Importer le dépôt dans Vercel.
- Framework : Vite (déjà dans `vercel.json`).
- Build : `npm run build:prod`.
- Output : `dist`.
- La fonction `api/[...route].ts` sert l’API Hono sous `/api/*`.

Variables d’environnement Vercel (modèle dans `deploy/vercel.env.example`) :

```env
DATABASE_URL=...
BETTER_AUTH_URL=https://tableo.ca
BETTER_AUTH_SECRET=...
SITE_ORIGINS=https://tableo.ca,https://www.tableo.ca
UPLOAD_SECRET=...
UPLOAD_PUBLIC_ENDPOINT=https://uploads.tableo.ca/api/upload.php
UPLOAD_PUBLIC_BASE=https://uploads.tableo.ca/uploads
RESEND_API_KEY=
AUTH_EMAIL_FROM=TABLÉO <noreply@tableo.ca>
AUTH_REQUIRE_EMAIL_VERIFICATION=false
```

Tester d’abord sur le domaine Vercel de preview :

```text
https://votre-projet.vercel.app/api/health
https://votre-projet.vercel.app/fr
https://votre-projet.vercel.app/admin
```

## 2. o2switch : uniquement les médias

Le dossier existant peut être réutilisé : il doit devenir le **docroot** de `uploads.tableo.ca`.

1. Créer un sous-domaine `uploads.tableo.ca` dans cPanel.
2. Lui donner comme racine un dossier dédié, par exemple `uploads.tableo.ca/`, avec :

```text
uploads.tableo.ca/
  api/
    upload.php
    config.php
    .htaccess
  uploads/
    .htaccess
```

3. Le package `o2switch-media-deploy.zip` contient cette structure.
4. Le dossier existant peut être déplacé/renommé vers ce docroot : inutile de dupliquer les images.
5. Copier `api/config.example.php` vers `api/config.php`, puis renseigner :
   - `secret` = `UPLOAD_SECRET` Vercel ;
   - `public_base` = `https://uploads.tableo.ca/uploads` ;
   - origines autorisées = `https://tableo.ca`, `https://www.tableo.ca`.
5. Vérifier les permissions `755` et l’écriture dans `uploads`.
6. Activer HTTPS.
7. Si des images existent déjà dans l’ancien `public_html/uploads`, les déplacer vers `uploads.tableo.ca/uploads` — pas besoin de dupliquer le dossier.

## 3. DNS

Le plus simple : garder la zone DNS chez o2switch et pointer les entrées :

- `tableo.ca` et `www` → enregistrements fournis par Vercel.
- `uploads` → o2switch (A/AAAA fourni par o2switch).
- `api.tableo.ca` n’est plus nécessaire pour le front Vercel ; Railway pourra être supprimé après validation.

Conserver les enregistrements MX/SPF/DKIM/DMARC.

## 4. Vérifications

- `https://tableo.ca/api/health` → JSON.
- `https://tableo.ca/fr`, `/en`, `/admin` → OK.
- Connexion famille et admin → cookies fonctionnels sans CORS.
- Upload d’une image depuis l’admin → URL `uploads.tableo.ca`.
- Produit enregistré avec l’URL d’image → visible côté site.
- Vérifier que les anciennes URLs `/uploads` ne sont plus utilisées dans les données.

## 5. Après validation

- Supprimer le service Railway.
- Retirer `api.tableo.ca` du DNS.
- Garder o2switch uniquement pour `uploads.tableo.ca` et ses sauvegardes.
