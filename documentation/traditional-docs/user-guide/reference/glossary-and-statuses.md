---
sidebar_position: 1
title: Glossary, statuses & FAQ
---

# Glossary, statuses & FAQ

Keep this page handy — it explains every term and every on-screen state you'll meet, plus the
questions people ask most.

## Glossary

| Term | What it means |
|---|---|
| **DORA** | Digital Operational Resilience Act — the EU regulation (2022/2554) this product helps you comply with, in force since 17 Jan 2025. |
| **Arrangement** | A single "this entity uses this provider for this ICT service, backing this function." The core record everything hangs off. |
| **Legal entity** | A regulated entity in your group. DORA reporting is per legal entity. |
| **Critical / important function** (CIF) | A business function whose failure would seriously harm the entity. Drives how strict the assessment and risk weighting are. |
| **Provider / vendor / workspace** | The ICT third party. Shown as a node in the concentration graph. |
| **Nth-party / fourth-party** | Your provider's providers — the sub-processors behind your vendor. |
| **Evidence** | The documents behind an assessment (MSA, SOC 2, ISO 27001, BCP/DR, exit plan…). |
| **Finding** | One verdict against one DORA control, produced by the assessment. |
| **Risk** | What an approved non-compliant finding becomes — a tracked item in the Risk Register. |
| **Maker / checker** | The person who does the work (maker) vs the different person who approves it (checker). |
| **Register of Information** | DORA's RT.02.01 inventory, exported in the EBA templates. |
| **Concentration** | How dependent you are on a single provider or sub-provider. |
| **Halt-on-doubt** | The agent stopping instead of guessing when its confidence is too low. |

## Assessment run statuses

| Status | Meaning |
|---|---|
| **queued** | accepted, not started |
| **running** | the agent is working |
| **waiting for review** | paused at a gate for a human decision |
| **blocked** | halt-on-doubt — confidence too low or a node error; nothing partial becomes official |
| **resuming** | a human decision was accepted, continuing |
| **cancelled** | a human cancelled it |
| **failed** | a hard error |
| **done** | finished successfully |

## Finding verdicts

| Verdict | Meaning |
|---|---|
| **compliant** | control met |
| **partial** | partially met |
| **non-compliant** | not met (a gap → can open a risk) |
| **insufficient evidence** | not enough to judge (add evidence) |
| **not applicable** | control doesn't apply |

## Risk states

`open → mitigating → mitigated`, or `accepted` (management decision), or `closed`.

## Arrangement lifecycle

`prospect → due diligence → active → under review → remediation` — and when you leave a vendor,
`exiting → exited`. A prospect can't go **active** until a pre-contract assessment has run.

## FAQ

**My assessment came back "blocked" — did it fail?**
No. The agent wasn't confident enough and stopped rather than guess (halt-on-doubt). Usually the fix
is more evidence — add the missing documents to the arrangement and run it again.

**Why can't I approve my own assessment?**
Separation of duties: the person who runs a run can't approve it. Ask a colleague with a checker role
(e.g. ICT Risk Officer). This is enforced and is exactly what an auditor wants to see.

**A button I expected isn't there.**
Retrieva is default-deny by role. If your role doesn't grant that action, the control is hidden. Ask
your Entity Admin to check your role on the **Team** page.

**I added evidence but the finding still says "insufficient evidence."**
Re-run the assessment — verdicts reflect the evidence present at the time the run executed.

**An approved finding didn't create a risk.**
Only an approved **non-compliant** finding opens a risk. Compliant/partial/not-applicable findings
don't.

**How do I prove to an auditor what happened?**
Everything is traced — every assessment step and LLM call is recorded, every sign-off stores who/when/why,
and the Register of Information + Audit Readiness pages show completeness. The Auditor role has
read-only access to all of it.

**Where do I report a problem or ask for help?**
Start with the relevant **Workflow** page in this playbook; if you're still stuck, contact your Entity
Admin, who can escalate to the Retrieva team.
