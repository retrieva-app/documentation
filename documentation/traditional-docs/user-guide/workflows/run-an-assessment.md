---
sidebar_position: 2
title: "Workflow 2 · Run an assessment"
---

# Workflow 2 · Run an assessment

**Who:** Analyst (the *maker*), or Entity Admin.
**Goal:** check an arrangement against DORA and produce **findings** — with AI doing the heavy
reading and you steering.

## Start a run

1. Go to **Assess → Assessment Workspace** (`/assessment-runs`).
2. Start a run on the arrangement you want to assess.
3. The agentic pipeline takes over: a **supervisor** drives the run and delegates the deep gap
   analysis to a specialist **crew**.

## What happens inside a run

A run moves through a short pipeline, pausing for a human at two **gates**:

```
intake ──▶ [confirm gate] ──▶ gap analysis ──▶ [approval gate] ──▶ findings
             (maker checks)      (the crew)        (checker approves)
```

1. **Intake** — the agent reads the arrangement and its evidence.
2. **Confirm gate** — you (the maker) confirm the arrangement is right before the assessment spends
   effort on it.
3. **Gap analysis** — the crew maps the evidence to each DORA requirement and drafts a verdict per
   control.
4. **Approval gate** — the drafted findings wait for a **checker** (not you) to approve. See
   [Approve & decide](/guide/workflows/approve-and-decide).

## Understanding the run's status

You'll see one of these on the run. They are all normal — knowing what each means saves a lot of
confusion:

| Status | What it means | What to do |
|---|---|---|
| **queued / running** | the agent is working | wait |
| **waiting for review** | paused at a gate for a human decision | go approve/confirm it |
| **blocked** | *halt-on-doubt* — the agent's confidence was too low, so it stopped instead of guessing | review it yourself / add evidence and re-run |
| **done** | finished successfully | read the findings |
| **failed / cancelled** | a hard error, or someone cancelled | re-run or investigate |

:::tip "Blocked" is a feature, not a bug
When an assessment comes back **blocked** with a message like *"confidence too low — halting for human
review,"* the agent is doing exactly what you want: it refuses to assert a verdict it isn't sure of
and hands the decision to a person. The usual cause is **thin evidence** — add the missing documents
(see [evidence](/guide/workflows/onboard-a-vendor#attach-evidence)) and the next run will have more to
go on.
:::

## Reading the findings

Each finding is a verdict against one DORA control:

| Verdict | Meaning |
|---|---|
| **compliant** | the control is met |
| **partial** | partially met |
| **non-compliant** | not met — this is a gap |
| **insufficient evidence** | not enough to judge (add evidence) |
| **not applicable** | the control doesn't apply here |

Findings start as **draft** (the AI's proposal). They become official only once a checker approves
them — and an approved **non-compliant** finding is what opens a **risk**.

## Everything is traced

Every step — every LLM call — is recorded (in Langfuse) so there is a complete, replayable trail of
how a verdict was reached. That trace is part of what makes the assessment defensible to an auditor.

## Next

Hand off to a checker: [Approve & decide](/guide/workflows/approve-and-decide).
