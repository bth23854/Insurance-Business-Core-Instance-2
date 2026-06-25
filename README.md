# InsuranceCore Cameroun

Plateforme multi-tenant d'assurance professionnelle pour le Cameroun.

## Stack technique

| Couche | Technologies |
|--------|-------------|
| **Backend** | Node.js 22, Express 5, TypeScript, Drizzle ORM, PostgreSQL |
| **Frontend** | React 19, Vite, Tailwind CSS 4, TanStack Query, Wouter, Framer Motion |
| **Auth** | JWT 7 jours, bcryptjs |
| **Monorepo** | pnpm workspaces |

## Prérequis

- Node.js 22+
- pnpm 9+ (`npm install -g pnpm`)
- PostgreSQL 15+

## Installation rapide

```bash
# 1. Variables d'environnement
cp .env.example .env
# Éditez .env : remplissez DATABASE_URL et SESSION_SECRET

# 2. Dépendances
pnpm install

# 3. Créer la base de données
createdb insurancecore

# 4. Appliquer le schéma (18 tables)
pnpm db:push

# 5. Données de démonstration
pnpm seed
```

## Démarrage en développement

**Terminal 1 — API (port 8080) :**
```bash
pnpm --filter @workspace/api-server run dev
```

**Terminal 2 — Frontend (port 5173) :**
```bash
pnpm --filter @workspace/insurance-core run dev
```

Ou avec Docker Compose (tout-en-un) :
```bash
docker-compose up -d
```

## Comptes de démonstration

> Mot de passe universel : **`demo1234`**

| Email | Rôle | Accès |
|-------|------|-------|
| `admin@insurancecore.cm` | Administrateur | Tout + gestion utilisateurs |
| `client@demo.cm` | Client | Souscription, chat, notifications |
| `compagnie@demo.cm` | Compagnie | Gestion dossiers de souscription |
| `bloggueur@demo.cm` | Bloggueur | Publication articles |
| `journaliste@demo.cm` | Journaliste | Publication articles |
| `ecole@demo.cm` | École | Gestion podcasts et formations |
| `professionnel@demo.cm` | Professionnel | Accès complet courtier |

## Architecture du projet

```
insurancecore-cameroun/
├── artifacts/
│   ├── api-server/              # Express 5 API (port 8080)
│   │   └── src/
│   │       ├── routes/          # 16 routes
│   │       │   ├── auth.ts      # JWT register/login/me
│   │       │   ├── insurance.ts # Produits d'assurance
│   │       │   ├── subscriptions.ts # Souscriptions multi-étapes
│   │       │   ├── blog.ts      # Articles
│   │       │   ├── podcasts.ts  # Podcasts
│   │       │   ├── forums.ts    # Forums + réponses
│   │       │   ├── chat.ts      # Salons de chat temps réel
│   │       │   ├── formations.ts # Formations
│   │       │   ├── companies.ts # Compagnies
│   │       │   ├── brokers.ts   # Courtiers
│   │       │   ├── promotions.ts
│   │       │   ├── notifications.ts
│   │       │   ├── newsletters.ts
│   │       │   ├── documents.ts # Upload fichiers
│   │       │   └── users.ts
│   │       ├── middlewares/
│   │       │   └── auth.ts      # requireAuth, requireRole
│   │       └── lib/logger.ts
│   │
│   └── insurance-core/          # React 19 frontend (port 5173)
│       └── src/
│           ├── pages/           # 16 pages
│           │   ├── home.tsx     # Accueil avec stats, produits, promotions
│           │   ├── login.tsx    # Connexion avec comptes démo
│           │   ├── register.tsx # Inscription 2 étapes + choix rôle
│           │   ├── dashboard.tsx # Tableau de bord multi-rôles
│           │   ├── subscribe.tsx # Souscription 4 étapes + PDF attestation
│           │   ├── insurance.tsx # Catalogue assurances + boutons Souscrire
│           │   ├── blog.tsx / blog-post.tsx
│           │   ├── podcasts.tsx # Lecteur audio intégré
│           │   ├── forums.tsx / forum-detail.tsx
│           │   ├── chat.tsx     # Chat temps réel (polling 3s)
│           │   ├── formations.tsx # Catalogue formations
│           │   ├── companies.tsx  # Annuaire compagnies + courtiers
│           │   ├── profile.tsx    # Édition profil + changement MDP
│           │   ├── documents.tsx  # Upload et gestion documents
│           │   ├── notifications.tsx
│           │   ├── promotions.tsx
│           │   └── newsletters.tsx
│           ├── components/
│           │   └── layout.tsx   # Nav sticky + footer + menu utilisateur
│           └── hooks/
│               └── use-auth.ts  # JWT auth hook + apiFetch
│
├── lib/
│   ├── db/                      # Drizzle ORM + 18 tables PostgreSQL
│   ├── api-spec/                # OpenAPI spec + config Orval
│   ├── api-client-react/        # Hooks React Query générés
│   └── api-zod/                 # Schémas Zod générés
│
├── scripts/
│   └── src/seed.ts              # 60+ entrées de démonstration
│
├── docker-compose.yml           # PostgreSQL + API + Nginx
├── Dockerfile.api / .frontend
├── nginx.conf
├── setup.sh                     # Script d'installation interactif
└── .env.example
```

