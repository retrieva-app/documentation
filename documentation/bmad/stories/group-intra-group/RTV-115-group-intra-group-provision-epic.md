---
id: RTV-115-group-intra-group-provision-epic
title: "Epic — Group / intra-group ICT provision (RTV-35 operationalization)"
status: Draft
type: Epic
epic: group-intra-group-provision
milestone: "RTV — Group / intra-group ICT provision"
estimate: 21
labels: [epic, retrieva, cert, backend, domain-logic, dora, intra-group]
priority: Should
assignee: AndreLiar
repo: retrieva-app/retrieva-backend
project: 2
initiative: Certification
---

## Epic

Operationalize the **group / intra-group** ICT-provision model that the schema is already *ready* for
(`legal_entities.parent_entity_id` + `is_group_entity`, `arrangements.arrangement_type ∈
{external, intra_group}`) but v1 does not *generate, link, or project*. Driven by the real scenario:
**HQ procures M365/Azure from Microsoft and provides them to every branch; branches also source their
own local SaaS directly or via an external prestataire.**

## The gap, concretely

1. **RTV-116** — no API/validation to record an intra-group arrangement with a group entity (HQ) as
   provider; the HQ-as-provider `provider_node` is hand-made. Carries the modeling **ADR**.
2. **RTV-117** — no fan-out; HQ→N-branches is N manual arrangements.
3. **RTV-118** — the register does not project **B_02.03 links** (master ↔ subsequent) or **"entities
   making use"** (B_03/B_04); the template has the codes, no builder populates them. *The sharpest
   regulatory gap.*
4. **RTV-119** — the intra-group → external chain (HQ → Microsoft) is a manual `provider_dependencies`
   edge, not derived; so a branch register dead-ends at "HQ" and concentration under-counts Microsoft.
5. **RTV-120** — no per-entity register view / group consolidation roll-up (concentration already slices
   per `legalEntityId`; the UX isn't built).

## Definition of Done (epic)

A group org can: record intra-group provision, fan it out to branches, see the master↔intra-group links
+ entities-making-use in the register, trace branch→HQ→ultimate-provider automatically, and view/export
each branch's own register plus a consolidated group view — all with entity isolation preserved.

## Source of the gap

Gap analysis of the HQ-provides-to-branches scenario against the current schema + `registerProjection`
+ `concentrationService` (session 2026-12-05). Schema design: `legalEntities.ts` ADR §8 / RTV-35.
