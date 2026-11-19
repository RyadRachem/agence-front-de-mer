# Guide de déploiement — Front de Mer

## Prérequis

- **Node.js** ≥ 18
- Compte **[Neon](https://neon.tech)** (base Postgres serverless, gratuit)
- Compte **[Cloudinary](https://cloudinary.com)** (hébergement images, gratuit)
- Compte **[Vercel](https://vercel.com)** (déploiement Next.js, gratuit)

---

## 1. Configuration Neon (base de données)

1. Créez un projet sur [neon.tech](https://neon.tech)
2. Copiez la **Connection string** (format `postgresql://user:pass@host/db?sslmode=require`)
3. C'est votre `DATABASE_URL`

## 2. Configuration Cloudinary (images)

1. Créez un compte sur [cloudinary.com](https://cloudinary.com)
2. Dans **Settings → API Keys**, récupérez :
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`

## 3. Déploiement sur Vercel

### Option A : Via l'interface Vercel (recommandé)

1. Poussez le code sur GitHub/GitLab
2. Importez le repo dans [vercel.com/new](https://vercel.com/new)
3. Framework : **Next.js** (détecté automatiquement)
4. Ajoutez les **variables d'environnement** :

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | Votre connection string Neon |
| `AUTH_SECRET` | Chaîne aléatoire 32+ caractères |
| `ADMIN_EMAIL` | Email de l'admin |
| `ADMIN_PASSWORD` | Mot de passe admin |
| `CLOUDINARY_CLOUD_NAME` | Depuis Cloudinary |
| `CLOUDINARY_API_KEY` | Depuis Cloudinary |
| `CLOUDINARY_API_SECRET` | Depuis Cloudinary |
| `NEXT_PUBLIC_SITE_URL` | `https://votre-domaine.vercel.app` |
| `NEXT_PUBLIC_PHONE` | Numéro de téléphone (optionnel) |
| `NEXT_PUBLIC_WHATSAPP` | Numéro WhatsApp au format `213XXXXXXXXX` (optionnel) |
| `NEXT_PUBLIC_EMAIL` | Email de contact (optionnel) |
| `NEXT_PUBLIC_FACEBOOK_URL` | URL page Facebook (optionnel) |

5. Cliquez **Deploy**

### Option B : Via la CLI Vercel

```bash
# Installer Vercel CLI
npm i -g vercel

# Se connecter
vercel login

# Déployer (suivre les instructions)
vercel

# Déploiement production
vercel --prod
```

## 4. Initialiser la base de données

Après le premier déploiement :

```bash
# Depuis votre machine locale, avec le .env configuré

# Pousser le schéma
npm run db:push

# Créer le compte admin
npm run seed:admin

# (Optionnel) Insérer les données démo
npm run seed:demo
```

> **Note** : Vous pouvez aussi lancer ces commandes depuis Vercel en ajoutant
> un script de build, mais il est plus simple de les exécuter localement.

## 5. Domaine personnalisé (optionnel)

1. Dans Vercel → Settings → Domains, ajoutez votre domaine
2. Configurez les DNS chez votre registrar (CNAME → `cname.vercel-dns.com`)
3. Mettez à jour `NEXT_PUBLIC_SITE_URL` dans les variables Vercel
4. Redéployez

## 6. Après le déploiement

- **Admin** : `https://votre-site.com/admin/login`
- **Vitrine** : `https://votre-site.com`
- **Sitemap** : `https://votre-site.com/sitemap.xml`

### Checklist post-déploiement

- [ ] Tester la connexion admin
- [ ] Créer un premier bien avec photos
- [ ] Vérifier l'affichage sur mobile
- [ ] Renseigner les coordonnées (phone, whatsapp, email) dans les variables d'env
- [ ] Tester le formulaire de demande de visite
- [ ] Vérifier le sitemap.xml
- [ ] (Optionnel) Soumettre le sitemap à Google Search Console

---

## Commandes utiles

```bash
# Développement local
npm run dev

# Build de production
npm run build

# Lancer la version de production localement
npm run start

# Générer une migration SQL
npm run db:generate

# Appliquer les migrations
npm run db:migrate

# Pousser le schéma directement (sans migration)
npm run db:push

# Explorer la base avec Drizzle Studio
npm run db:studio
```

## Structure des coûts (estimation)

| Service | Plan gratuit | Limites |
|---|---|---|
| **Vercel** | Hobby (gratuit) | 100 Go bande passante/mois |
| **Neon** | Free Tier | 512 Mo stockage, 0.25 vCPU |
| **Cloudinary** | Free | 25 Go stockage, 25 Go bande passante/mois |

> Pour un site immobilier de petite/moyenne taille, le plan gratuit de chaque
> service est largement suffisant.
