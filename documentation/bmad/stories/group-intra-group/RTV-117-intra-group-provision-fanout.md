---
id: RTV-117-intra-group-provision-fanout
title: "Fan-out an HQ-provided service to multiple branches"
status: Done
type: Story
epic: group-intra-group-provision
milestone: "RTV — Group / intra-group ICT provision"
estimate: 5
labels: [retrieva, cert, backend, frontend, dora, intra-group]
priority: Could
assignee: AndreLiar
repo: retrieva-app/retrieva-backend
project: 2
initiative: Certification
---

## Story

**As** a compliance officer, **when** HQ provides an ICT service (e.g. M365) to several branches,
**I want** to apply it to the selected/all child entities in one action, **so that** I don't hand-enter
one arrangement per branch and can't forget one.

## Context (grounded)

- The schema is **one arrangement = one consuming legal entity**, so HQ-provides-to-N-branches is N+1
  rows (A1 external HQ↔vendor + one `intra_group` row per branch). Correct, but entirely manual.
- Child entities are discoverable via `legal_entities.parent_entity_id`.

## Acceptance criteria

1. Given an HQ-sourced ICT service (an existing HQ `external` arrangement, or an HQ-provider service),
   the user **selects target branches** (all children of HQ, or a subset) and generates **one
   `intra_group` arrangement per selected branch** (via the RTV-116 provider-resolution path).
2. **Idempotent** — re-running after a new branch is added creates only the missing arrangements;
   existing ones untouched (no duplicates).
3. Each generated arrangement is **audit-logged** (`action_audit` / `audit_log`) with the HQ source +
   target entity.
4. Entity isolation respected (only children within the caller's org/entity scope are targetable).
5. ~~A minimal UI affordance / API endpoint~~ → **the HTTP endpoint is folded into RTV-120.** There is
   no arrangement/register HTTP route today (the register itself isn't exposed yet), so the thin
   `POST …/fan-out` binding is built with RTV-120's register/arrangement HTTP surface. The fan-out
   **service** (`fanOutIntraGroupProvision`) is the complete, tested backend contract.

## Technical notes

- Reuse RTV-116's group-entity → provider_node resolution; do NOT duplicate HQ nodes.
- A dry-run/preview (what will be created) is a nice-to-have for operator trust.

## Definition of Done

- API + service with L1 (fan-out set math, idempotency) + L2 (real DB: fan-out to 2 branches, re-run
  adds 0) tests; audit entries asserted.

## Dependencies

- Depends on RTV-116. Should set the RTV-118 master link automatically when generating branch rows.
