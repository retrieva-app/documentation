# Threat model (assets · actors · trust boundaries · STRIDE · acceptance criteria)

> The authoritative security design for Retrieva. Supersedes the STRIDE-lite summary in
> [solution-architecture §6](../architecture/solution-architecture). Grounded in the shipped code —
> each control links to where it lives. Reviewed at the **security-review gate** (BC03 cert evidence).

**Method:** identify what we protect (assets), who touches it (actors/trust levels), where trust changes
(boundaries), then walk **STRIDE** at each boundary → control → residual risk, and close with **testable
acceptance criteria**. Scope = the Retrieva product (frontend + backend + crew + datastores); the
host/platform (Contabo VPS, Cloudflare Tunnel/Access, Tailscale) is covered by
[shared-infra `production.md`](https://github.com/KanmegneTabouguie/shared-infra/blob/main/docs/production.md).

## 1. Assets (what we protect, ranked)

| # | Asset | Why it matters | Sensitivity |
|---|---|---|---|
| A1 | **The DORA Register / arrangement graph** (legal entities × functions × providers × ICT services) | a sensitive map of a financial entity's ICT dependencies; its leak is itself a concentration/residency risk | **Critical** |
| A2 | **Evidence** (uploaded contracts/SOC2/ISMS + their vectors in Qdrant) | confidential third-party + customer documents | **Critical** |
| A3 | **Formal risk/compliance decisions + the audit trail** | regulatory accountability ("who decided this?") — must be attributable + tamper-evident | **Critical** |
| A4 | **Tenant isolation integrity** | one customer must never see/alter another's data | **Critical** |
| A5 | **User credentials & sessions** | account takeover → everything above | **High** |
| A6 | **Secrets** (JWT keys, DB creds, LLM/gateway keys, encryption key, Stripe secret) | master keys to the system | **High** |
| A7 | **LLM budget / compute** | runaway spend = cost-DoS across tenants | **High** |
| A8 | **The agentic decision pipeline integrity** | an AI output must never silently become an authoritative regulatory decision | **High** |

## 2. Actors & trust levels

| Actor | Trust | Reaches |
|---|---|---|
| Anonymous internet | untrusted | public marketing, login/register, token-gated vendor forms (`/q`, `/v`) |
| **Authenticated user** (capability-map roles: admins `group_admin`·`entity_admin`; makers `analyst`·`procurement`; checkers `ict_risk_officer`·`legal`·`security_officer`·`dpo`·`business_owner`; group oversight `group_risk`·`group_compliance`; read-only `auditor`·`viewer`) | tenant-scoped | their org's data, gated by capability + entity/workspace scope |
| **Platform admin** (`platform_admin`) | SaaS operator, allow-all | short-circuits `can()` to allow-all across tenants — the app-level superuser (distinct from the infra *Platform operator* below) |
| **Vendor** (token holder) | single-purpose | one questionnaire / evidence upload via an opaque expiring token — no account |
| **M2M service principal** (ADR-0004) — *kept, dormant* | scoped machine | OIDC `requirePrincipal` mechanism (staff OR machine; never promoted to `req.user`; SoD-barred from approvals), **backing the in-scope reportability routes**. Its former consumer (**software-evaluation**) was **removed** (out of core DORA scope) — the `evaluation` resource + the `service_evaluator` role are gone from the capability map (v1.7.0), leaving no evaluation-specific grant. No SERVICE identity is provisioned → **no active SERVICE actor in the default product**. See [identity-and-access §5](../security/identity-and-access) |
| **Platform operator** | privileged, Tailscale-only | the VPS, DB (`5432`), dashboards — never internet-reachable |
| **External downstreams** | semi-trusted, isolated | LiteLLM gateway, CrewAI (A2A), doc-conversion, Stripe, Resend, object store |
| **Attacker** | hostile | anything exposed |

## 3. Trust boundaries

```
 (B1) internet ─► Cloudflare (TLS + Access/JWT) ─► cloudflared tunnel ─► (B2) Traefik ─► (B3) app container
                                                                                              │
   (B4) app ─► private data layer (Postgres · Qdrant · Redis)  — Tailscale-private, 0 inbound  │
   (B5) app ─► LiteLLM gateway (the ONLY LLM egress) ─► EU/sovereign models                    │
   (B6) app ─► CrewAI crew (A2A, backend-only)                                                 │
   (B7) browser ⇄ API  — HttpOnly-cookie / Bearer JWT                                          │
   (B8) tenant ⇄ tenant — LOGICAL boundary enforced in the data layer (no physical separation) │
   (B9) human ⇄ AI — the HITL decision boundary (AI proposes, human disposes)                  ┘
```

## 4. STRIDE → control → residual

Each control links to the code/doc. **✅ = shipped & verified**, **◐ = designed, applies when prod is stood up**, **↝ = accepted residual**.

### Spoofing (identity)
| Threat | Control | State |
|---|---|---|
| Stolen/forged session token | Hybrid auth: short (15m) **stateless access JWT** + **stateful revocable refresh** (hashed, rotated, **reuse-detection → revoke-all + notify**); JWT **algorithm pinned** (`HS256`, no `alg:none`/confusion); `issuer`/`audience` checked; verify = fresh DB lookup so lockouts are instant | ✅ [authentication](./authentication), `utils/security/jwt.ts` |
| Token theft via XSS/response body | tokens in **HttpOnly+Secure+SameSite** cookies, **not** echoed in the JSON body for the browser flow (opt-in header for API clients); strict **CSP** (nonce + `strict-dynamic`, no `unsafe-inline`) | ✅ `cookieConfig.ts`, `proxy.ts` CSP |
| Brute force / credential stuffing | per-IP login/register limiters (keyed on the real client IP via `trust proxy`) + **account lockout** (`lockUntil`); bcrypt cost 12; optional **TOTP MFA** (secret encrypted at rest) | ✅ `authRateLimiter.ts`, `UserRepository` |
| Edge bypass (public app) | Cloudflare **Access** forward-auth cryptographically validates the `Cf-Access-Jwt` per hostname; the backend API additionally enforces its **own JWT** | ◐ (B1, prod) |

### Tampering (integrity)
| Threat | Control | State |
|---|---|---|
| SQL injection | **parameterised queries everywhere** (Drizzle `sql` binds; no `sql.raw`/concat/raw-pg); input validation (Zod) rejects SQLi-shaped input | ✅ verified live (OR-1=1/UNION/stacked-DROP → 400) |
| Cross-tenant tamper (IDOR) | org from `req.user` (never input) ANDed into every repo query + **RTV-54 entity/legal-entity scope**; workspace membership gate (BOLA 403) | ✅ live-proven cross-org **and** cross-branch 404; [multi-tenancy](../architecture/multi-tenancy) |
| Audit-log tampering | `audit_log` is **append-only** — a DB trigger blocks UPDATE **and** DELETE | ✅ verified (needs `session_replication_role` to even clean test rows) |
| CSRF (state change via ambient cookie) | **SameSite=strict** (prod) cookies; Bearer path carries no ambient cookie; custom headers (`x-workspace-id`) required for scoped ops | ✅ ↝ no double-submit token (SameSite-strict is the defence) |
| Stale downstream config drift | one env-agnostic image; config at runtime only | ✅ |

### Repudiation (non-attribution)
| Threat | Control | State |
|---|---|---|
| "Who decided this?" unanswerable | append-only `audit_log` + `action_audit` on material decisions; `authAuditService` logs login/logout/reset/token-theft; every LLM call traced in Langfuse (user/session/**org**-tagged) | ✅ |
| AI output passed off as a human decision | **SoD maker≠checker** + `actor_type` (HUMAN vs SERVICE) recorded on every decision | ✅ |

### Information disclosure
| Threat | Control | State |
|---|---|---|
| PII/register data → an external model | **deny-by-default egress**; LLM calls go **only** through the LiteLLM gateway (EU/governed); inference is swappable to local/air-gapped (Clause 4) | ✅ [llm-model-selection](../architecture/llm-model-selection) |
| SSRF → internal/metadata exfil (vendor-research fetch) | allow-list + no-IP-literal + https-only + no-redirect **and** an in-process **DNS-pin** (reject/pin private-IP resolutions) replacing the lost cluster netpol; feature OFF by default | ✅ `services/research/dnsGuard.ts`, verified live |
| Secret leakage | secrets from **SOPS+age** (prod) / env, never logged or committed; `password` column `select:false`; the DB app role is **non-superuser** (least privilege) | ✅ [data-protection](./data-protection), `db/roles/` |
| Error/stack-trace leak | stack traces env-gated (prod suppresses) | ✅ |
| Token readable in JS | HttpOnly cookie transport; no localStorage | ✅ |

### Denial of Service
| Threat | Control | State |
|---|---|---|
| Request flood | per-**user** + per-**IP** limiters, a 10s **burst** limiter, a **10kb** body cap, upload burst limiter (125MB-in-RAM guard) | ✅ `ragRateLimiter.ts`, `fileUpload.ts` |
| Noisy-neighbour cost-DoS (one tenant drains shared LLM budget) | **per-organization rate limit** on AI endpoints (app) + per-tenant **LiteLLM virtual-key budgets** (gateway) | ✅ app `ragOrgLimiter`; ◐ gateway budgets (designed) |
| Slow/hung downstream | **timeouts** on every outbound call (LLM 60s, crew A2A, conversion, internal 10s, vendor 15s) + a **circuit breaker** (crew + conversion) | ✅ |
| Retry storm | BullMQ bounded `attempts` + **exponential backoff + jitter**; permanently-failed jobs → **dead-letter queue** | ✅ verified live |
| Expensive AI on the request thread | assessments are **async (BullMQ, worker concurrency 2)**; the inline resume path has a per-user concurrency guard | ✅ |
| Algorithmic (ReDoS) | injection-detector patterns are linear + the 2000-char question cap bounds runtime | ✅ |

### Elevation of privilege
| Threat | Control | State |
|---|---|---|
| Vertical (user → admin action) | capability gate `can(user, cap, {org})` on every privileged op; no raw `isAdmin` | ✅ [authorization](./authorization) |
| Horizontal (branch A user → branch B) | `legalEntityScopeCondition` → `inArray(grantedBranches)`; **`ENTITY_ISOLATION_MODE` fail-opens to off → a boot guard refuses to start in prod unless `enforce`** | ✅ `envValidator.ts`, live-proven |
| DB-level escalation if an injection slipped through | app connects as a **non-superuser** role owning only its own DB (no `COPY TO PROGRAM`, no other DBs, no `pg_authid`) | ✅ designed `db/roles/001-...sql` |
| Self-escalation via role assignment | role mgmt gated by `can('user:manage')`; org from `req.user` | ✅ |

### Prompt injection / agentic abuse (LLM-specific)
| Threat | Control | State |
|---|---|---|
| Malicious document/query hijacks the model | input guardrails (deterministic injection pre-filter + moderation pre-check; strict mode ON in prod); context sanitizer | ✅ [llm-guardrails](./llm-guardrails) |
| AI auto-applies a regulatory decision | **HITL**: AI only ever drafts into an exception queue; a human with the capability signs (Clause 3) | ✅ |
| Duplicate business op from a replayed webhook | **idempotency** — Stripe events claimed by id (`processed_webhook_events`); conversations/vectors keyed on idempotency/content-hash | ✅ verified live |

## 5. Residual risks (accepted, with revisit triggers)
- **Tenant isolation is logical, not physical** (shared Postgres/Qdrant) — accepted for a single-box
  prod; revisit (DB-per-tenant / RLS) at real PII volume or an audit. Compensated by the data-layer scope + `enforce` boot guard.
- **Per-tenant LLM *budget* hard-cap is designed, not applied** (the gateway/VPS isn't stood up) — the
  app-layer per-org **rate** limit contains it meanwhile.
- **CSRF rests on SameSite=strict** (no token) — acceptable for a cookie+Bearer API with no cross-site GET state change.
- **Cloudflare Access edge** is a prod control — absent in local dev (which is Tailscale-private anyway).

## 6. Security acceptance criteria (testable gates)

A change is not shippable unless **all** hold (each maps to a test/control that exists):

1. **No unparameterised SQL** — zero `sql.raw`/string-concat/raw-`pool.query`; SQLi-shaped input → `400` (not `500`).
2. **Authz holds** — every `:id`/list read scopes by `req.user` org + entity; cross-org **and** cross-branch fetch → `404`; privileged ops gated by `can()`. (Live IDOR + unit coverage.)
3. **Isolation cannot silently disable** — prod refuses to boot unless `ENTITY_ISOLATION_MODE=enforce` (envValidator test).
4. **Auth** — tokens HttpOnly-cookie only (no body/localStorage) unless opt-in; JWT algorithm pinned; refresh rotates with reuse-detection; MFA secret encrypted. (auth integration suite, 36/36.)
5. **Security headers** — the frontend serves a strict nonce CSP + `X-Frame-Options`/nosniff/Referrer-Policy; the API runs helmet. (CSP unit guard + e2e assertion in CI.)
6. **SSRF** — every outbound user-URL fetch passes the allow-list + DNS-pin; no IP-literal/private resolution reaches the socket. (dnsGuard unit + live probe.)
7. **DoS/cost** — expensive AI is per-user **and** per-org rate-limited; bodies/uploads capped; outbound calls time out + circuit-break; retries jittered; final failures dead-lettered.
8. **Idempotency** — webhook + create paths dedup on a key (no duplicate business op on replay).
9. **Secrets** — none logged/committed; app DB role is non-superuser; `password`/`mfaSecret` never returned.
10. **Audit** — material actions + decisions are recorded append-only with HUMAN/SERVICE attribution.
11. **HITL** — no path auto-applies a regulatory decision; AI output lands as a reviewable draft.

Gaps (3,4,5,6,7,8 above) are enforced by CI (`CI Success`) + the live **QA gate** before prod promotion.

## Related
- [Security overview](./overview) · [Authentication](./authentication) · [Authorization](./authorization) · [Data protection](./data-protection) · [LLM guardrails](./llm-guardrails)
- [Solution architecture](../architecture/solution-architecture) (the §6 summary points here) · [Product principles → Clause 3 (HITL) + Clause 4 (sovereignty)](../product-principles)
