# Retrieva — dev ↔ prod workflow

**Golden rule: environments ≠ branches, and prod-only behaviour is CONFIG, not divergent code.**
`main` and `dev` run the *same code*; what differs between local-dev and prod is **environment
variables**, set by each environment's compose file. This keeps dev→prod merges conflict-free — nothing
"gets added to the prod version of the code"; it gets *enabled by prod config*.

## Branches

| Branch | Role | Deploys? |
|---|---|---|
| **`main`** | **the only deploy branch = PROD.** Push → CI builds the image → the CD pipelines auto-deploy (backend/crew → the Contabo box via Cloudflare Access SSH; frontend → Vercel). | ✅ prod |
| **`dev`** / `feat/*` / `fix/*` | working/integration branches for local development + testing. CI is `push:[main]`-only, so these **never deploy**. | ❌ (local only) |

**Flow:** branch from `main` → code → run locally against the shared-infra stack (`make retrieva-up`) →
open a PR to `main` → merge → the artifact auto-builds and auto-deploys to prod with **prod config
applied automatically**.

## Two environments, one image

| | **dev (local)** — Mac shared-infra | **prod** — Contabo box + Vercel |
|---|---|---|
| Compose | `docker-compose.shared.yml` (`make retrieva-up`) | `shared-infra/workloads/retrieva/docker-compose.prod.yml` (`make retrieva-prod-up`) |
| `NODE_ENV` | `development` | `production` |
| Frontend | local container | Vercel (`retrieva.kanmegne.com`) |
| Secrets | dev defaults (in-compose) | real, from `shared-infra/.env` (SOPS) |

## Prod-only hardening = env flags (the pattern)

Each of these is **one codebase**, flipped by the environment's compose — never a code fork:

| Concern | How it's gated | dev (local) | prod |
|---|---|---|---|
| **Rate limiting** | `RATE_LIMIT_DISABLED` / `AUTH_RATE_LIMIT_DISABLED` env + the global limiter's `skip` (`app.ts`) | `=true` → **off** (frictionless testing) | unset → **on** |
| **CORS** | `NODE_ENV` + `ALLOWED_ORIGINS` (`app.ts`) | permissive | strict, Vercel origin only |
| **Langfuse** | `RETRIEVA_LANGFUSE_*` keys | shared/dev project | Retrieva's own project ([ADR 0005](https://github.com/KanmegneTabouguie/shared-infra/blob/main/docs/adr/0005-langfuse-project-per-product.md)) |
| **Telemetry env** | `OTEL_RESOURCE_ATTRIBUTES` / `LANGFUSE_TRACING_ENVIRONMENT` | `…=local` | `…=prod` / `production` |

**To add a new prod-only behaviour:** gate it behind an env var in the code (default = the safe/off
value), enable it in the **prod** compose, and leave it off (or set the disable flag) in the **dev**
compose. Do **not** put different code on `main` vs `dev`.
