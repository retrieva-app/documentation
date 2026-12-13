---
sidebar_position: 5
title: "Workflow 5 · Register & reporting"
---

# Workflow 5 · Register & reporting

**Who:** ICT Risk Officer (attests), Auditor (reads).
**Goal:** produce the regulator-ready outputs — the Register of Information and the concentration
view — from the data your team has been building all along.

The good news: **you don't "write" the report.** It's assembled from the arrangements, providers and
assessments already in the system. This phase is about checking it, attesting it, and exporting it.

## The Register of Information

Go to **Register → Register of Information** (`/register-of-information`). This is DORA's
**RT.02.01** register — the structured inventory regulators expect. Retrieva assembles it into the
EBA templates:

- **legal entities** (who you are)
- **arrangements** (what you use)
- **providers / services** (who provides it)
- a **gaps** sheet (what's outstanding)

Steps:

1. Review the register for completeness — the gaps sheet tells you what's missing.
2. **Attest** it (ICT Risk Officer) — your formal confirmation that it's accurate.
3. **Export** to **XLSX** (one sheet per EBA template) or CSV for submission or your records.

:::tip The gaps sheet is your to-do list
Anything flagged there — a missing contract date, an un-assessed critical arrangement — is work to
close *before* a submission. Fix it at the source (the arrangement) and re-export.
:::

## Concentration & nth-party risk

Go to **Register → Concentration** (`/concentration`). DORA cares not just about each vendor but about
**concentration** — too many critical functions resting on one provider, or on a shared fourth party.

The graph answers one question: **"if this provider or sub-provider fails, which critical functions
stop?"** It traces the chain *critical function → arrangement → provider → sub-provider* and scores
each node by how many critical/important functions depend on it. Use it to spot single points of
failure and to back up your concentration-risk narrative to the regulator.

## The Vendor Risk Register (portfolio view)

Go to **Govern → Risk Register** for the per-vendor rollup — each vendor's tier, service, risk score
and outstanding gaps, exportable for the regulator. It's the portfolio-level complement to the
per-finding risks from [Workflow 4](/guide/workflows/govern-risk-and-exit).

## Audit readiness

Go to **Govern → Audit Readiness** (`/audit-readiness`) to see, at a glance, whether your EBA
templates and evidence are complete enough to face an audit — a traffic-light status over the whole
register.

## You've closed the loop

Register built → assessed → governed → reported. When a provider changes, the cycle starts again from
the arrangement. That continuous loop — with a human gate at every decision and a full trace behind
every verdict — *is* DORA third-party ICT risk management, run as one auditable system.
