# Sprint — Group / intra-group ICT provision (RTV-115)

**Product:** Retrieva (RNCP39583) · **Initiative:** Certification · **Board:** Retrieva (project 2)

## Why

The data model is **group-ready but the group _features_ are deferred** (`legalEntities.ts` ADR §8 /
RTV-35): the columns exist (`legal_entities.parent_entity_id`, `is_group_entity`,
`arrangements.arrangement_type ∈ {external, intra_group}`), but v1 runs effectively one entity per org.
The real-world scenario that exposes the gap: **HQ procures M365/Azure from Microsoft and provides them
to every branch, while branches also source their own local SaaS** (direct, or via an external
prestataire). Today that picture is *storable* but **manual, unlinked, and not projected** the way a
DORA examiner reads it.

## The gap (what this sprint closes)

| Story | Gap |
|---|---|
| **RTV-116** | No API to record an **intra-group arrangement** with a group entity (HQ) as provider; HQ-as-provider node is hand-made (+ the modeling ADR) |
| **RTV-117** | No **fan-out** — HQ-provides-to-N-branches must be hand-entered as N arrangements |
| **RTV-118** | **B_02.03 links** (master ↔ subsequent intra-group) + **"entities making use"** are not projected (template has the codes, no builder) |
| **RTV-119** | The **intra-group → external chain** (HQ → Microsoft) is a manual dependency edge, not derived |
| **RTV-120** | No **per-entity register view** / group consolidation roll-up in the UX |

## Sequence

`RTV-116 (model + ADR)` → `RTV-117 (fan-out)` + `RTV-119 (chain derivation)` → `RTV-118 (register
links)` → `RTV-120 (UX)`. RTV-116 carries the architecture decision (intra-group reprovisioning vs
umbrella contract) as an ADR; RTV-118 depends on it.

## Delivery path

**Path C** for RTV-116/118 (schema + register-projection changes cross a data/architecture boundary →
ADR + migration + L2 tests). RTV-117/119/120 are Path B.

## Notes (post-migration)

These are the authoritative BMAD story files for Retrieva, in the product's BMAD home
(`documentation/bmad/stories/`). `repo:` targets the **new** org `retrieva-app/*` (member repos);
**older sprints in this repo still carry the pre-migration `andrelair-platform/*` refs** — not updated
here. The auto-sync-to-GitHub-Project pipeline from the suspended `andrelair-platform` org is **not
wired** on `retrieva-app`, so these do not auto-populate a board yet; treat the `.md` files as the
source of truth.
