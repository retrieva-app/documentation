# Identity & access (design)

> The identity-and-access design decisions for Retrieva, as four questions: *which auth mechanism, how
> is authorization enforced everywhere, how is least privilege applied, how are sessions/tokens/secrets
> protected.* Detail lives in [Authentication](./authentication), [Authorization](./authorization),
> [Data protection](./data-protection); the risk view is the [Threat model](./threat-model).

## 1. Authentication mechanism — chosen per actor (not "JWT everywhere")

A professional choice is per-actor, not one hammer. Retrieva uses **three** mechanisms:

| Actor | Mechanism | Why it's appropriate |
|---|---|---|
| **Human app users** | **Hybrid JWT** — short (15m) **stateless access** + **stateful, revocable refresh** (hashed + stored), optional **TOTP MFA** | stateless access = cheap per-request (no session store hit); the stateful refresh closes the "you can't revoke a JWT" gap → logout/password-change/theft **do** revoke. Verify does a **fresh DB lookup**, so a disabled user is rejected instantly. No external-IdP dependency (the product ships self-contained). |
| **Machines (M2M)** | **Authentik OIDC service principal** (`requirePrincipal`, ADR-0004) | client-credentials is the right M2M shape; a machine identity is **never promoted to `req.user`** (can't reach staff-only code) and is recorded as `actor_type = SERVICE`. See §5 — its former consumer (software-evaluation) was **removed**; the mechanism is kept for the in-scope reportability routes. |
| **Vendors / public forms** (`/q`, `/v`) | **opaque, single-purpose, expiring tokens** (not JWT) | a vendor needs to fill one questionnaire, not an account/session — a scoped capability token is the least identity that works. |

**Decision:** short-lived + revocable + MFA-capable for humans, OIDC for machines, capability tokens for
one-shot public access. One size would be wrong for at least one actor.

## 2. Authorization enforced on every protected resource

Authentication (who) is not authorization (what) — a logged-in user is **not** entitled to everything.

- **Function-level:** every non-public router enforces `authenticate` (JWT) or `requirePrincipal`
  (OIDC). The only `public: true` mounts are the token-gated vendor forms. **Live-verified:** protected
  endpoints return `401` unauthenticated.
- **Capability-level:** privileged operations are gated by `can(user, capability, { organizationId })`
  — never a raw `isAdmin`; roles map to capabilities ([Authorization](./authorization)).
- **Resource-level (the important one):** **every** by-id/list read scopes on `organizationId`
  taken from `req.user` (never request input) AND the **RTV-54 entity/legal-entity scope**, ANDed inside
  the repository query — so cross-org **and** within-org cross-branch access returns `404`. Workspace
  reads add a membership gate (BOLA → `403`). Verified by the access-control audit (a per-controller
  by-id sweep + live two-tenant + two-branch IDOR tests).
- **Separation of duties:** material decisions enforce **maker ≠ checker**; a SERVICE actor may propose
  but **never select/approve** (Clause 3 HITL).

## 3. Least privilege

- **Database:** the app connects as a **non-superuser** role that owns only its own DB (no `COPY TO
  PROGRAM`, no other databases, no `pg_authid`) — so even a hypothetical injection has a bounded blast
  radius. Script: `db/roles/001-least-privilege-app-role.sql`.
- **Roles:** least-privilege RBAC (`viewer` < `analyst` < `org_admin` + domain roles); users see only
  the entities their `role_assignments` grant (`inArray(grantedBranches)`).
- **Machine identity:** the service principal is **never** promoted to `req.user`; it carries only the
  scope its Authentik client was granted, and is SoD-barred from approvals.
- **Capability-removed, not just off:** the out-of-scope software-evaluation module was **deleted**
  (§5), and its `evaluation` resource + the `service_evaluator` M2M role were removed from the
  capability map (v1.7.0) — the least capability is one that no longer exists in the policy.
- **Network:** deny-by-default egress — the app reaches only the LiteLLM gateway + its own datastores;
  the private data layer is Tailscale-only with **0 inbound public ports** (prod).

## 4. Protecting sessions, tokens & secrets

| Concern | Control |
|---|---|
| Session/token transport | **HttpOnly + Secure(prod) + SameSite(strict prod)** cookies; tokens are **not** echoed in the JSON body for the browser flow and **never** in localStorage (opt-in header for non-browser clients) |
| Token integrity | JWT **algorithm pinned** (`HS256` — no `alg:none`/confusion); `issuer`/`audience` validated; rotation-aware secrets |
| Session revocation | refresh tokens hashed + stored + **rotated**, with **reuse-detection → revoke-all + notify**; logout + password-change revoke server-side |
| Brute force | per-IP login/register limiters (real client IP via `trust proxy`) + **account lockout** (`lockUntil`); bcrypt cost 12 |
| MFA | TOTP secret + recovery codes **encrypted at rest**, never returned |
| Secret storage | **SOPS+age** (prod) / env — never logged, never committed; `password` + `mfaSecret` columns are `select:false`; break-glass lives **off-box** |
| CSRF | SameSite=strict + non-ambient Bearer path + required custom headers for scoped ops |

## 5. Review — the M2M service principal (ADR-0004) & software evaluation

**Finding (2026-12-06): "we are not doing software evaluation" — now true by construction (removed).**

- The **software-evaluation / vendor-onboarding (procurement) module** (ADR-0002) was shipped-but-gated-
  OFF, because sourcing/evaluation is **out of scope** (DORA Art 28–30 is third-party **risk**, not
  procurement). It has now been **DELETED** — backend module/service/repo/schema, the gate + limiter,
  the openapi mount, the frontend feature + pages + flag, and a DROP migration (0047). ADR-0002 is
  **superseded**. Nothing to enable; the capability no longer exists. The authorization policy was
  cleaned up to match (capability map v1.7.0): the dead `evaluation` resource was dropped from every
  role and the now-empty `service_evaluator` M2M role was removed — only the `service_evaluator` DB
  enum value is retained (dropping a Postgres enum value is destructive and is now inert).
- The **M2M service-principal mechanism** (`requirePrincipal`/`optionalPrincipal`, Authentik OIDC,
  ADR-0004) is **kept** — it's a sound, general capability (staff OR machine; a SERVICE identity is never
  promoted to `req.user`; SoD-barred from approvals) and it **backs the in-scope reportability routes**.
  In the default deployment those are exercised by **staff (human) principals**; no SERVICE identity is
  provisioned (the former `retrieva-is-evaluator` dogfood + its seed were removed with the module).
