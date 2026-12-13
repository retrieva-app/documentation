---
sidebar_position: 2
title: Roles & separation of duties
---

# Roles & separation of duties

Retrieva is **role-based**: what you can see and do depends on the role your Entity Admin gave you.
The roles mirror how a real DORA governance team is organised — people who *do the work* (makers)
and people who *approve it* (checkers), kept deliberately separate.

## The roles at a glance

| Role | Think of them as | Mainly works in |
|---|---|---|
| **Entity Admin** | the owner/operator | Team, Settings, everything (read) |
| **Procurement** | the vendor onboarder *(maker)* | Add Estate, Arrangements, evidence upload |
| **Analyst** | the assessor *(maker)* | Assessment Workspace, Gap Analysis, Risk Register |
| **ICT Risk Officer** | the risk approver *(checker)* | Approval Center, Decision Inbox, Register (attest) |
| **Legal** | the clause approver *(checker)* | Approval Center — contract clause sign-off |
| **Security Officer** | the security approver *(checker)* | Approval Center — security sign-off, evidence classification |
| **DPO** | the privacy approver *(checker)* | Approval Center — data-protection sign-off |
| **Business Owner** | the function owner | attests criticality for **their own** functions |
| **Auditor** | the read-only witness | everything, read-only |

## Makers vs checkers — the core idea

- **Makers** (Procurement, Analyst) *create* things: arrangements, assessment runs, draft findings,
  risk entries. They cannot give the final approval.
- **Checkers** (ICT Risk Officer, Legal, Security Officer, DPO) *approve* things: they review the
  AI-drafted findings, sign off their dimension, and accept or mitigate risk.

## Separation of duties — enforced, not just advised

> **The person who starts an assessment run cannot approve that run's gate.** If they try, Retrieva
> refuses with a *"the run initiator cannot approve its own gate"* message (a 403 `separation_of_duties`
> error).

This is the single most important governance rule in the product. It's why your organisation needs
**at least two people** — one to run assessments, a *different* one to approve them. It's also exactly
what an auditor wants to see: no one marking their own homework.

## Who can do what (summary)

The authoritative permission matrix lives in the technical
[Authorization model](/architecture/authorization-model) docs. For day-to-day use, this is enough:

| Action | Who can do it |
|---|---|
| Manage the org, team & settings | Entity Admin |
| Create arrangements, upload contract evidence | Procurement, Analyst, Entity Admin |
| Start an assessment run, draft findings | Analyst, Entity Admin |
| **Approve** findings | ICT Risk Officer |
| **Accept / manage** a risk | ICT Risk Officer |
| Sign off contract clauses | Legal |
| Classify evidence / sign off security | Security Officer |
| Sign off data protection | DPO |
| Attest the Register of Information | ICT Risk Officer |
| Attest criticality of own functions | Business Owner |
| Read everything (no changes) | Auditor |

Retrieva is **default-deny**: if your role doesn't explicitly grant an action, you can't do it, and
the relevant buttons won't appear. If something you expect is missing, it's usually a role question —
ask your Entity Admin.
