# Suivi CA & Stock — Projet (Boilerplate)

Contenu: frontend React (Vite + Tailwind), Netlify Functions (upsert, upload CSV, fetch), SQL & CSV seed.

## Structure
```
/ (repo root)
  package.json (frontend)
  vite.config.js
  tailwind.config.js
  index.html
  /src
    main.jsx
    App.jsx
    styles.css
    /components
      UploadCSV.jsx
      ArticlesList.jsx
  /netlify/functions
    upload-csv.js
    upsert-articles.js
    fetch-articles.js
    package.json (functions deps)
  articles_cleaned.csv
  articles_full_setup.sql
  README.md
```

## Prérequis locaux
- Node 18+ (recommandé)
- npm
- Compte Supabase (project créé)
- Compte GitHub et Netlify

## Étapes pour pousser sur GitHub & déployer sur Netlify

1. **Initialiser le repo & commit**
```bash
cd /path/to/project
git init
git add .
git commit -m "Initial commit - Suivi CA & Stock boilerplate"
git branch -M main
# create repo on GitHub (via UI) then:
git remote add origin git@github.com:<votre-user>/suivi-ch-affaire.git
git push -u origin main
```

2. **Créez la base Supabase & exécutez le SQL**
- Allez sur Supabase → SQL Editor → collez `articles_full_setup.sql` ou uploadez le fichier et exécutez.
- Vérifiez les tables `articles` et `mouvements_stock` et que les données seed sont insérées.

3. **Configurer Netlify**
- Dans Netlify, créez un nouveau site (Connect with GitHub) et sélectionnez le repo.
- Build command: `npm run build`
- Publish directory: `dist`
- Add Environment variables (Site settings -> Build & deploy -> Environment):
  - `SUPABASE_URL` = your supabase url (ex: https://xyz.supabase.co)
  - `SUPABASE_SERVICE_ROLE_KEY` = your service role key (SECRET)
  - `SUPABASE_ANON_KEY` = anon public key (for fetch)
- Deploy site. Netlify will install dependencies for frontend and build the site. Netlify Functions will be installed from `netlify/functions`.

4. **Test flows**
- Visit site URL. Use the CSV upload component to import articles (calls `/.netlify/functions/upload-csv` which upserts rows).
- Check Supabase table `articles` to see rows.
- Use `ArticlesList` to fetch via `/.netlify/functions/fetch-articles`.

## Après le déploiement — points importants
- **Sécurité**: ne stockez pas `SERVICE_ROLE_KEY` côté client. Utilisez seulement dans serverless functions.
- **RLS**: configurez Row Level Security selon vos besoins. Pour lectures publiques, autorisez `select` pour role `anon` OR use server functions as middle layer.
- **Backups**: exportez régulièrement la table `articles`/`mouvements_stock` (CSV) via Supabase UI.
- **Monitoring**: consultez les logs Netlify Functions pour erreurs d'import.
- **Améliorations**:
  - Auth (Supabase Auth) pour utilisateurs
  - Dashboard CA (charts)
  - Tests Playwright/Jest
  - Pagination, recherche full-text (pg_trgm)