- **Net:** in the default product there is **no software-evaluation feature and no active SERVICE actor**.
  The M2M mechanism remains for reportability (and future governed M2M), dormant.

**Fix applied:** the evaluations module was removed from the codebase (not just gated); the
[threat model](./threat-model) actor list describes the M2M principal as a *kept-but-dormant mechanism
backing reportability*. Re-open ADR-0002 if sourcing is ever brought back into scope.

## 6. Acceptance criteria (identity & access)

1. Every non-public route enforces `authenticate`/`requirePrincipal`; unauth → `401`.
2. Privileged ops gated by `can()`; no raw `isAdmin`.
3. Every by-id/list read scopes by `req.user` org + entity; cross-org **and** cross-branch → `404`.
4. Tokens: HttpOnly-cookie only (no body/localStorage) unless opt-in; algorithm pinned; refresh rotates with reuse-detection; MFA secret encrypted.
5. App DB role is non-superuser; `password`/`mfaSecret` never returned; secrets never logged/committed.
6. A SERVICE principal is never promoted to `req.user` and never selects/approves (SoD).
7. Out-of-scope capabilities are not shipped (e.g. software-evaluation was removed, not just gated); a SERVICE principal is never provisioned unless a governed M2M use exists.

## Related
- [Threat model](./threat-model) · [Authentication](./authentication) · [Authorization](./authorization) · [Data protection](./data-protection)
- ADRs: [0002 tool-onboarding/evaluation](https://github.com/retrieva-app/retrieva-backend/blob/main/docs/adr/0002-tool-onboarding-software-evaluation.md) · [0004 IS service principal (M2M)](https://github.com/retrieva-app/retrieva-backend/blob/main/docs/adr/0004-is-service-principal-m2m.md)
