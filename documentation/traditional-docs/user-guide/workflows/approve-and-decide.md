---
sidebar_position: 3
title: "Workflow 3 · Approve & decide"
---

# Workflow 3 · Approve & decide (human-gated governance)

**Who:** the *checkers* — ICT Risk Officer, Legal, Security Officer, DPO.
**Goal:** review what the AI (and the makers) produced, approve or reject it, and turn confirmed gaps
into tracked risk. This is the governance heart of DORA, and it is **always done by a different person
than the one who ran the assessment**.

## Where the work waits for you

Two places surface decisions that need a human:

- **Assess → Approval Center** (`/approvals`) — the formal gates: confirm an arrangement, approve an
  assessment run, sign off a dimension.
- **Monitor → Decision Inbox** (`/decision-inbox`) — the stream of AI-drafted findings and agent
  outputs waiting for a verdict.

## Approve an assessment (ICT Risk Officer)

1. Open **Approval Center**.
2. Select the pending gate (e.g. *"approve the assessment findings for Acme Cloud"*). The review panel
   opens.
3. Read the drafted findings and the evidence behind them.
4. **Approve** or **reject**. You can also **edit** the proposed action before approving.

> **You cannot approve a run you started.** Retrieva blocks it with *"the run initiator cannot
> approve its own gate."* If you see that message, the right person to approve is a colleague — this is
> separation of duties working as intended.

## Turn findings into risk (Decision Inbox)

1. Open **Decision Inbox**.
2. Work the AI-drafted findings — **accept the AI verdict** on the ones you agree with (there's an
   *"accept all high-confidence"* option to clear the easy ones in bulk).
3. Accepting an **approved non-compliant** finding **opens a risk** automatically. It appears in the
   command center ("open risks") and feeds the Risk Register.

Accepting a *compliant* finding opens no risk — it just records that the control is met.

## Dimension sign-offs {#dimension-sign-offs}

Some gaps need a specialist's sign-off, not just the risk officer's. In **Approval Center** you'll
find items routed to your dimension:

| You are… | You sign off… |
|---|---|
| **Legal** | contract-clause gaps — the Art. 30 mandatory clauses, with accept / reject / waive and a note |
| **Security Officer** | the security dimension (e.g. SOC 2 / ISO 27001 / pentest evidence); you can also classify evidence |
| **DPO** | the data-protection dimension (GDPR, data residency) |

Clear the items assigned to you; your sign-off is recorded with who, when and why — the audit trail.

## The outcome

After this phase you have: **approved findings**, **sign-offs on record**, and **open risks** for the
real gaps. Now manage that risk: [Govern risk & exit](/guide/workflows/govern-risk-and-exit).
