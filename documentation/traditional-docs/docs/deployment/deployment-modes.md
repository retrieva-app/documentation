---
sidebar_position: 0
---

# Deployment modes — managed & self-hosted

Retrieva ships in **two deployment modes, produced from one artifact and distinguished only by
configuration — never a code fork.** This is the sovereignty principle ([Clause 4](../product-principles#clause-4--sovereignty--self-hostable-by-design))
made operational, and the durable decision is recorded in
[ADR-0008](https://github.com/retrieva-app/retrieva-backend/blob/main/docs/adr/0008-deployment-modes-managed-and-self-hosted.md).

:::info One image, two modes
The managed and self-hosted deployments run the **same env-agnostic image** (the one CI builds and Kargo
promotes dev→prod — no baked `NEXT_PUBLIC_*`, config read at runtime). There is **no build flag, edition,
or feature fork** — only which gateway + data stores the container points at.
:::

## The two modes at a glance

| | **Mode A — Managed SaaS** | **Mode B — Self-hosted (sovereign)** |
|---|---|---|
| **Who operates it** | Retrieva | The customer |
| **Where it runs** | Retrieva's EU-region hosting | The customer's own infra (laptop → their Kubernetes → an EU cloud account they own) |
| **Data of record** | In Retrieva's EU stores | In the customer's **own** Postgres / Qdrant / object store |
| **Inference** | Managed EU model via the gateway | Swappable: managed EU, EU provider, or **fully local / air-gapped** |
| **Ops burden on customer** | Zero | They run + back up the stack |
| **Best for** | Lean teams wanting zero-ops, fast start | Entities whose policy requires data to stay on infrastructure they control |

Multi-tenant isolation (entity / workspace data-layer scoping) is **identical in both modes** — see
[Multi-tenancy](../architecture/multi-tenancy). Mode A's tenancy is not a special code path.

## Mode A — Managed SaaS (Retrieva-operated)

Retrieva runs the artifact as a hosted service in the EU; the customer gets zero-ops onboarding. The
reference managed target is **Vercel** (frontend) + the **shared-infra prod VPS** (a Contabo box in
EU/Nuremberg) for **backend, crew & worker**, with **Postgres 17 / Qdrant / Redis shared on the VPS**.
Public traffic reaches the backend as `internet → Cloudflare Tunnel → Traefik → container` (API at
`api.retrieva.devandre.sbs`, app-JWT auth, CORS'd to the Vercel origin); the private data layer is
Tailscale-only. (Planned infra — see shared-infra `docs/production.md`.)

:::warning Honest scope — the commercial wrapper is deferred
The *technical capability* to operate Retrieva as a managed service exists today. The **commercial SaaS
wrapper** — self-serve signup, metering/billing, automated tenant provisioning, and a published SLA — is
a **separate, not-yet-built** layer (per ADR-0008 *Status*). Don't pitch a turnkey self-serve SaaS yet;
do pitch "we can host it for you in the EU."
:::

## Mode B — Self-hosted (customer-operated, sovereign)

The customer runs the *same* containers — Express API, Next.js BFF, PostgreSQL, Qdrant, Redis, and an
optional S3-compatible object store — on infrastructure they own. The **one-command compose stack is the
reference self-host path** (see [Docker deployment](./docker)); the same image also runs on the
customer's Kubernetes or an EU cloud account they control.

### What stays sovereign

The **data of record lives in stores the customer provisions** — EU residency / self-hosting is a
*deployment choice*, not a capability gated in code:

| Data | Store | How it's wired |
|---|---|---|
| Relational system of record (arrangements, register, decisions) | **PostgreSQL** | `DATABASE_URL`, read **at call time, never baked** — the pool errors if unset |
| Per-arrangement evidence vectors (RAG) | **Qdrant** | the customer's Qdrant endpoint |
| Source documents (DORA retention) | **S3-compatible object store** | selected from env (R2 → DO Spaces); **gracefully no-ops when neither is set** |
| Async jobs (audits, reminders) | **Redis / BullMQ** | the customer's Redis |

### Inference is a swappable boundary

The app carries **no per-provider SDK** — it talks to one OpenAI-compatible gateway endpoint. A
self-hosted customer can point inference wherever their policy allows, with **no code change**:

| Knob | Default | Sovereign / local option |
|---|---|---|
| Chat model endpoint | gateway (`LITELLM_BASE_URL`) → managed EU model | re-point at an EU-sovereign provider or a **local** gateway |
| Embeddings | **self-hosted Ollama** (`EMBEDDING_PROVIDER=ollama`, `OLLAMA_BASE_URL`) | already local by default; Azure/OpenAI paths are opt-in |

See [LLM model selection](../architecture/llm-model-selection) and [Embeddings](./embeddings) for detail.

### Air-gapped / no-egress profile

Because both chat *and* embeddings can be pinned local, Retrieva supports a **no-egress profile**:
deterministic compliance rules + local models + local storage, zero external calls. This is the
differentiator a US-headquartered, SaaS-only incumbent structurally cannot match.

:::note Honest scope — "self-hostable" ≠ "everything local by default"
Out of the box the gateway routes chat to a **managed EU model** for answer quality (local models
underperform frontier models on nuanced Art. 28–30 reasoning). The point is the operator **can** pin
inference EU-sovereign or fully local, and the **sensitive data of record is self-hosted either way**.
That optionality — app + data sovereign, inference swappable to sovereign — is the moat.
:::

## Choosing a mode

- **Pick Mode A** if you want to be live fast with no infrastructure to run, and EU-region hosting by
  Retrieva satisfies your residency requirement.
- **Pick Mode B** if policy requires the DORA register (a sensitive map of your ICT dependencies) to stay
  on infrastructure you control, or if you need an air-gapped / no-egress deployment.

Either way it's the **same product** — you can start on Mode A and move to Mode B later without a
migration to a different edition, because it's one artifact.

## Related

- [Product principles → Clause 4](../product-principles#clause-4--sovereignty--self-hostable-by-design) — the sovereignty principle
- [ADR-0008 — Deployment modes](https://github.com/retrieva-app/retrieva-backend/blob/main/docs/adr/0008-deployment-modes-managed-and-self-hosted.md) — the decision + rejected alternatives
- [Docker deployment](./docker) — the one-command self-host run
- [Environment variables](./environment-variables) — the full config reference
- [Multi-tenancy](../architecture/multi-tenancy) — tenant isolation (mode-independent)
