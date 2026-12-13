---
sidebar_position: 4
title: "Workflow 4 · Govern risk & exit"
---

# Workflow 4 · Govern risk & exit

**Who:** ICT Risk Officer (decisions), Analyst (remediation work), Legal (amendments).
**Goal:** manage the risks that assessments surfaced, keep an exit plan ready, and renegotiate
contracts where needed — the ongoing "maintain in operation" part of DORA.

## Work the Risk Register

Go to **Govern → Risk Register** (`/risk-register`). Each risk came from a confirmed non-compliant
finding, with a severity derived from the verdict.

A risk moves through these states — the **ICT Risk Officer** owns the terminal decisions:

| State | Meaning |
|---|---|
| **open** | active, not yet addressed |
| **mitigating** | remediation in progress |
| **mitigated** | remediation complete |
| **accepted** | the management body has formally accepted the risk (explicit, checker-only) |
| **closed** | closed out |

For each risk you either **mitigate** it (drive remediation to done) or **accept** it (a deliberate,
recorded management decision). Both paths leave an audit trail — which is the whole point.

## Keep an exit strategy ready

Go to **Govern → Exit Strategy** (`/exit-strategy`). DORA requires a workable exit plan for
critical/important providers *before* you need it. Retrieva keeps a transition plan per arrangement so
that if a provider fails or you choose to leave, you can show you were prepared. Upload or generate the
exit plan and keep it current as the arrangement changes.

## Amend contracts when gaps are contractual

Go to **Govern → Contract Amendments** (`/contract-amendments`). When a gap is really a missing
clause (e.g. an Art. 30 audit-rights clause), this is where Legal tracks the redline and
renegotiation — with a round counter so multiple drafts against the same vendor stay linked.

## Watch for change

The **Monitor** section runs always-on agents that flag when something shifts — **Surveillance**
(`/surveillance`) for continuous monitoring of your critical third parties, and the **Decision Inbox**
for anything that needs a human. When a provider changes materially, the arrangement moves to *under
review* and you re-assess.

## Next

With risk under control, produce the regulator-facing outputs:
[Register & reporting](/guide/workflows/register-and-reporting).
