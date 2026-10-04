# Convene

**An iOS event app where the guest list is the product.** A portfolio design concept:
ten iPhone screens covering event creation, ticketing, payments, promo codes and two-sided
AI matchmaking.

> Luma and Eventbrite are very good at selling tickets.
> Convene is built around who ends up in the room.

## Open it

Start at **[`mobile/index.html`](mobile/index.html)**, the gallery of all ten screens in phone
frames. Click any phone to use that screen. On a desktop browser each screen renders inside an
iPhone frame; on a real phone it fills the screen.

No build step and no dependencies. Double-click the file, or run:

```bash
python3 -m http.server 8000   # then open http://localhost:8000/mobile/
```

## The screens

**Guest**
| | Screen | What it shows |
|---|---|---|
| 01 | [`discover`](mobile/discover.html) | Search by who you want to meet; every match explains why |
| 02 | [`event`](mobile/event.html) | Named people you'd meet, the room's makeup, "Request a seat" |
| 03 | [`checkout`](mobile/checkout.html) | Ticket types, promo code, each fee on its own line, ticket with QR. No AI, on purpose |

**Host**
| | Screen | What it shows |
|---|---|---|
| 04 | [`host`](mobile/host.html) | Sales, next payout, decisions waiting, one copilot suggestion |
| 05 | [`create`](mobile/create.html) | Six fields to publish, plus who the event would reach |
| 06 | [`tickets`](mobile/tickets.html) | Ticket types, approval, questions, fees switch with live preview |
| 07 | [`guests`](mobile/guests.html) | **Main screen.** 14 requests, 8 seats, ranked by fit instead of arrival time |
| 08 | [`money`](mobile/money.html) | Balance, payouts, refunds, dispute evidence |
| 09 | [`promos`](mobile/promos.html) | Codes reported by money given away *and* who they brought in |
| 10 | [`audience`](mobile/audience.html) | Members ranked by fit, with every score broken down |

## Images for Figma, Behance or a case study

`mobile/shots/` has a 2x PNG (780×1688) of every screen's first view.
`mobile/shots/full/` has full-length scroll captures of the same screens.

## Design system

| File | Contents |
|---|---|
| `assets/css/tokens.css` | Colours, type, spacing, radius, shadows. Light and dark themes |
| `assets/css/patterns.css` | AI pieces (citation markers, confidence, suggestion cards) and money pieces (fee lines, tickets, QR ticket) |
| `assets/css/mobile.css` | iOS layer: device frame, status bar, nav bar, tab bar, sheets, switches, segmented controls |
| `assets/css/app.css` | Base styles and shared components |
| `assets/js/app.js` | Prototype behaviour only: coupons apply, totals update, sheets open, dark mode |

**The rule behind the AI:** if a number is a guess, like a fit score, it shows its evidence.
If it's a fact, like a ticket price, it doesn't.

## Documentation

- [`docs/research.md`](docs/research.md): competitor teardown (Luma, Eventbrite, Posh, Partiful)
- [`docs/ai-patterns.md`](docs/ai-patterns.md): AI product patterns, anti-patterns, and where each is used
- [`docs/case-study.md`](docs/case-study.md): the full case study

## Earlier desktop version

The `*.html` files at the repo root are an earlier desktop web version of the same concept.
They are superseded by `mobile/`.

## What this is

A **design deliverable**, not a working app. No backend, no database, no real payments.
All people, events and figures are made up. Not affiliated with Luma, Eventbrite, Posh or Partiful.
