---
sidebar_position: 1
title: "Workflow 1 · Onboard a vendor"
---

# Workflow 1 · Onboard a vendor (build the register)

**Who:** Procurement (or Entity Admin / Analyst).
**Goal:** get a vendor and its contract into Retrieva as an **arrangement** so it appears in the
Register of Information and can be assessed.

An **arrangement** is the heart of the data model: *this legal entity uses this provider for this ICT
service, backing this business function.* Everything else — assessments, findings, risk, the EBA
report — hangs off arrangements.

## Option A · Import a contract (fastest)

Let the AI read the contract and draft the arrangement for you.

1. Go to **Register → Arrangements** (`/arrangements`).
2. Click **From contract** and drop in the contract PDF (an MSA, DORA addendum, order form…).
3. The AI reads it and returns a **proposal** with a confidence score — provider, the ICT service,
   whether it looks like a critical function, any fourth-party (nth-party) dependencies, and the
   relevant DORA articles (e.g. Art. 28 / 30).
4. **Review and edit** the proposal — you are the human in the loop. Fix anything the AI got wrong.
5. Click **Submit for review**. The arrangement is created and lands in the Register.

## Option B · Add it manually

If you don't have a contract to hand, create the arrangement directly and fill in the fields
yourself. You can attach the contract and other evidence later.

## What makes an arrangement complete

Fill these in (now or later) — they drive the assessment and the report:

| Field | Why it matters |
|---|---|
| **Legal entity** | DORA reporting is per entity |
| **Business function** + **criticality** (critical / important / standard) | decides how hard the assessment is and the risk weighting |
| **Provider** (the vendor) | the node in your concentration graph |
| **ICT service** (type) | DORA Annex III service classification |
| **Data classes & residency** | privacy / data-protection assessment |
| **Contract dates, notice periods, governing law** | exit-strategy and clause checks |

## Attach evidence

Assessments are only as good as the evidence behind them. Upload the documents DORA expects, each
tagged with its type:

- Master Service Agreement, DORA addendum
- SOC 2 report, ISO 27001 certificate, vendor DORA attestation
- Sub-processor list
- BCP / DR plan
- Exit strategy (for critical/important vendors), risk classification

:::note Absence is not non-compliance
If evidence is missing, the assessment marks the control **insufficient evidence** — *not*
non-compliant. That's a deliberate guardrail: you fix it by adding the evidence, not by arguing with
the finding.
:::

## The lifecycle of an arrangement

An arrangement moves through states as you work it:

`prospect → due diligence → active → under review → remediation` (and, when you leave a vendor,
`exiting → exited`). A **prospect can't go active until a pre-contract assessment has run** — that's
DORA's Art. 28(4) due-diligence gate, enforced by the app.

## Next

The arrangement exists — now assess it: [Run an assessment](/guide/workflows/run-an-assessment).
