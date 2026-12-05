---
id: RTV-116-intra-group-arrangement-provider
title: "Intra-group arrangement with a group entity as provider"
status: In Progress
type: Story
epic: group-intra-group-provision
milestone: "RTV — Group / intra-group ICT provision"
estimate: 5
labels: [retrieva, cert, backend, domain-logic, dora, intra-group]
priority: Should
assignee: AndreLiar
repo: retrieva-app/retrieva-backend
project: 2
initiative: Certification
---

## Story

**As** a compliance officer in a group, **I want** to record that a branch receives an ICT service from
our HQ (a group entity) as an **intra-group arrangement** with HQ as the provider, **so that** the
branch's Register of Information reflects the real DORA relationship (RT.02.01 B_03 intra-group).

## Context (grounded)

- `db/schema/legalEntities.ts` already has `parent_entity_id` (self-ref hierarchy) + `is_group_entity`.
- `db/schema/arrangements.ts` has `arrangement_type ∈ {external, intra_group}` + `providerId →
  provider_nodes`.
- `db/schema/providerDependencies.ts` — `provider_nodes.kind ∈ {workspace, external}`; no value for a
  **group/internal provider** (HQ).
- Today: creating an `intra_group` arrangement and the HQ-as-provider node is **manual**; nothing
  validates that an intra-group provider is actually a group entity of the same org.

## Acceptance criteria

1. **ADR authored** (`retrieva-backend/docs/adr/`) deciding the canonical representation: **intra-group
   reprovisioning** (branch→HQ `intra_group` + HQ→ultimate external chain) vs **umbrella contract** (one
   external HQ↔vendor arrangement, branches "make use"). This story implements the chosen default; the
   ADR records the trade-off + the RT.02.01 mapping.
2. A **group legal entity** (`is_group_entity = true`) can be named as the provider of an `intra_group`
   arrangement — a `provider_node` for that entity is **auto-provisioned/linked** (deduped per org by
   canonical name), with a `kind` marking it internal/group (enum value added if needed).
3. **Guard:** `arrangement_type='intra_group'` requires the provider to resolve to a group entity of the
   **same org**; `external` forbids a group-entity provider. Invalid combos rejected (400) with a clear
   message.
4. Entity isolation preserved — the consuming `legalEntityId` is the branch; `entityScopeCondition`
   respected on read + write.
5. The register projection's `_isIntraGroup` flag (`services/registerProjection.ts` B_02) is correct.

## Technical notes

- Likely a small `providerNodeKindEnum` addition (`db/schema/enums.ts`) → migration. Prefer reusing
  `arrangement_type` semantics over a new flag where possible (ADR decides).
- Reuse the dedup logic (`providerDependencies.ts` canonical_name) so HQ appears **once**.

## Definition of Done

- Migration (if enum/column change) applied at boot; L1 unit (provider resolution + guard) **and** L2
  integration (real Postgres: create intra_group arrangement, assert isolation + projection flag); ADR
  committed; openwiki/register docs note the intra-group path.

## Dependencies

- Blocks RTV-117, RTV-118, RTV-119.
