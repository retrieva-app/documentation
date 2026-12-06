---
sidebar_position: 5
---

# Product release and promotion

Retrieva is one product delivered by three independently built components:

| Component | Source repository | Runtime | Release artifact |
|---|---|---|---|
| Backend | `retrieva-backend` | Node.js/Express | `retrieva-backend:<sha>` |
| Frontend | `retrieva-frontend` | Next.js | `retrieva-frontend:<sha>` |
| Assessment crew | `retrieva-assessment-crew` | Python/CrewAI A2A server | `retrieva-assessment-crew:<sha>` |

Separate repositories do not create separate product releases. A release is the exact set of three
image versions that are known to work together.

## How it ships

- **CI** builds, tests and signs each image (cosign + SBOM) and pushes it to **GHCR** with an
  immutable commit-SHA tag.
- **Deployment** uses the **same env-agnostic images** on either path:
  - **Self-host / reference** — the whole stack comes up with a single `docker-compose up`.
  - **Managed** — frontend on **Vercel**; backend, assessment crew & worker on the **shared-infra prod
    VPS** (Contabo) behind a **Cloudflare Tunnel** (API `api.retrieva.devandre.sbs`, app-JWT auth);
    **Postgres 17 / Qdrant / Redis shared on the VPS** (Tailscale-private). Deploy = Ansible pulls the
    GHCR images to the box over Tailscale (no SSH-to-server).

Config is injected at runtime (environment variables / the platform's secret store), never baked into
the image — so the same artifact runs in dev and in prod.

## Release as a set (not component-by-component)

Each component has its own build, dependencies and failure modes, so they are **verified
individually** in dev first — the backend health + governed LLM path, the frontend HTTP health, the
crew health + its `assess-arrangement` A2A Agent Card skill.

A **product release** then binds one verified version of every component into a single candidate and
checks that the combination works together before it is promoted. The cross-component smoke asserts:

1. backend `/health` returns HTTP 200;
2. frontend `/` returns HTTP 200;
3. crew `/healthz` returns HTTP 200;
4. the crew Agent Card advertises `assess-arrangement`;
5. an A2A JSON-RPC `message/send` returns the expected contract version and the safe
   `insufficient_evidence` verdict.

The A2A test deliberately supplies zero clauses: it exercises networking, service routing, the A2A
transport and the shared response contract without invoking an LLM or creating persistent domain
state. This is the protection against the assessment crew — or any other component — being forgotten
during a promotion.

## Rollback

Rollback is a change to the released image set, not a live hot-edit: re-release the previous
known-good set of three SHAs. If only one component is defective, pin it back to its previous verified
version while keeping the known-good versions of the other two, then re-verify the combination.
