# 🚀 Cloud Infrastructure Dashboard — Deployment Guide

> **Complete step-by-step guide to deploy your Cloud Infrastructure Dashboard with full functionality.**
> Built by Ansh Sharma | Next.js 16 + Prisma + shadcn/ui

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Option A — Docker (Easiest, Self-Hosted)](#option-a--docker-easiest-self-hosted)
4. [Option B — Vercel + Supabase (Free, Best for Production)](#option-b--vercel--supabase-free-best-for-production)
5. [Option C — Vercel + Neon (Free PostgreSQL)](#option-c--vercel--neon-free-postgresql)
6. [Option D — Vercel + Turso (Free SQLite)](#option-d--vercel--turso-free-sqlite)
7. [Option E — Railway (All-in-One)](#option-e--railway-all-in-one)
8. [Option F — Fly.io](#option-f--flyio)
9. [Post-Deployment Checklist](#post-deployment-checklist)
10. [Custom Domain Setup](#custom-domain-setup)
11. [Troubleshooting](#troubleshooting)

---

## Overview

Your dashboard is a **full-stack Next.js 16 application** with:

| Feature | Details |
|---------|---------|
| **7 Pages** | Dashboard, Services, Infrastructure, Alerts, Deployments, Terraform, Traces |
| **Full CRUD** | Services, Resources, Alerts, Deployments, Team Members |
| **Interactive Map** | World map with 13 AWS regions |
| **9 API Routes** | REST API with Prisma ORM |
| **8 Database Models** | Service, AwsResource, Alert, Deployment, MetricSnapshot, TerraformState, TraceSpan, TeamMember |
| **Real-time Features** | Live activity feed, keyboard shortcuts, command palette |
| **Themes** | Dark/Light mode with glassmorphism UI |

### Database Requirement

> ⚠️ **IMPORTANT**: The app uses Prisma ORM. For deployment, you MUST use a persistent database. **SQLite works only for Docker/self-hosted.** For serverless platforms (Vercel), use a cloud database.

| Platform | Database | Free Tier |
|----------|----------|-----------|
| Docker/Self-hosted | SQLite (included) | ✅ Free |
| Vercel + Supabase | PostgreSQL | ✅ 500MB free |
| Vercel + Neon | PostgreSQL | ✅ 0.5GB free |
| Vercel + Turso | SQLite (edge) | ✅ 9GB free |
| Railway | PostgreSQL (built-in) | ✅ $5 credit/month |

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    YOUR DEPLOYMENT                      │
│                                                         │
│  ┌──────────────────────┐     ┌──────────────────────┐  │
│  │   Frontend (Next.js) │────▶│    Database (Prisma)  │  │
│  │   Port 3000          │     │                      │  │
│  │                      │     │  SQLite / PostgreSQL │  │
│  │  • 7 Dashboard Pages │     │  • 8 Tables          │  │
│  │  • 9 API Routes      │     │  • Full CRUD          │  │
│  │  • Interactive Map   │     │  • Seed Data         │  │
│  │  • Dark/Light Theme  │     │                      │  │
│  └──────────────────────┘     └──────────────────────┘  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## Option A — Docker (Easiest, Self-Hosted)

### 🎯 Best For: VPS, home server, quick demo, full control

> **Difficulty**: ⭐ Beginner | **Time**: 5 minutes | **Cost**: Free

### Prerequisites
- Docker & Docker Compose installed on your server
- Any Linux VPS (Ubuntu, Debian, CentOS)

### Step 1: Clone / Copy the Project

```bash
# If you have a Git repo
git clone <your-repo-url> cloud-infra
cd cloud-infra

# OR extract the zip
unzip cloud-infrastructure-dashboard.zip -d cloud-infra
cd cloud-infra
```

### Step 2: Configure Environment

```bash
# Copy the example env file
cp .env.example .env

# Edit it - no changes needed for Docker (SQLite is default)
# The Dockerfile already sets DATABASE_URL to file:/app/data/cloudinfra.db
nano .env
```

Your `.env` for Docker should look like:
```env
DATABASE_URL="file:./db/custom.db"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="Cloud Infrastructure"
```

### Step 3: Build and Run

```bash
# Build the Docker image
docker-compose up -d --build
```

That's it! Your dashboard is live at `http://your-server-ip:3000`

### Step 4: Seed the Database

```bash
# Run the seed script inside the running container
docker exec -it cloudinfra-dashboard npx tsx prisma/seed.ts
```

### Step 5: Verify

```bash
# Check container status
docker-compose ps

# Check logs
docker-compose logs -f app

# Test API
curl http://localhost:3000/api/dashboard
```

### Docker Commands Reference

```bash
# Stop the app
docker-compose down

# Restart
docker-compose restart

# View logs
docker-compose logs -f

# Rebuild after code changes
docker-compose up -d --build

# Reset database
docker exec -it cloudinfra-dashboard rm -f /app/data/cloudinfra.db
docker exec -it cloudinfra-dashboard npx prisma db push
docker exec -it cloudinfra-dashboard npx tsx prisma/seed.ts
```

### Data Persistence

Your SQLite database is stored in a Docker volume `cloudinfra-data`. It survives container restarts and recreation.

```bash
# Check volume
docker volume inspect cloudinfra-data

# Backup database
docker cp cloudinfra-dashboard:/app/data/cloudinfra.db ./backup.db

# Restore database
docker cp ./backup.db cloudinfra-dashboard:/app/data/cloudinfra.db
```

---

## Option B — Vercel + Supabase (Free, Best for Production)

### 🎯 Best For: Production deployment, global CDN, automatic scaling

> **Difficulty**: ⭐⭐ Intermediate | **Time**: 20 minutes | **Cost**: Free (generous tiers)

### Architecture

```
┌──────────────┐       ┌──────────────────┐
│   Vercel     │──────▶│    Supabase      │
│   (Frontend) │  API  │   (PostgreSQL)   │
│              │       │                  │
│ • Next.js    │       │ • 500MB free     │
│ • CDN        │       │ • Auto backups   │
│ • SSL        │       │ • REST API       │
│ • Analytics  │       │ • Dashboard UI   │
└──────────────┘       └──────────────────┘
```

### Step 1: Set Up Supabase Database (Free)

1. Go to [https://supabase.com](https://supabase.com) → **Start your project** (sign up with GitHub)
2. Click **"New Project"**
3. Fill in:
   - **Name**: `cloud-infra`
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Pick the closest to your users (e.g., `us-east-1`)
4. Click **"Create new project"** → Wait ~2 minutes for provisioning

### Step 2: Get Your Database URL

1. In Supabase Dashboard → **Settings** → **Database**
2. Scroll to **"Connection string"** → Select **"URI"** tab
3. Copy the connection string:
   ```
   postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
   ```
4. ⚠️ **Replace `[YOUR-PASSWORD]`** with your actual database password

### Step 3: Push Schema to Supabase

On your **local machine**:

```bash
# Navigate to your project
cd cloud-infra

# Set the Supabase database URL
export DATABASE_URL="postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-[region].pooler.supabase.com:6543/postgres"

# Update Prisma schema for PostgreSQL
# Change the datasource in prisma/schema.prisma:
#   provider = "sqlite"  →  provider = "postgresql"
#   url = env("DATABASE_URL")

# Generate Prisma client
npx prisma generate

# Push schema to Supabase
npx prisma db push

# Seed the database
npx tsx prisma/seed.ts
```

### Step 4: Create a Prisma Schema for PostgreSQL

Create `prisma/schema.postgresql.prisma` or edit the existing schema:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ... (all the same models - they work with both SQLite and PostgreSQL)
// Just remove any SQLite-specific features if used
```

> 💡 **Tip**: All 8 models (Service, AwsResource, Alert, Deployment, MetricSnapshot, TerraformState, TraceSpan, TeamMember) are database-agnostic. They work with both SQLite and PostgreSQL without changes.

### Step 5: Deploy to Vercel

1. Go to [https://vercel.com](https://vercel.com) → **Sign up with GitHub**
2. Click **"Add New..."** → **"Project"**
3. **Import your GitHub repository** (push your code to GitHub first)
   ```bash
   # On your local machine - create a .gitignore first
   echo "node_modules\n.next\ndb/*.db\n*.db\ndb/*.db-journal\n.env" > .gitignore
   
   # Init git and push
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/cloud-infra.git
   git push -u origin main
   ```
4. In Vercel import settings:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `.` (leave as is)
5. Click **"Environment Variables"** → Add these:

   | Key | Value |
   |-----|-------|
   | `DATABASE_URL` | Your Supabase connection string |
   | `NEXT_PUBLIC_APP_URL` | Your Vercel URL (e.g., `https://cloud-infra.vercel.app`) |
   | `NEXT_PUBLIC_APP_NAME` | `Cloud Infrastructure` |

6. Click **"Deploy"** → Wait ~2 minutes

### Step 6: Verify Deployment

```bash
# Test your deployed API
curl https://your-app.vercel.app/api/dashboard

# You should see JSON with dashboard stats
```

### Step 7: Set Up Supabase Connection Pooling (Recommended)

Vercel serverless functions can exhaust database connections. Supabase has built-in connection pooling:

1. Go to **Supabase Dashboard** → **Settings** → **Database**
2. Enable **"Use connection pooling"**
3. Use the **Pooler URL** (port 6543) instead of the direct URL (port 5432)

Your `DATABASE_URL` should use the pooler:
```
postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
```

---

## Option C — Vercel + Neon (Free PostgreSQL)

### 🎯 Best For: Serverless PostgreSQL, branching, auto-suspend

> **Difficulty**: ⭐⭐ Intermediate | **Time**: 15 minutes | **Cost**: Free

### Step 1: Create Neon Database

1. Go to [https://neon.tech](https://neon.tech) → **Sign up**
2. Click **"Create Project"**
3. Fill in:
   - **Name**: `cloud-infra`
   - **Region**: Pick closest to you
4. Copy the connection string from the dashboard

### Step 2: Push Schema

```bash
cd cloud-infra

# Set DATABASE_URL to your Neon connection string
export DATABASE_URL="postgresql://neondb_owner:[password]@ep-[name].[region].neon.tech/neondb?sslmode=require"

# Update prisma/schema.prisma: provider = "postgresql"
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

### Step 3: Deploy to Vercel

Same as Option B, Steps 5-7, but use the Neon `DATABASE_URL`.

> 💡 **Neon Advantage**: Auto-suspends after inactivity (saves resources). Scales compute automatically.

---

## Option D — Vercel + Turso (Free SQLite)

### 🎯 Best For: Staying with SQLite, edge-deployed database

> **Difficulty**: ⭐⭐ Intermediate | **Time**: 15 minutes | **Cost**: Free (9GB storage)

### Step 1: Create Turso Database

1. Go to [https://turso.tech](https://turso.tech) → **Sign up**
2. Install Turso CLI:
   ```bash
   curl -sSfL https://get.tur.so/install.sh | bash
   ```
3. Login & create database:
   ```bash
   turso auth login
   turso db create cloud-infra
   turso db show cloud-infra --url  # Copy this URL
   turso db tokens create cloud-infra  # Copy this auth token
   ```

### Step 2: Configure Prisma for Turso

Install the Turso Prisma adapter:
```bash
npm install @prisma/adapter-libsql @libsql/client
```

Update `prisma/schema.prisma`:
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

Set your `DATABASE_URL`:
```
libsql://cloud-infra-[org].turso.io?authToken=[your-token]
```

### Step 3: Push Schema & Seed

```bash
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

### Step 4: Deploy to Vercel

Same as Option B, Steps 5-7, using the Turso `DATABASE_URL`.

---

## Option E — Railway (All-in-One)

### 🎯 Best For: One-click deploy, database + app together

> **Difficulty**: ⭐⭐ Beginner | **Time**: 10 minutes | **Cost**: $5 free credit/month

### Step 1: Push to GitHub

```bash
cd cloud-infra
echo "node_modules\n.next\ndb/*.db\n*.db\ndb/*.db-journal\n.env" > .gitignore
git init && git add . && git commit -m "Deploy"
git remote add origin https://github.com/YOUR_USERNAME/cloud-infra.git
git push -u origin main
```

### Step 2: Deploy to Railway

1. Go to [https://railway.app](https://railway.app) → **Sign up with GitHub**
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Select your `cloud-infra` repository
4. Railway auto-detects the `railway.toml` config:
   ```toml
   [build]
   builder = "nixpacks"
   buildCommand = "npx prisma generate && npm run build"

   [deploy]
   startCommand = "node server.js"
   healthcheckPath = "/api/dashboard"
   ```
5. **Add a PostgreSQL database**:
   - Click **"New"** → **"Database"** → **"Add PostgreSQL"**
   - Railway creates it automatically
6. **Connect the database**:
   - Click on your app service → **"Variables"**
   - Find `DATABASE_URL` → It should be auto-connected by Railway
   - If not, set it manually from the database service's connection info
7. Railway auto-deploys. Wait ~3 minutes.

### Step 3: Seed the Database

1. Click on your app → **"Deployments"** tab
2. Click the latest deployment → **"Exec Shell"**
3. Run:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

### Step 4: Get Your URL

Railway gives you a public URL like:
```
https://cloud-infra-production.up.railway.app
```

---

## Option F — Fly.io

### 🎯 Best For: Docker-based deployment, persistent volumes

> **Difficulty**: ⭐⭐⭐ Advanced | **Time**: 15 minutes | **Cost**: Free tier available

### Step 1: Install Fly CLI

```bash
curl -L https://fly.io/install.sh | sh
```

### Step 2: Deploy

```bash
cd cloud-infra

# Login
fly auth login

# Launch (creates fly.toml, sets up Dockerfile deployment)
fly launch

# Answer prompts:
#   App name: cloud-infra
#   Region: Choose closest
#   PostgreSQL: Yes (adds free Postgres)
```

### Step 3: Set Environment & Deploy

```bash
# Set environment variables
fly secrets set DATABASE_URL="your-postgres-url"
fly secrets set NEXT_PUBLIC_APP_URL="https://cloud-infra.fly.dev"

# Deploy
fly deploy
```

### Step 4: Seed

```bash
# SSH into the running machine
fly ssh console

# Run seed
npx prisma db push
npx tsx prisma/seed.ts
```

---

## Post-Deployment Checklist

After deploying, verify everything works:

- [ ] **Homepage loads** — Visit your URL, dashboard should appear
- [ ] **Dark/Light theme** — Toggle works correctly
- [ ] **All 7 pages** — Dashboard, Services, Infrastructure, Alerts, Deployments, Terraform, Traces
- [ ] **API endpoints** — Test: `/api/dashboard`, `/api/services`, `/api/infrastructure`, `/api/alerts`, `/api/deployments`, `/api/team`, `/api/terraform`, `/api/traces`, `/api/metrics`
- [ ] **CRUD operations** — Try adding/editing/deleting a service
- [ ] **Interactive map** — World map with AWS regions renders
- [ ] **Live Activity Feed** — Events appear in the bottom-left panel
- [ ] **Command Palette** — Press `Cmd+K` / `Ctrl+K`
- [ ] **Keyboard Shortcuts** — Press `?` to see all shortcuts
- [ ] **Settings Panel** — Click gear icon, preferences persist
- [ ] **"Made by Ansh"** — Visible in sidebar footer and dashboard header
- [ ] **Mobile responsive** — Test on phone browser
- [ ] **Database persistence** — Data survives app restart

### Test All API Endpoints

```bash
# Replace YOUR_DOMAIN with your actual domain
BASE="https://YOUR_DOMAIN"

echo "Testing API endpoints..."
curl -s "$BASE/api/dashboard" | head -c 100 && echo " ✅ Dashboard"
curl -s "$BASE/api/services" | head -c 100 && echo " ✅ Services"
curl -s "$BASE/api/infrastructure" | head -c 100 && echo " ✅ Infrastructure"
curl -s "$BASE/api/alerts" | head -c 100 && echo " ✅ Alerts"
curl -s "$BASE/api/deployments" | head -c 100 && echo " ✅ Deployments"
curl -s "$BASE/api/team" | head -c 100 && echo " ✅ Team"
curl -s "$BASE/api/terraform" | head -c 100 && echo " ✅ Terraform"
curl -s "$BASE/api/traces" | head -c 100 && echo " ✅ Traces"
curl -s "$BASE/api/metrics" | head -c 100 && echo " ✅ Metrics"
```

---

## Custom Domain Setup

### On Vercel

1. Go to your project → **Settings** → **Domains**
2. Add your domain: `dashboard.yourdomain.com`
3. Update your DNS records:
   ```
   Type: CNAME
   Name: dashboard
   Value: cname.vercel-dns.com
   ```
4. Wait for DNS propagation (5-30 minutes)
5. Vercel auto-provisions SSL certificate

### On Railway

1. Go to your project → **Settings** → **Networking**
2. Add custom domain
3. Update DNS as instructed
4. Railway auto-provisions SSL via Let's Encrypt

### On Docker (with Nginx/Caddy)

Using Caddy (easiest):
```
# Caddyfile
dashboard.yourdomain.com {
    reverse_proxy localhost:3000
}
```

```bash
caddy run
```

---

## Troubleshooting

### Common Issues

#### 1. "Prisma Client not generated" Error
```bash
# Regenerate Prisma client
npx prisma generate
npx prisma db push
```

#### 2. Database Connection Errors on Vercel

Vercel serverless functions use IPv6. Ensure your database supports IPv6:
- **Supabase**: Use the pooler URL (port 6543)
- **Neon**: Already supports IPv6
- **Turso**: Edge-compatible by default

#### 3. Hydration Mismatch Errors
These are resolved in the codebase using the `mounted` state pattern. If you see them:
- Ensure `reactStrictMode: false` in `next.config.ts` ✅ (already set)
- Check that client components have `'use client'` directive

#### 4. Build Fails on Vercel

Ensure your `vercel.json` has the correct build command:
```json
{
  "buildCommand": "npx prisma generate && next build"
}
```

#### 5. "Page Not Found" After Deploy

Ensure:
- `output: "standalone"` is set in `next.config.ts` ✅ (already set)
- You're using `node server.js` as the start command
- All files are committed to Git

#### 6. Database is Empty After Deploy

You need to seed the database after deployment:
```bash
# Vercel: Use Vercel CLI
npx vercel env pull .env.local
npx tsx prisma/seed.ts

# Railway: Use shell exec
fly ssh console  # or Railway shell

# Docker:
docker exec -it cloudinfra-dashboard npx tsx prisma/seed.ts
```

#### 7. SQLite "Database is locked" Error
```bash
# For SQLite, ensure only one process accesses the DB
# In production, consider PostgreSQL instead
```

#### 8. Memory Issues on Vercel Free Tier

Vercel Hobby tier has 1024MB RAM per function. If you hit limits:
- Use `@prisma/adapter-libsql` with Turso (lighter than PostgreSQL)
- Optimize Prisma queries with `select` and `include` instead of fetching all fields

---

## 🏆 Recommended Deployment (Best Free Setup)

| Component | Provider | Free Tier | Setup Time |
|-----------|----------|-----------|------------|
| Frontend | **Vercel** | 100GB bandwidth, auto-SSL | 5 min |
| Database | **Supabase** | 500MB PostgreSQL, auto-backups | 5 min |
| Domain | **Freenom** / **your own** | Free subdomain / $10/year | 2 min |

### Quick Start (Vercel + Supabase):

```bash
# 1. Set up Supabase (web UI - 2 min)
# 2. Get connection string

# 3. On your machine:
export DATABASE_URL="postgresql://postgres...@supabase.com:6543/postgres"

# 4. Edit prisma/schema.prisma → change provider to "postgresql"
# 5. Push and seed:
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts

# 6. Push to GitHub
git add . && git commit -m "Production ready" && git push

# 7. Import on Vercel (web UI - 2 min)
# 8. Set DATABASE_URL env var on Vercel

# 9. Done! 🎉
```

---

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | ✅ Yes | `file:./db/custom.db` | Database connection string |
| `NEXT_PUBLIC_APP_URL` | Optional | `http://localhost:3000` | Public URL of your app |
| `NEXT_PUBLIC_APP_NAME` | Optional | `Cloud Infrastructure` | App display name |
| `NEXTAUTH_URL` | Optional | — | NextAuth base URL |
| `NEXTAUTH_SECRET` | Optional | — | NextAuth secret key |
| `GITHUB_ID` | Optional | — | GitHub OAuth App ID |
| `GITHUB_SECRET` | Optional | — | GitHub OAuth App Secret |

---

## Project Structure

```
cloud-infra/
├── prisma/
│   ├── schema.prisma          # Database schema (8 models)
│   └── seed.ts                # Seed data script
├── public/
│   ├── logo.svg               # Cloud Infrastructure logo
│   └── favicon.ico            # Multi-size favicon
├── src/
│   ├── app/
│   │   ├── page.tsx           # Main app (SPA with 7 views)
│   │   ├── layout.tsx         # Root layout
│   │   └── api/               # 9 API routes
│   │       ├── dashboard/route.ts
│   │       ├── services/route.ts
│   │       ├── infrastructure/route.ts
│   │       ├── alerts/route.ts
│   │       ├── deployments/route.ts
│   │       ├── team/route.ts
│   │       ├── terraform/route.ts
│   │       ├── traces/route.ts
│   │       └── metrics/route.ts
│   ├── components/
│   │   ├── dashboard/         # 7 page components
│   │   ├── ui/                # 55+ shadcn/ui components
│   │   ├── app-sidebar.tsx    # Navigation sidebar
│   │   ├── interactive-earth-map.tsx  # World map SVG
│   │   ├── command-palette.tsx        # Cmd+K search
│   │   ├── settings-panel.tsx         # Preferences panel
│   │   ├── notification-panel.tsx     # Alert notifications
│   │   ├── activity-feed.tsx          # Live event stream
│   │   ├── keyboard-shortcuts-overlay.tsx  # ? shortcuts
│   │   ├── quick-deploy.tsx           # Quick deploy action
│   │   ├── status-bar.tsx             # Bottom status bar
│   │   └── theme-toggle.tsx           # Dark/Light toggle
│   └── lib/
│       ├── db.ts               # Prisma client (production-ready)
│       └── store.ts            # Zustand state management
├── Dockerfile                  # Multi-stage Docker build
├── docker-compose.yml          # Docker Compose config
├── vercel.json                 # Vercel deployment config
├── railway.toml                # Railway deployment config
├── next.config.ts              # Next.js config
├── .env.example                # Environment template
├── package.json                # Dependencies & scripts
└── DEPLOYMENT.md               # This file 📖
```

---

> **Made by Ansh Sharma** | Cloud Infrastructure Dashboard v2.0
> 
> For issues, refer to the [Troubleshooting](#troubleshooting) section above.
