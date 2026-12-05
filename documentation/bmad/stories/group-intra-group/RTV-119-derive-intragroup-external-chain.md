---
id: RTV-119-derive-intragroup-external-chain
title: "Auto-derive the intra-group to external provider chain"
status: Done
type: Story
epic: group-intra-group-provision
milestone: "RTV — Group / intra-group ICT provision"
estimate: 5
labels: [retrieva, cert, backend, domain-logic, dora, concentration, intra-group]
priority: Could
assignee: AndreLiar
repo: retrieva-app/retrieva-backend
project: 2
initiative: Certification
---

## Story

**As** a risk officer, **I want** the chain **branch → HQ → Microsoft** derived automatically, **so
that** a branch's register doesn't dead-end at "HQ" and concentration rolls the ultimate provider
(Microsoft) up across the whole group without manual edges.

## Context (grounded)

- `provider_dependencies` is the directed node→node subcontracting graph; `concentrationService.ts`
  shared-substrate = any node reached by **≥2 distinct top-level providers** (`GROUP BY child_node_id`).
- Today the `HQ → Microsoft` edge is **hand-drawn**; if omitted, the branch chain is incomplete and
  Microsoft is under-counted in concentration.

## Acceptance criteria

1. When an `intra_group` arrangement (branch → HQ, service **S**) exists **and** HQ has an `external`
   arrangement for the **same** service **S**, the `provider_dependencies` edge **HQ-node →
   external-provider-node** is **created/maintained automatically** (idempotent; deduped via
   `provider_deps_edge_uniq`).
2. A **manual/confirmed edge** (`confirmed = true`) is respected — never clobber a human relationship.
3. Concentration (`computeConcentration`) then surfaces the external provider (Microsoft) as a
   **shared-substrate / concentration point across entities**; verified org-wide and with the
   per-`legalEntityId` native slice.
4. ~~Removing the intra_group or master arrangement retracts the derived edge.~~ **N/A in the current
   model** — there is **no arrangement delete path** (arrangements are lifecycle-*retired*, not deleted),
   so there is no removal hook to attach retraction to. The derived edge is marked `source='extracted'`
   precisely so a future delete/retire-driven retraction can target it; deferred until a delete path exists.

## Technical notes

- Trigger derivation on arrangement create/update (service hook), not a batch job, so the graph is
  always consistent; keep it idempotent.
- Only **derived** edges are auto-managed; `confirmed` edges are owned by humans.

## Definition of Done

- Derivation service + hook; L1 (edge set math, override protection) + L2 (real DB: intra_group + master
  → edge appears; concentration counts Microsoft once across entities) tests.

## Dependencies

- Depends on RTV-116; strengthened by RTV-117 (fan-out) + RTV-118 (links).