## API — Endpoints principaux

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| GET | `/api/healthz` | — | Santé de l'API |
| POST | `/api/auth/register` | — | Inscription |
| POST | `/api/auth/login` | — | Connexion |
| GET | `/api/auth/me` | ✓ | Profil courant |
| GET | `/api/insurance` | — | Produits d'assurance |
| POST | `/api/subscriptions` | ✓ | Nouvelle souscription |
| GET | `/api/subscriptions` | ✓ | Mes souscriptions |
| PATCH | `/api/subscriptions/:id/status` | ✓ admin | Valider/rejeter |
| GET | `/api/blog` | — | Articles publiés |
| GET | `/api/podcasts` | — | Podcasts |
| GET | `/api/forums` | — | Forums |
| POST | `/api/forums/:id/posts` | ✓ | Répondre |
| GET | `/api/chat/rooms` | ✓ | Salons de chat |
| POST | `/api/chat/rooms/:id/messages` | ✓ | Envoyer message |
| GET | `/api/formations` | — | Formations |
| GET | `/api/companies` | — | Compagnies |
| GET | `/api/brokers` | — | Courtiers |
| POST | `/api/documents/upload` | ✓ | Upload document |
| GET | `/api/notifications` | ✓ | Notifications |
| POST | `/api/newsletters/subscribe` | — | Abonnement newsletter |

## Variables d'environnement

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/insurancecore
SESSION_SECRET=votre-secret-jwt-64-chars-minimum
PORT=8080                  # API
API_PORT=8080              # Frontend → proxy API
UPLOAD_DIR=./uploads       # Dossier upload fichiers
NODE_ENV=development
```

## Identité visuelle

- **Primaire** : `#0E3A6E` (bleu nuit — confiance, sérieux)
- **Accent** : `#F5A623` (orange doré — énergie, action)
- **Police** : Inter / Segoe UI
- **Langue** : `fr-CM` (français camerounais)

## Rôles et permissions

| Rôle | Souscription | Blog | Podcasts | Formations | Admin |
|------|:---:|:---:|:---:|:---:|:---:|
| `admin` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `client` | ✓ | — | — | — | — |
| `compagnie` | — | — | — | — | Dossiers reçus |
| `bloggueur` | ✓ | Écrire | — | — | — |
| `journaliste` | ✓ | Écrire | — | — | — |
| `ecole` | ✓ | — | Gérer | Gérer | — |
| `professionnel` | ✓ | — | — | — | — |
