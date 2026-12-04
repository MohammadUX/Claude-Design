# Kirk's Cafe order-ahead: project plan

Owner: Chief of Staff · Status: **waiting for your approval** · Nothing has been built yet.

## Goal

Customers order and pay on their phone before they arrive. Baristas see and manage those orders on a counter tablet. **Both devices always show the same truth about every order, the menu and whether the cafe is taking orders.**

## Your decisions

| Topic | Decision |
|---|---|
| Scope | Core order loop **+ sold-out items + pause ordering** |
| Brand | None yet, so the team defines a shared foundation |
| Payment | Pay in app (designed only, no real payments); tablet shows orders as paid |
| Sync | **Live linked prototype**: phone and tablet HTML open side by side and update each other instantly (in the browser, no server) |

## Assumptions (tell me if any are wrong)

- One cafe location, pickup only (no delivery, no table service).
- Pickup time: "As soon as possible" or a 15-minute slot later today.
- Handover by **order number + first name**. No accounts or sign-in in v1.
- Sample menu: coffee, tea, cold drinks, pastries, with sizes, milk choice and extra shots.
- English only. Phone designed at 375 px; tablet at 768 px portrait and 1024 px landscape.

## What gets built

**Customer phone:** menu → item options → cart → pickup time → checkout (pay) → live order status (Placed → Being made → Ready → Collected), plus cancelled/refunded.

**Barista tablet:** live order queue (New / In progress / Ready) → start → mark ready → mark collected; cancel with reason; sold-out switch per item; pause/resume ordering.

## The key idea: one sync contract first

To build both devices **in parallel** without drifting apart, the team first agrees on a single **sync contract**: one shared order lifecycle, one list of events, one set of status words. Both devices are built against it, and a shared sync file connects them.

```mermaid
stateDiagram-v2
    [*] --> Placed: customer pays
    Placed --> InProgress: barista starts
    InProgress --> Ready: barista marks ready
    Ready --> Collected: barista marks collected
    Placed --> Cancelled: barista cancels (refund)
    InProgress --> Cancelled: barista cancels (refund)
    Collected --> [*]
    Cancelled --> [*]
```

| Event (from) | Phone shows | Tablet shows |
|---|---|---|
| Order placed (phone) | Status: Placed, order number | New order appears at top of queue, with alert |
| Started (tablet) | "Being made" | Moves to In progress |
| Ready (tablet) | "Ready for pickup", alert | Moves to Ready |
| Collected (tablet) | "Collected, enjoy!" | Leaves the queue |
| Cancelled (tablet) | "Cancelled", reason, refund note | Leaves the queue |
| Item sold out (tablet) | Item greyed "Sold out"; carts with it show a warning | Switch shows Off |
| Ordering paused (tablet) | Banner, checkout disabled | "Paused" banner, resume button |

*(Final words are set by the UX designer at Checkpoint 1.)*

## Responsibilities

| Agent | Owns | Delivers | Doesn't do |
|---|---|---|---|
| **Chief of Staff** | Plan, briefs, order of work, questions, routing issues | This plan, briefs, final summary | Any design work |
| **UX designer** | Users, flows, states, copy, **sync contract** | `docs/order-ahead/ux/` covering users and jobs; sync contract (lifecycle, events, what each device shows); phone flow; tablet flow; all states; copy tables for both devices with **one shared status glossary** | Visual design |
| **UI designer** | Visual foundation and screens, **shared sync file** | `designs/foundation.html`; `designs/shared/sync.js` (connects the devices); phone screens in `designs/customer/`; tablet screens in `designs/barista/`; `designs/index.html` with a side-by-side demo page | Changing flows or copy |
| **Design Systems** | Shared components and rules for both devices | `design-system/inventory.md`; `design-system/specs/order-ahead.md` (which components, variants and tokens each screen uses, e.g. status badge, order card, menu item, buttons); reviews at Checkpoints 2 and 4 | Editing designs |
| **QA reviewer** | Testing against the brief | Reports in `qa/reports/`: sync tests, browser checks, accessibility, copy and consistency | Fixing anything |

## Order of work and dependencies

```mermaid
flowchart TD
    A[1a UX: sync contract + users] --> CP1{Checkpoint 1}
    B[1b UI: visual foundation] --> CP1
    CP1 --> C[2a UX: phone flow, states, copy]
    CP1 --> D[2b UX: tablet flow, states, copy]
    CP1 --> E[2c UI: shared sync.js]
    C --> F[3 Design Systems: component specs for both devices]
    D --> F
    F --> CP2{Checkpoint 2}
    CP2 --> G[4a UI: phone screens]
    CP2 --> H[4b UI: tablet screens]
    E --> G
    E --> H
    G --> CP3{Checkpoint 3: sync smoke test}
    H --> CP3
    CP3 --> I[5 QA full review + Design Systems review]
    I --> J[Fixes routed to owners, QA re-test]
    J --> CP4{Checkpoint 4: your sign-off}
```

- **Runs in parallel:** 1a with 1b · 2a, 2b and 2c together · 4a with 4b (phone and tablet built side by side).
- **Must wait:** visual screens wait for specs and the sync file; specs wait for flows; flows wait for the sync contract.

## Review checkpoints

| # | When | Who checks | What passes it | Your role |
|---|---|---|---|---|
| **CP1: Contract and look** | After 1a and 1b | Chief of Staff and Design Systems | Every event has a trigger and an outcome on **both** devices; one status word per state; foundation passes AA contrast and suits a cafe | **You approve** the sync contract and the look |
| **CP2: Ready to build** | After flows and specs | Chief of Staff and QA (completeness only) | Every screen and state (empty, loading, error, success) is listed for both devices; every UI part maps to a spec'd component; no duplicates | I report; you can skip |
| **CP3: Sync smoke test** | First phone and tablet screens wired to `sync.js` | QA | Place order on phone → appears on tablet → start/ready/collected show on phone; sold out and pause reflect instantly | I report; you can skip |
| **CP4: Final** | After full QA, Design Systems review and fixes | QA, Design Systems, Chief of Staff | No Blocker or Major issues; all "Done means" items pass; all sync scenarios pass | **You sign off** |

## What "done" looks like

- [ ] Open `designs/index.html`, launch the side-by-side demo, and complete a whole order: place it on the phone and work it through on the tablet to Collected.
- [ ] Sold out and pause on the tablet change the phone instantly; cancelling shows the reason and refund on the phone.
- [ ] Every screen has its empty, loading, error and success states, using the same status words on both devices.
- [ ] Phone works at 375 px; tablet at 768 px and 1024 px; no layout breaks.
- [ ] WCAG 2.1 AA: contrast, keyboard, focus, 44 px touch targets (larger on the tablet for busy hands).
- [ ] QA report shows no Blocker or Major issues.

## Rules for every agent

- Work only from your brief; send questions to the Chief of Staff.
- **Never delete anything.** Replacements are saved as new versions.
- Issues go back to the agent that made the work.
