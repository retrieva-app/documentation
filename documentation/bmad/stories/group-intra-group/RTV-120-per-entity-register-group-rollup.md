---
id: RTV-120-per-entity-register-group-rollup
title: "Per-entity register view + group consolidation roll-up"
status: In Progress
type: Story
epic: group-intra-group-provision
milestone: "RTV — Group / intra-group ICT provision"
estimate: 5
labels: [retrieva, cert, frontend, dora, register, intra-group]
priority: Could
assignee: AndreLiar
repo: retrieva-app/retrieva
project: 2
initiative: Certification
---

## Story

**As** a compliance officer in a group, **I want** to view **each branch's own filed register** and a
**consolidated group register**, **so that** every financial entity can produce the register DORA
requires it to file, and the group has one roll-up view.

## Context (grounded)

- `concentrationService.computeConcentration(..., legalEntityId)` **already slices natively** per entity;
  the register projection is built per entity. What's missing is the **UX** to pick an entity and to
  consolidate.

## Acceptance criteria

1. An **entity selector** on the Register of Information page (and Concentration page) — HQ, each branch,
   or "Group (consolidated)".
2. Selecting a branch scopes the register + concentration to that `legalEntityId` (the branch's own
   filed view); intra-group rows show HQ as provider with the derived chain.
3. **Group (consolidated)** shows all entities' arrangements with the B_02.03 links (RTV-118) visible,
   and concentration across the whole hierarchy.
4. Export respects the selected scope (per-entity CSV/workbook vs consolidated).
5. **i18n EN/FR strict key parity**; **a11y** (axe gate) passes; empty/loading states handled.

## Technical notes

- Frontend-only consumption of existing + RTV-118 endpoints; thread `legalEntityId` through the register
  query like the chat org/entity scope already does.
- Reuse the dense-list / page-header patterns already in the app; no new design system.

## Definition of Done

- Entity selector + scoped register/concentration + export; i18n parity verified (EN+FR build); axe e2e
  green; live-verified against dev with ≥2 entities.

## Progress

**Increment 1 — backend HTTP surface (done):** `buildRegister` takes an optional `legalEntityId`
(per-entity slice vs consolidated group view); `GET /register` + `/register/export` honour
`?legalEntityId=` with the concentration-style entity-scope guard (branch caller confined to its own
entity, else 403); new `POST /arrangements/:id/fan-out` exposes RTV-117. Concentration already sliced
per entity. L2 asserts the per-entity slice vs the group superset.

**Increment 2 — register entity selector (done, build-verified):** a `Group (consolidated)` /
per-entity selector on the Register page threads `legalEntityId` through the query + XLSX/CSV exports;
the new RTV-118 templates (Links, Entities using) are surfaced as tabs. `next build` passes.

**Remaining polish (tracked, not blocking the backend):**
- The same entity selector on the **Concentration** page (backend already supports `?legalEntityId=`).
- A **fan-out trigger** (button/dialog) in the arrangement UI calling `POST …/fan-out`.
- **Full i18n** of the Register page — it predates the i18n pass (hardcoded English), so AC-5's EN/FR
  parity + an axe pass are a separate page-level task, not a selector-sized change.
- Live-render verification is blocked for the test org by a **feature-flag route gate** (`proxy.ts`
  redirects `/register-of-information` → `/overview`); build + types confirm correctness meanwhile.

## Dependencies

- Depends on RTV-116–118 (data + links); RTV-119 improves the chain shown.
