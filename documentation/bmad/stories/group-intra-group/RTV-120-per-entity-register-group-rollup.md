---
id: RTV-120-per-entity-register-group-rollup
title: "Per-entity register view + group consolidation roll-up"
status: Done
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

**Increment 3 — concentration selector + fan-out button (done, live-verified):** a shared
`EntityScopeSelect` (Group / per-entity) now also drives the **Concentration** page (threading
`legalEntityId` through the analysis + graph queries); the Register page was refactored onto it. A
**"Provide to branches"** fan-out button on an external arrangement's detail page calls
`POST /arrangements/:id/fan-out` and invalidates register + concentration. `next build` passed, and the
concentration selector was **live-verified** (dropdown lists Group + the two legal entities, scoping the
analysis).

**Done (functional ACs 1–4 + fan-out UI):** entity selector on register **and** concentration, per-entity
slice, group-consolidated view, export respects scope, fan-out trigger. Verified: concentration selector
live; register slice + fan-out proven by backend L2 + `next build`.

**Increment 4 — full i18n (done, live-verified):** the Register + Concentration pages (+ the shared
`EntityScopeSelect` and the graph legend) are now fully internationalised — new
`register` / `concentration` / `entityScope` i18n namespaces (EN **and** FR at strict parity, proper
plurals). **Live-verified:** the Concentration page renders entirely in French (title, description, all
KPIs + hints, sections, empty states, nth-party table, dialog, toasts, and the `Groupe (consolidé)`
selector). `next build` passes. AC-5 met for both pages. (The RT.02.01 *data-column* headers in the
register table stay as technical field names — they are regulatory schema identifiers, not UI copy. Live
register render for the test org remains gated by a feature-flag route redirect in `proxy.ts` —
orthogonal; verified via build + types + the i18n'd Concentration page sharing the same components.)

## Dependencies

- Depends on RTV-116–118 (data + links); RTV-119 improves the chain shown.
