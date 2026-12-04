---
id: openwiki
title: OpenWiki (agent knowledge layer)
description: >
  Retrieva's OpenWiki — an agent-facing knowledge base (OpenWiki / OKF v0.2) with grounded claims tracked
  to versioned source, consumed by agents via MCP and browsable on GitHub.
---

# OpenWiki — the agent knowledge layer

Alongside these human docs, Retrieva ships an **OpenWiki** (OpenWiki / OKF v0.2): a structured,
**agent-facing** knowledge base that agents query over [MCP](https://docs.langchain.com/oss/openwiki/overview)
(`openwiki_search` / `openwiki_read`). Its pages use the OKF wiki format — `[[wikilinks]]`, per-page
frontmatter, and **Grounded Claims** tracked to versioned git blobs so source drift is detectable. That
format renders natively on GitHub (and through the OKF tooling), so the full wiki is linked there rather
than re-rendered here — this page is the map.

> **Why it isn't rendered as Docusaurus pages:** the OKF format (`[[wikilinks]]` + claim sidecars) is
> authored for agent retrieval and must stay OKF-valid for the MCP tooling; converting it to MDX would
> break that contract. This site links to the source of truth instead of duplicating it.

## The workspace — one wiki across three repos

Retrieva is one product in three repos; OpenWiki **workspaces** group their per-repo wikis into one
searchable, linkable unit.

| Member wiki | Where it lives | What it documents |
|---|---|---|
| **Backend** (center of gravity) | [`retrieva-backend/openwiki/`](https://github.com/retrieva-app/retrieva-backend/tree/main/openwiki) | System of record + API + orchestration + AI pipeline (24 pages) |
| **Frontend** | [`documentation/openwiki/frontend/`](https://github.com/retrieva-app/documentation/tree/main/documentation/openwiki/frontend) | The Next.js 16 BFF — feature surfaces |
| **Crew** | [`documentation/openwiki/crew/`](https://github.com/retrieva-app/documentation/tree/main/documentation/openwiki/crew) | The CrewAI A2A `assess-arrangement` service |

## Map

- **Start here** — [OpenWiki index](https://github.com/retrieva-app/documentation/blob/main/documentation/openwiki/index.md)
- **Frontend** — [overview](https://github.com/retrieva-app/documentation/blob/main/documentation/openwiki/frontend/overview.md) · [feature surfaces](https://github.com/retrieva-app/documentation/blob/main/documentation/openwiki/frontend/feature-surfaces.md)
- **Crew** — [overview](https://github.com/retrieva-app/documentation/blob/main/documentation/openwiki/crew/overview.md) · [agents & prompts](https://github.com/retrieva-app/documentation/blob/main/documentation/openwiki/crew/agents-and-prompts.md)
- **Workspace & tooling** — [workspace](https://github.com/retrieva-app/documentation/blob/main/documentation/openwiki/workspace.md) (search + link, MCP) · [visualize](https://github.com/retrieva-app/documentation/blob/main/documentation/openwiki/visualize.md) (the concept graph)

## Grounded Claims

Material facts are tracked to **versioned git blobs** in each wiki's `.claims/` sidecar, so a claim that
drifts from its cited source is flagged:

```bash
python3 openwiki/.claims/claims.py check   # flag STALE claims; regenerate to re-ground
```

## Capabilities

- **Search & link** — the per-repo wikis are grouped into one `Retrieva` workspace; agents query it via the
  OpenWiki MCP tools (`openwiki_search` / `openwiki_read`).
- **Visualize** — an interactive concept graph (`openwiki visualize`) plus a Git-renderable Mermaid map.
- **Drift detection** — a CI job (`openwiki-claims.yml`) runs `claims.py check` on PRs that touch code or
  the wiki, flagging claims whose cited git blob has moved so the page can be re-reviewed.

> The wiki is **hand-maintained** (pages + the `claims.py` grounding). The upstream `openwiki` CLI's
> scheduled page-regeneration was retired — its bundled claims brain is incompatible with this wiki's
> git-blob grounding (it validates `.claims/` against its own schema). Keep pages current by editing them
> and re-running `claims.py generate` to re-ground.
