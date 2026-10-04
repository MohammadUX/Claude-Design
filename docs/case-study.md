# Convene — case study

**An iOS event app where the guest list is the product.**
Concept piece, 2026. Ten iPhone screens covering event creation, ticketing, the money layer and
two-sided AI matchmaking.

---

## 1. The brief

Design an event management platform with end-to-end coverage — create an event, sell tickets,
take payments, apply coupons — plus genuine AI features. Maximum ten screens. Benchmark against
Luma.

## 2. What the research found

Four platforms, four occasions, one primitive.

| | Shape | Fee | Guest list is… |
|---|---|---|---|
| Luma | recurring community events | 5% (0% on Plus) | a record |
| Eventbrite | public ticketed events | % + per-ticket | a record |
| Posh | nightlife | 10% + $0.99 | social proof |
| Partiful | private parties | scales with size | an invite list |

They differentiate on *event type*. None differentiates on *what the organizer is trying to
achieve*. Three symptoms followed from that, and they became the design brief:

1. **The waitlist is FIFO.** At capacity, the host's most valuable decision — who gets the last
   seats — is decided by refresh speed.
2. **The guest list is read-only.** You can see who's coming. You can't see what's missing.
3. **Discounts report one axis.** A code that recruited 19 new people and a code that discounted
   54 regulars are indistinguishable in every dashboard on the market.

Full teardown, with screen references: [research.md](research.md).

## 3. Positioning

> Luma and Eventbrite optimise for selling a ticket.
> **Convene optimises for who ends up in the room.**

Room composition becomes a first-class object. Attendees rank events by who they'd meet;
organizers shape the room rather than just filling it; coupons become a composition instrument.

### Resolving a tension in the brief
The AI direction chosen was *attendee matchmaking*, but the screen budget was
organizer-weighted (7/3). Read narrowly, those pull apart — matchmaking would live on three
screens and the other seven would have no AI story.

Making matchmaking **two-sided** resolves it, and produces a better thesis than either half
alone. The same match graph serves the attendee (*which room is for me*) and the organizer
(*who is missing from my room*), and the organizer side is where it touches money.

## 4. The ten screens

**Attendee (3)** — Discover, Event page, Checkout
**Organizer (7)** — Home, Create event, Registration, Guests, Money, Promotions, Audience

The copilot is never a separate chat tab. Its suggestions appear as cards inside the screen
they're about (Hosting, Registration, Money, Promo codes, Audience), the same principle as Asana,
ClickUp, HoneyBook and Seline docking their assistants beside the work. On a phone that means
inline cards rather than a side panel.

Citations open on tap as a sheet pinned to the bottom of the screen, because a hover popover
anchored to a small chip doesn't fit a 390pt-wide display.

### The core screen: Guests
14 people want 8 seats. The queue is ordered by fit, not by request time, and every rank
expands into the evidence behind it. The rank-4 card is the important one: it says plainly
*"under FIFO this request would have taken seat one"* and offers the approve button anyway.

That card is the whole argument of the product in one component — the system has an opinion,
shows its reasoning, and does not take the decision away.

## 5. AI design

The full pattern inventory is in [ai-patterns.md](ai-patterns.md). The governing rule:

> **Probabilistic features carry evidence. Deterministic features carry none.**

A fit score is a claim: it gets a citation chip per claim, an evidence popover, a confidence
level expressed as *why* ("3 independent signals") rather than a bare percentage, and a drawer
listing every signal with its weight. A ticket price is a fact: it gets none of that.

### Patterns implemented
- **Trust** — inline citation chips, evidence popovers, deep links to the source record,
  source-scoping controls, confidence meters, an explicit refusal state.
- **Agency** — staged action cards with inspectable payloads (action / target / content /
  impact), approval gates, blast-radius previews in the user's own units, undo windows,
  confidence-based routing with a user-owned threshold, step ledgers.
- **Interaction** — suggested-action chips, skeleton states, domain-specific feedback
  ("not for me" rather than a thumbs-down).

### Anti-patterns avoided
Paragraph-level citations; confidence as a bare percentage; chat as the only surface;
bulk actions without a blast-radius preview; decorative sparkles on deterministic features;
any autonomous action that moves money.

## 6. The money layer

Modelled on Stripe Connect mechanics.

- **Three fee lines, never one.** Platform fee (5%), processing (2.9% + $0.30) and tax have
  three payers and three refund behaviours — Stripe keeps its fee on a refund, the platform
  fee returns. Collapsing them hides the one fact a guest needs at refund time.
- **Absorb or pass on**, with a live preview of what the guest actually sees. $85.00 or
  $100.18 — both honest, only one legible.
- **Payout timing as a real trade-off.** The copilot proposes weekly payouts to prevent
  negative balances, and states the cost: up to six days of working capital. It recommends;
  it doesn't decide.
- **Disputes get an evidence packet**, assembled from check-in logs, ticket records and the
  refund policy shown at purchase — but the system refuses to estimate odds of winning,
  because those criteria aren't visible to it.

## 7. Trade-offs I'd defend

1. **No AI near checkout.** The payment path must be exactly predictable. No dynamic pricing,
   no personalised urgency. Costs a flashier demo screen; buys credibility everywhere else.
2. **Fit ranking recommends, never decides.** Auto-approve exists, is off by default, and the
   threshold belongs to the organizer.
3. **Three fee lines.**
4. **The system says when it doesn't know.** One Discover result produces no score at all.
   Refusing a plausible number is what makes the other scores worth reading.
5. **Matchmaking had to reach the money layer** — via composition-targeted coupons — or it
   would have stayed a nice consumer feature bolted to the side of a business.

## 8. Riskiest assumptions

- Will organizers actually decline an earlier request in favour of a higher-ranked later one?
  This is the load-bearing assumption and the first thing to test.
- Do attendees find named-people matching flattering or invasive? The guest-list publication
  toggle is the pressure valve; it may not be sufficient.
- Does composition reporting on coupons change behaviour, or just get admired once?

## 9. Build notes

Static HTML, no framework, no build step. The iPhone screens live in `mobile/` and add one
stylesheet (`mobile.css`: device frame, status bar, nav bar, tab bar, sheets, iOS controls) on
top of the shared `tokens.css`, `app.css` and `patterns.css`, plus one ~340-line script.
`mobile/shots/` holds 2x PNG exports of every screen, first-screen and full-length. Tokens drive a full light and dark theme; the AI
primitives live in their own stylesheet so the "AI design system" is legible as a separate
layer rather than scattered through component CSS.

The JavaScript exists only to make the prototype demonstrable — coupon codes apply and
recalculate fees, drawers and modals open, staged actions approve with an undo. There is no
backend and all data is invented.
