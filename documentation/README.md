# Retrieva — Documentation

[![Deploy Docs](https://github.com/retrieva-app/documentation/actions/workflows/docs.yml/badge.svg)](https://github.com/retrieva-app/documentation/actions/workflows/docs.yml)
[![Docs](https://img.shields.io/badge/docs-live-brightgreen)](https://retrieva-app.github.io/documentation/)
[![Built with Docusaurus](https://img.shields.io/badge/built%20with-Docusaurus-3ECC5F)](https://docusaurus.io/)

> The documentation home for **Retrieva** — the agentic, human-gated platform for managing **DORA**
> third-party ICT risk. This repo holds everything written *about* Retrieva: the published docs site,
> the end-user playbook, the agent knowledge base, and the sprint/story history.

**📖 Live site:** **<https://retrieva-app.github.io/documentation/>**
**🧭 User Guide (Playbook):** **<https://retrieva-app.github.io/documentation/guide>**

---

## Table of contents

- [What's in this repo](#whats-in-this-repo)
- [The published site (`traditional-docs`)](#the-published-site-traditional-docs)
  - [Two documentation surfaces](#two-documentation-surfaces)
  - [Run it locally](#run-it-locally)
  - [Build & preview](#build--preview)
  - [Deployment](#deployment)
- [Editing the docs](#editing-the-docs)
  - [Add or change a page](#add-or-change-a-page)
  - [The User Guide / Playbook](#the-user-guide--playbook)
  - [Internationalisation (EN / FR)](#internationalisation-en--fr)
  - [Diagrams](#diagrams)
- [OpenWiki — the agent knowledge base](#openwiki--the-agent-knowledge-base)
- [BMAD — sprint stories](#bmad--sprint-stories)
- [Repository structure](#repository-structure)
- [Conventions](#conventions)

---

## What's in this repo

This directory holds **all of Retrieva's documentation** — no application code (that's in the sibling
repos [`retrieva`](https://github.com/retrieva-app/retrieva),
[`retrieva-backend`](https://github.com/retrieva-app/retrieva-backend) and
[`retrieva-assessment-crew`](https://github.com/retrieva-app/retrieva-assessment-crew); the repo root
also carries the full-stack `docker-compose.yml` — see the [root README](../README.md)). It holds
three distinct surfaces:

| Directory | What it is | Audience |
|---|---|---|
| **`traditional-docs/`** | The **published Docusaurus site** — technical docs, API reference, and the end-user **User Guide / Playbook**. This is what deploys to GitHub Pages. | Everyone (engineers *and* end users) |
| **`openwiki/`** | The **agent knowledge base** (OpenWiki / OKF v0.2) — a searchable, linkable, auto-refreshed wiki over the frontend + crew codebases, used by AI agents working on Retrieva. | AI agents & maintainers |
| **`bmad/`** | **BMAD sprint stories** — the authored story files that drove each milestone of the build. | Product history / maintainers |

---

## The published site (`traditional-docs`)

A [Docusaurus 3](https://docusaurus.io/) static site served at
`https://retrieva-app.github.io/documentation/` (base path `/documentation/`, locales **en** + **fr**).

### Two documentation surfaces

The site deliberately separates the technical docs from the end-user guide — two independent
Docusaurus docs instances, each with its own navbar entry and sidebar:

| Surface | Served at | For | Source |
|---|---|---|---|
| **Documentation** (technical) | `/documentation/` | engineers — architecture, backend, frontend, security, deployment | `traditional-docs/docs/` |
| **API Reference** | `/documentation/api/…` | API consumers (points at the live OpenAPI at `/api-docs`) | `traditional-docs/docs/api/` |
| **User Guide (Playbook)** | `/documentation/guide` | **end users & org admins** — task-oriented, plain language | `traditional-docs/user-guide/` |

> The User Guide is discoverable from the navbar tab, the home-page callout, the footer, and from a
> **Help & Playbook** link inside the Retrieva app itself.

### Run it locally

```bash
cd traditional-docs
npm install
npm start            # dev server with hot reload → http://localhost:3000/documentation/
```

### Build & preview

```bash
cd traditional-docs
npm run build        # production build of BOTH locales; fails on any broken internal link
npm run serve        # serve the built site → http://localhost:3000/documentation/
npm run typecheck    # tsc
```

`npm run build` is the gate: `onBrokenLinks: 'throw'` means a dead internal link fails the build (and
therefore the deploy), so always build before pushing.

### Deployment

**Automatic.** GitHub Pages is served via a GitHub Actions workflow
([`.github/workflows/docs.yml`](../.github/workflows/docs.yml), *Deploy Docs*, at the repo root). On every push to `main`
that touches the docs, it builds `traditional-docs` (Node 20) and publishes the artifact to Pages.
No manual step, no `gh-pages` branch.

> ⚠️ Do **not** run `npm run deploy` (the `docusaurus deploy` / gh-pages command). Pages here is
> **Actions-based**, not branch-based — that command is the wrong method and will fail. Just push to
> `main` and let the workflow deploy.

---

## Editing the docs

### Add or change a page

1. Add a Markdown file under `traditional-docs/docs/<section>/` (technical) or
   `traditional-docs/user-guide/<section>/` (user guide).
2. Register it in the matching sidebar — `traditional-docs/sidebars.ts` (technical + API) or
   `traditional-docs/sidebars-guide.ts` (user guide). Pages not listed in a sidebar are invisible in
   the nav.
3. `npm run build` to validate links, then push — the workflow deploys it.

### The User Guide / Playbook

The end-user playbook is a **second docs instance** wired in `docusaurus.config.ts`
(`plugins → @docusaurus/plugin-content-docs`, `id: 'guide'`, `routeBasePath: 'guide'`,
`sidebarPath: './sidebars-guide.ts'`). Its pages live in `traditional-docs/user-guide/`:

```
user-guide/
  welcome.md                         # slug: / → /documentation/guide
  organisations/                     # getting set up · roles & separation of duties
  users/                             # find your role — start here
  workflows/                         # onboard → assess → approve → govern → report
  reference/                         # glossary, statuses & FAQ
```

> The site uses `trailingSlash: false`, so the guide home is `/documentation/guide` (no trailing
> slash — the slashed form 404s). Keep that in mind for any hardcoded links.

### Internationalisation (EN / FR)

The site builds **English** and **French** (`i18n: { locales: ['en', 'fr'] }`). French translations
live under `traditional-docs/i18n/fr/`. A page without a French copy **falls back to English** under
`/fr/`, so untranslated pages still render — translate incrementally.

### Diagrams

- **Mermaid** — fenced ` ```mermaid ` blocks render as diagrams (`@docusaurus/theme-mermaid` is
  enabled). MDX gotcha: literal `{…}` in prose is parsed as JSX — use code/backticks or HTML entities.
- **Generated diagrams** — see `traditional-docs/diagrams/` for the diagram sources.

---

## OpenWiki — the agent knowledge base

`openwiki/` is an **OpenWiki (OKF v0.2)** knowledge base: one searchable, linkable, visualizable,
auto-refreshed wiki over Retrieva's frontend (Next.js BFF) and the CrewAI assessment crew, tied to
the backend wiki via a shared workspace. It is written for **AI agents** working on the codebase
(and maintainers), not for the public site. Entry points: `openwiki/index.md`,
`openwiki/workspace.md`, `openwiki/INSTRUCTIONS.md`.

## BMAD — sprint stories

`bmad/stories/` holds the **BMAD** story files (one directory per milestone — e.g.
`dora-tprm-domain`, `agentic-assessment-crew`, `authz-redesign`, `backend-split-ts`) that drove each
sprint of the build. They're the authored product history; they don't deploy anywhere.

---

## Repository structure

```
documentation/                 # this directory
├── README.md                  # you are here
├── traditional-docs/          # the published Docusaurus site (deploys to GitHub Pages)
│   ├── docs/                   #   technical docs + API reference
│   ├── user-guide/            #   the end-user Playbook (second docs instance, /guide)
│   ├── diagrams/              #   diagram sources
│   ├── i18n/fr/               #   French translations
│   ├── src/                   #   theme / custom CSS
│   ├── static/                #   images & static assets
│   ├── sidebars.ts            #   technical + API sidebars
│   ├── sidebars-guide.ts      #   User Guide sidebar
│   └── docusaurus.config.ts   #   site config (both docs instances, i18n, navbar, footer)
├── openwiki/                  # agent knowledge base (OKF v0.2)
└── bmad/stories/             # BMAD sprint stories

# (the Deploy Docs workflow lives one level up, at the repo root: ../.github/workflows/docs.yml)
```

## Conventions

- **Docs live with the published site in `traditional-docs/`.** Only edit pages there; `openwiki/`
  and `bmad/` are not part of the published site.
- **Always `npm run build` before pushing** — broken internal links fail the build (and the deploy).
- **Register new pages in the correct sidebar** or they won't appear in the nav.
- **Keep the User Guide plain-language and task-oriented** — it's for people who *use* Retrieva, not
  people who build it. Technical detail belongs in `docs/`.
- **Let CI deploy** — push to `main`; never run the gh-pages `deploy` command.
