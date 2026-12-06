---
sidebar_position: 2
title: Solution Architecture
---

# Solution Architecture — Retrieva

> The **Solution Architecture Document**: how the whole system fits together, the non-functional
> targets, the threat model, and the decision log. This page **indexes** the detailed design docs
> (it does not duplicate them) and adds the cross-cutting views (C4, NFR, threats, ADR log).
> Owner: **SA/TL**. Reviewed at the architecture-spine + security gates.

## 1. Business context
Retrieva is a **DORA-compliance RAG platform**: vendor/contract documents → AI-generated DORA
gap-analysis report → conversational Q&A, with the ICT third-party **register modelled as a graph**
(the concentration graph). It is a real, fundable SaaS product, available publicly at
**retrieva.online**. It governs the third-party ICT risk of the insurance IS it serves.

## 2. C4 — Context (who/what it talks to)

```
                         ┌──────────────┐
            Analyst /    │              │   JWT auth (own login/register)
            Compliance ─▶│   Retrieva   │◀── no external IdP dependency
            user         │  (SPA + API) │
                         └──────┬───────┘
          ┌─────────────────────┼─────────────────────┐
          ▼                     ▼                      ▼
   AI platform (ai ns)     datastores (same ns)    observability
   LiteLLM gateway ──▶ EU  MongoDB (→Postgres       Langfuse (app traces)
   providers (governed)    RTV-45) · Redis/Valkey   Prometheus/Grafana
   Qdrant (vectors)        · Qdrant collection
   markitdown/docling      (per-tenant)
```
Trust boundary: Retrieva calls **only** the governed LiteLLM gateway + Qdrant + its own datastores +
Langfuse + the controller MinIO (media) — enforced by a **default-deny egress NetworkPolicy**
([security/data-protection](../security/data-protection), [llm-guardrails](../security/llm-guardrails)).

## 3. C4 — Container (the pieces)

