# Retrieva

[![Deploy Docs](https://github.com/retrieva-app/documentation/actions/workflows/docs.yml/badge.svg)](https://github.com/retrieva-app/documentation/actions/workflows/docs.yml)
[![Docs](https://img.shields.io/badge/docs-live-brightgreen)](https://retrieva-app.github.io/documentation/)
[![User Guide](https://img.shields.io/badge/user%20guide-playbook-22d3ee)](https://retrieva-app.github.io/documentation/guide)

> **Retrieva** turns the ICT contracts and vendor evidence a financial entity already holds into an
> audit-ready **Register of Information** and defensible **DORA** gap analysis — **without ever
> connecting into your systems**. Its spine is an **agentic, human-gated** assessment workflow over a
> live register: the AI drafts the analysis, a human decides, and every decision lands in an auditable
> trail.

**📖 Docs:** <https://retrieva-app.github.io/documentation/> · **🧭 User Guide (Playbook):**
<https://retrieva-app.github.io/documentation/guide>

---

## What this repository is

This is the **umbrella repo** for Retrieva. It does two jobs:

1. **Runs the whole app locally** — the root `docker-compose.yml` orchestrates all three Retrieva
   services in one command (for reviewers/evaluators), and `docker-compose.shared.yml` runs them
   against a shared-infra stack (for day-to-day development).
2. **Houses all documentation** — the published docs site, the end-user playbook, the agent
   knowledge base and the sprint history, all under [`documentation/`](documentation/).

The application source lives in three **sibling repos** (cloned alongside this one; they're
git-ignored here):

| Repo | Role | Stack |
|---|---|---|
| [`retrieva`](https://github.com/retrieva-app/retrieva) | Frontend (+ its own docs) | Next.js 16 |
| [`retrieva-backend`](https://github.com/retrieva-app/retrieva-backend) | API + A2A supervisor (crew client) | Express 5 · Drizzle · PostgreSQL |
| [`retrieva-assessment-crew`](https://github.com/retrieva-app/retrieva-assessment-crew) | The DORA assessment crew | Python · CrewAI (A2A) |

---

## Table of contents

- [Run the whole app locally](#run-the-whole-app-locally)
  - [Option A — standalone (reviewers)](#option-a--standalone-reviewers)
  - [Option B — shared-infra (development)](#option-b--shared-infra-development)
- [Dev ↔ prod workflow](#dev--prod-workflow)
- [Documentation](#documentation)
- [Repository structure](#repository-structure)
- [Deployment](#deployment)

---

## Run the whole app locally

**Prerequisites:** Docker Desktop (or Engine + Compose v2), ~8 GB free disk, ~6 GB free RAM, and the
three sibling repos cloned next to this one:

```bash
# clone the umbrella repo + the three service repos side by side
git clone https://github.com/retrieva-app/documentation.git retrieva-app
cd retrieva-app
git clone https://github.com/retrieva-app/retrieva.git
git clone https://github.com/retrieva-app/retrieva-backend.git
git clone https://github.com/retrieva-app/retrieva-assessment-crew.git
```

### Option A — standalone (reviewers)

One command, from this directory. Brings up Postgres, Redis, Qdrant, a local Ollama embeddings
sidecar (`bge-m3`), the backend (auto-applies migrations + seeds the DORA knowledge base), the
assessment crew, and the frontend.

```bash
# set your LLM key (Anthropic / Claude) — embeddings stay local & keyless
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env

docker compose up            # first run pulls the embedding model (~2–3 GB)
# then open http://localhost:3000
```

The backend talks to Anthropic's OpenAI-compatible endpoint; the crew uses CrewAI/LiteLLM native
`anthropic/<model>` routing. Embeddings run locally on the Ollama `bge-m3` sidecar (Anthropic has no
embeddings API).

```bash
docker compose logs -f backend crew     # follow the agents
docker compose down -v                  # stop + wipe volumes
```

### Option B — shared-infra (development)

`docker-compose.shared.yml` runs **only the Retrieva apps** and reuses the shared-infra
Postgres/Qdrant/Redis/LiteLLM (same service names on the external `shared-infra-net`). Driven from the
shared-infra Makefile:

```bash
make retrieva-up     # = docker compose --env-file ../shared-infra/.env -f docker-compose.shared.yml up -d
```

Credentials (`LITELLM_MASTER_KEY`, `RESEND_*`, `R2_*`, …) come from the shared-infra `.env`.

---

## Dev ↔ prod workflow

See **[`DEVELOPMENT.md`](DEVELOPMENT.md)** for the full model. The golden rule:

> **Environments ≠ branches, and prod-only behaviour is CONFIG, not divergent code.** `main` and `dev`
> run the *same code*; what differs between local-dev and prod is **environment variables** set by each
> environment's compose file.

- **`main`** — the only deploy branch (= prod). Push → CI builds the image → CD auto-deploys
  (backend/crew → the Contabo box via Cloudflare Access SSH; frontend → Vercel).
- **`dev` / `feat/*` / `fix/*`** — working branches; CI is `push:[main]`-only, so they never deploy.

---

## Documentation

All docs live under **[`documentation/`](documentation/)** (see
[`documentation/README.md`](documentation/README.md) for the detail). Three surfaces:

| Path | What it is | Published? |
|---|---|---|
| `documentation/traditional-docs/` | The **Docusaurus site** — technical docs, API reference, and the end-user **User Guide / Playbook** | ✅ → GitHub Pages |
| `documentation/openwiki/` | The **agent knowledge base** (OpenWiki / OKF v0.2) over the frontend + crew | — |
| `documentation/bmad/` | **BMAD** sprint stories (product build history) | — |

The published site separates the audiences into two docs instances:

- **Documentation** (technical) — <https://retrieva-app.github.io/documentation/>
- **User Guide / Playbook** (end users & org admins) — <https://retrieva-app.github.io/documentation/guide>

To work on the site locally:

```bash
cd documentation/traditional-docs
npm install
npm start            # http://localhost:3000/documentation/
npm run build        # builds EN + FR; fails on any broken internal link
```

---

## Repository structure

```
retrieva-app/                      # this repo (remote: retrieva-app/documentation)
├── docker-compose.yml             # full local stack — orchestrates the 3 sibling repos (standalone)
├── docker-compose.shared.yml      # apps only, against shared-infra (dev)
├── DEVELOPMENT.md                 # dev ↔ prod workflow
├── documentation/                 # ALL documentation
│   ├── traditional-docs/          #   Docusaurus site (deploys to GitHub Pages)
│   │   ├── docs/                   #     technical docs + API reference
│   │   ├── user-guide/            #     the end-user Playbook (/guide)
│   │   ├── i18n/fr/               #     French translations
│   │   ├── sidebars.ts            #     technical + API sidebars
│   │   ├── sidebars-guide.ts      #     User Guide sidebar
│   │   └── docusaurus.config.ts   #     site config (both docs instances, i18n, navbar, footer)
│   ├── openwiki/                  #   agent knowledge base (OKF v0.2)
│   └── bmad/stories/             #   BMAD sprint stories
├── .github/workflows/docs.yml     # Deploy Docs → GitHub Pages (on push to main)
└── (retrieva/ · retrieva-backend/ · retrieva-assessment-crew/  — sibling repos, git-ignored)
```

---

## Deployment

**Docs** deploy automatically: [`.github/workflows/docs.yml`](.github/workflows/docs.yml) (*Deploy
Docs*) builds `documentation/traditional-docs` (Node 20) on every push to `main` and publishes to
GitHub Pages — Actions-based, no `gh-pages` branch. (Don't run `docusaurus deploy`; it's the wrong
method here.)

**App** deploys from the sibling repos' own CI on push to their `main` (backend/crew → the Contabo
box; frontend → Vercel) — see [`DEVELOPMENT.md`](DEVELOPMENT.md).
