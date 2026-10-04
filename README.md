# Convene

**An event platform where the guest list is the product.** A concept design piece —
ten screens covering event creation, ticketing, payments, coupons, and two-sided AI matchmaking.

> Luma and Eventbrite optimise for selling a ticket.
> Convene optimises for who ends up in the room.

## Run it

No build step, no dependencies. Open `index.html` in a browser, or:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## The screens

**Attendee**
| | Screen | What it shows |
|---|---|---|
| 01 | [`discover.html`](discover.html) | Natural-language search, fit-ranked results, cited evidence, one deliberate refusal state |
| 02 | [`event.html`](event.html) | Public event page — named people you'd meet, with the evidence |
| 03 | [`checkout.html`](checkout.html) | Tiers, coupon, itemised fees, ticket as an object. Zero AI, on purpose |

**Organizer**
| | Screen | What it shows |
|---|---|---|
| 04 | [`dashboard.html`](dashboard.html) | Console overview with the docked copilot and staged proposals |
| 05 | [`create.html`](create.html) | Six-field creation plus a projected-composition estimate |
| 06 | [`tickets.html`](tickets.html) | Tiers, approval, questions, absorb-or-pass-on fees |
| 07 | [`guests.html`](guests.html) | **Core screen** — 14 requests, 8 seats, ranked by fit not arrival |
| 08 | [`money.html`](money.html) | Balance, payouts, ledger, refunds, dispute packet |
| 09 | [`coupons.html`](coupons.html) | Codes reported on revenue *and* room composition |
| 10 | [`audience.html`](audience.html) | Segments, lifetime value, full evidence drawer |

[`index.html`](index.html) is the case-study cover page linking all ten.

## Documentation

- [`docs/research.md`](docs/research.md) — competitive teardown (Luma, Eventbrite, Posh, Partiful) with screen references
- [`docs/ai-patterns.md`](docs/ai-patterns.md) — AI product pattern inventory, anti-patterns, and which screen uses what
- [`docs/case-study.md`](docs/case-study.md) — the full case study: problem, positioning, decisions, trade-offs

## Design system

| File | Contents |
|---|---|
| `assets/css/tokens.css` | Colour, type, space, radius, elevation, motion. Full light + dark theme |
| `assets/css/app.css` | Base, layout shells, buttons, forms, tables, cards, overlays |
| `assets/css/patterns.css` | AI primitives (citation chip, confidence meter, staged action, blast radius, step ledger) and money primitives (fee lines, ledger rows, tiers, ticket object) |
| `assets/js/app.js` | Prototype behaviour only — ~320 lines, no dependencies |

**The rule that governs the AI:** probabilistic features carry evidence, deterministic features
carry none. A fit score is a claim and gets a citation. A ticket price is a fact and doesn't.

## A note on what this is

This is a **design deliverable**, not an application. There is no backend, no database and no
payment processing. The JavaScript only makes the mockup demonstrable — coupons apply, totals
recalculate, drawers open, dark mode flips. Every figure shown is invented.

No affiliation with Luma, Eventbrite, Posh or Partiful.