The view below is **generated from code** — [`docs/diagrams/retrieva_container.py`](https://github.com/andrelair-platform/retrieva/blob/main/docs/diagrams/retrieva_container.py)
(mingrammer `diagrams` + Graphviz). Edit the `.py` and re-run to refresh — no hand-drawn drift.
It shows the **target** datastore (PostgreSQL, post-RTV-45) and Authentik SSO as *planned* (today the
backend uses its own JWT auth). [Full-resolution SVG →](/img/architecture/retrieva-container.svg)

[![Retrieva C4 container view](/img/architecture/retrieva-container.svg)](/img/architecture/retrieva-container.svg)

<details>
<summary>Text version</summary>

```
 edge: Vercel (frontend) · Cloudflare Tunnel → Contabo VPS (backend, api.retrieva.devandre.sbs)
   │  /api,/socket.io → backend   │  / → frontend
   ▼                              ▼
 retrieva-backend (Express 5, :3007)        retrieva-frontend (Next.js 16, :3000)
   ├─ RAG pipeline, auth (JWT), authz (RBAC + tenant)   runtime-injected API URL (env-agnostic image)
   ├─ MongoDB (app data; → PostgreSQL+Drizzle, RTV-45)
   ├─ Redis/Valkey (cache/queues)
   ├─ Qdrant (ai ns) — per-tenant vector collection
   └─ LiteLLM gateway (ai ns) — generation + embeddings (EU/governed)
```

</details>

Detail: [overview](./overview) · [rag-pipeline](./rag-pipeline) · [multi-tenancy](./multi-tenancy) ·
[concentration-graph](./concentration-graph) · [ai-infrastructure](./ai-infrastructure).

## 4. C4 — Deployment (how it runs)
Two paths, the **same env-agnostic image** (config injected at runtime, never baked):

- **Self-host / reference** — the whole stack (frontend, backend, Postgres, Qdrant, Redis) comes up
  with a **single `docker-compose up`**. This is the reproducible reference path used for local dev
  and self-hosting.
- **Managed** — frontend on **Vercel**; backend, crew & worker on the **shared-infra prod VPS**
  (Contabo) behind a **Cloudflare Tunnel** (API `api.retrieva.devandre.sbs`, app-JWT auth, CORS'd to the
  Vercel origin); **Postgres 17 / Qdrant / Redis shared on the VPS** (Tailscale-private). **CI builds+proves**
  the images (pushed to GHCR, cosign + SBOM); the VPS pulls + deploys them via Ansible over Tailscale.

Secrets are injected from the environment / the platform's secret store — never in the image.

## 5. Non-functional requirements (register)

| NFR | Target | How met / measured |
|---|---|---|
| Availability | Vercel frontend; VPS backend scales via Traefik-balanced replicas; shared Postgres/Redis on the box | health checks; single-box prod today (true HA = a later 2nd-node + Cloudflare LB project — see production.md) |
| Latency | RAG answer p95 reasonable for interactive Q&A | Langfuse trace timings; streaming responses |
| Scale / capacity | stateless frontend/backend scale out; shared datastores sized on the VPS (pgbouncer past ~6 tenants) | Traefik replica balancing; bigger Contabo tier; see [database-capacity](../deployment/database-capacity) |
| Durability / RPO | app data in shared Postgres 17; vectors in Qdrant (both on the VPS) | nightly age-encrypted `pg_dumpall` + Qdrant snapshot → R2 (3-2-1), monthly restore-drill |
| Security | JWT auth, RBAC+tenant isolation, PII stays EU-resident, secrets from the env/secret store | §6 threat model + [security/](../security/overview) |
| AI governance | generation/embeddings via LiteLLM only; EU residency; vision cost-gated | egress netpol + [llm-model-selection](./llm-model-selection); prod vision-spend watch |
| Observability | app traces + RED metrics + cost | Langfuse (dedicated project) + Prometheus/Grafana |
| Compliance | DORA register integrity; GDPR residency; RGAA accessibility | [dora-tprm-domain-model](./dora-tprm-domain-model) |

## 6. Threat model (STRIDE → mitigation — summary)

> The **full** threat model — assets, actors, trust boundaries, per-boundary STRIDE and the testable
> **security acceptance criteria** — is [security/threat-model](../security/threat-model). Summary:

| Threat | Representative mitigation (see the full model for all) |
|---|---|
| **Spoofing** | hybrid auth (short access JWT + revocable rotating refresh with reuse-detection), algorithm-pinned; HttpOnly+SameSite cookies + strict CSP; per-IP login limit + account lockout + optional TOTP MFA |
| **Tampering** | parameterised queries (no SQLi); org/entity scope ANDed into every query (cross-org **and** cross-branch isolation, live-proven); append-only audit log |
| **Repudiation** | append-only `audit_log` + decision `action_audit` with HUMAN/SERVICE attribution; Langfuse trace per LLM call (user/session/org-tagged) |
| **Information disclosure** | deny-by-default egress → LiteLLM gateway only (EU/governed); SSRF allow-list + DNS-pin; secrets from SOPS+age, never logged; non-superuser DB role |
| **DoS** | per-user **and** per-org rate limits, body/upload caps, outbound timeouts + circuit breaker, jittered retries + DLQ; LLM cost contained (per-org limit now, per-tenant gateway budgets designed) |
| **Elevation of privilege** | capability-gated `can()` + SoD; `ENTITY_ISOLATION_MODE` boot guard (prod won't start unless `enforce`) |
| **Prompt injection / agentic abuse** | input guardrails (injection + moderation pre-checks); **HITL** — AI drafts, a human signs any regulatory decision; webhook/create idempotency |

## 7. ADR decision log (the *why*)

| ADR | Decision | Status | Owner |
|---|---|---|---|
| [dora-tprm-domain-model](./dora-tprm-domain-model) | the graph **IS** the DORA register (arrangement-centric) | Accepted | SA |
| [datastore-postgresql](./datastore-postgresql) | MongoDB → **PostgreSQL + Drizzle** (recursive-CTE concentration query stays typed) — RTV-45 | Accepted (pending impl) | SA/DBA |
| [authorization-model](./authorization-model) | hierarchical RBAC + domain roles + SoD (supersedes ad-hoc) — RTV-51→56 | Accepted (pending impl) | SA/SEC |
| [llm-model-selection](./llm-model-selection) | tiered models via LiteLLM; EU/governed for prod | Accepted | SA |
| [semantic-chunking](./semantic-chunking) | semantic chunking for retrieval quality | Accepted | SA |
| [multimodal-ingestion](./multimodal-ingestion) | Docling/VLM figure captioning, cost-gated (RTV-14) | Accepted | SA |
| [prompt-management](./prompt-management) | Langfuse label-routed prompts, Git fallback | Accepted | SA |
| deployment | one env-agnostic image → self-host via `docker-compose`, or managed = Vercel (frontend) + the shared-infra Contabo VPS behind a Cloudflare Tunnel (backend/crew/worker + shared Postgres/Qdrant/Redis) | Accepted | DO/SA |
| identity | Retrieva ships its **own JWT auth** (no external IdP dependency) | Accepted | SA/SEC |
| ADR-AGENT-01 ([agentic-assessment-orchestrator](./agentic-assessment-orchestrator) §8) | deterministic LangGraph supervisor + a **CrewAI crew over A2A**, human-gated (Path A — amends RTV-76, keeps determinism) — RTV-77 | Accepted | SA/TL |
| ADR-AGENT-02 ([agentic-assessment-orchestrator](./agentic-assessment-orchestrator) §8) | A2A libs: **`crewai[a2a]`/`a2a-sdk`** (crew server) + **`@a2a-js/sdk`** (supervisor client), Spec v1.0 — RTV-79 | Accepted | SA/TL |
| ADR-AGENT-03 ([agentops-hitl-workspace](./agentops-hitl-workspace) §7) | **AgentOps HITL frontend** — first-class Approval Center, separated run/approval state machines, socket.io transport, backend-owned resume — RTV-84 | Accepted | SA/TL |

## 8. Risks / trade-offs
- **Backend + frontend released together** keeps the two images version-consistent; the cost is no
  independent frontend-only release.
- **Self-managed datastores on the VPS** (shared Postgres/Qdrant/Redis) trade provider-run HA for
  sovereignty + cost; the 3-2-1 backup drill is the durability answer, and HA is a later 2nd-node project.
- The **env-agnostic image** keeps the self-host (`docker-compose`) and managed (Vercel frontend +
  Contabo VPS backend) paths running the exact same artifact — no config baked in.

## 9. Evolution roadmap
Authz redesign (RTV-51→56) → datastore HA. See the Retrieva board (#2).
