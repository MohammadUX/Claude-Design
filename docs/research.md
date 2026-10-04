# Competitive teardown — event platforms

Research date: October 2026. Sources are listed at the bottom; Mobbin screen
references are linked inline where a claim comes from reading an actual screen.

---

## 1. The landscape

| Platform | Shape of the product | Ticket fee | Where it wins | Where it leaves a gap |
|---|---|---|---|---|
| **Luma** | Calendar-shaped. Recurring events, subscriber calendars, clean event pages. | 5% + Stripe (0% on Plus, $59/mo annual) | Fastest create-to-publish. Visible RSVP roster is social proof nobody matches. | Guest list is a *record*, not a *lever*. No composition control. |
| **Eventbrite** | Marketplace. Public one-off ticketed events with built-in discovery. | % fee + per-ticket, fees shown as line items | Discovery audience. Mature promo codes, tax, refunds. | Heavy, generic, weak branding control. Organizer tools feel like 2015 admin. |
| **Posh** | Social-first nightlife. Dark, poster-led, app-gated extras. | 10% + $0.99 | Visual identity. Ticket-as-object (QR, Apple Wallet). | Narrow vertical. Thin organizer analytics. |
| **Partiful** | Casual private gatherings. Playful invites, SMS reminders. | Scales with size/price; free tickets free | Lowest friction for a party. | Added ticketing only in 2026; no API, minimal money layer. |

### What this means
The market splits on **event type**, not on **what the organizer is actually trying
to do**. Everyone sells the same primitive: a ticket. Nobody sells the outcome an
organizer is paying for — *the right people in the room*.

---

## 2. Luma teardown (primary competitor)

### Information architecture
Luma's event management page uses a flat tab bar over a single event:

`Overview · Guests · Registration · Blasts · Insights · More`

- **Overview** — invite/blast/share triple CTA, event preview card with copyable
  `lu.ma/abcd` link, When & Where block, Hosts, invite acceptance counter.
  ([screen](https://mobbin.com/screens/60f703be-0df4-4730-ad5a-0156e828dc84))
- **Guests** — "At a Glance" capacity bar (`1 guest … cap 1,000`), Invite / Check In /
  Guest List triple, then a searchable list with status pills (Going, Invited).
  ([screen](https://mobbin.com/screens/e99019a4-2fd7-4ca1-93a2-4210f176155a))
- **Registration** — three status cards (Registration Open / Event Capacity /
  Group Registration), a **Tickets** section with `+ New Ticket Type`, a Stripe
  connect nudge ("Start Selling… receive payouts daily. Set up in under 5 minutes"),
  ticket rows showing price + `Require Approval` badge + registered count,
  then **Registration Emails** (Pending Approval/Waitlist, Going, Declined) and
  **Registration Questions**.
  ([screen](https://mobbin.com/screens/e9a15838-b7c1-4961-9806-d18fa4016e87))
- **Blasts** — compose box + sent list + System Messages (Event Reminders,
  Post-Event Feedback).
  ([screen](https://mobbin.com/screens/f24b4774-3526-42a3-a53e-31ad58df9ec4))

### Mechanics worth copying
- **Approval and sales window live on the ticket type**, not the event. One event
  can mix free RSVP + paid GA + VIP, each with its own approval rule.
- **Waitlist is automatic at capacity.** Overflow registrations queue; host approves
  or declines individually or in bulk.
- **Registration questions** are typed: Text, Options, Social Profile, Company,
  Checkbox, Terms, Website.
- **Stripe, next-day payouts.** Cards, Apple/Google Pay, plus regional rails
  (iDEAL, Konbini, PayNow). Crypto (SOL/USDC) and token-gating exist.
- Editing an email opens a **right-side drawer** over the settings page rather than
  a route change — keeps context.

### Mechanics worth rejecting
- The **guest list is read-only intelligence**. You can see who's coming; you can't
  act on the *shape* of the room.
- **Waitlist is FIFO.** At capacity, the host's most valuable lever — who gets the
  last 40 seats — is resolved by who refreshed fastest.
- **Insights is attendance analytics**, not audience analytics. It answers
  "how many" and never "who".

---

## 3. Checkout and the money layer

Read from Eventbrite's purchase flow and Expedia's booking flow.

### Eventbrite — ticket picker
Promo code field sits **above** the tier list, not buried at payment. Each tier row
shows price with fees broken out inline (`$12.00  +$2.64 Fee / +$0.97 Sales Tax`),
a sales-end date, and a stepper. Invalid code → inline red state on the field:
*"Sorry, we don't recognize that code."*
([tiers](https://mobbin.com/screens/00b35169-d0ae-4784-9cb4-987ce9cc7cf5) ·
[promo flow](https://mobbin.com/flows/b6c5b114-eeb8-4815-b4f3-3990ccb295d1))

### Eventbrite — checkout
Two-column: billing form left, **persistent order summary right** showing
Subtotal / Fees (with an ⓘ) / Sales Tax / Delivery / Total. Payment methods as
stacked radio rows (card, PayPal, Google Pay). A **countdown timer** ("Time left 19:53")
holds inventory.
([checkout](https://mobbin.com/screens/f894e328-5ee2-460a-acb0-848759e4bac8))

### Expedia — coupon anti-pattern
Coupon entry is a **collapsed text link** ("Enter a coupon or promotion code") inside
the payment block. Expanding it pushes the card form down. Error copy is generic.
Lesson: don't make discount hunting push the primary task around.
([screen](https://mobbin.com/screens/7c7dff9a-a1ce-41e5-ac05-e0e2bfb6c635))

### Posh — the ticket as an object
Post-purchase, the ticket is a **card with the poster art, a QR, Add to Calendar and
Add to Apple Wallet**. The artifact feels owned, not emailed.
([screen](https://mobbin.com/screens/cb552259-2742-48b2-bddd-fac51afa4d2e))

### Fee model decisions this drives
- Fees are **always itemized**, never folded into a single number.
- Organizer chooses **absorb or pass on** — and the attendee-facing price updates live.
- Platform fee, processor fee, and tax are **three separate lines** because they have
  three different payers and three different refund behaviours.

---

## 4. Social proof

Posh's event page leads with **"Terrence and 55 others going"** plus a stacked
avatar row, above the fold, above the RSVP button.
([screen](https://mobbin.com/screens/7840765d-4ad6-4a20-b3ac-f3b0076c2302))
Luma shows the same roster idea in a calmer register.

This is the hook Convene extends: the avatar row answers *"is this busy?"* — it does
not answer *"is this for me?"*. Replacing a count with **named, evidenced fit** is
the whole product thesis.

---

## 5. Where Convene positions

> **The guest list is the product.**
> Luma and Eventbrite optimise for *selling a ticket*.
> Convene optimises for *who ends up in the room*.

Three consequences that shape every screen:

1. **Attendee side** — don't rank events by popularity or proximity. Rank by who
   you'd meet, and show the evidence for that claim.
2. **Organizer side** — the guest list becomes a composition tool: rank the waitlist
   by fit, invite evidenced lookalikes, see which segments are missing.
3. **Money layer** — discounts become a *composition* instrument. Target a coupon at
   an under-represented segment, and measure revenue *and* room-shape impact together.

Point 3 is what stops the AI being decorative. A pricing lever with an audience
rationale is a defensible product idea; a chatbot bolted to a dashboard is not.

---

## Sources

- [Luma pricing](https://luma.com/pricing) · [Luma vs Partiful](https://help.luma.com/p/luma-vs-partiful)
- [Luma vs Posh fee comparison](https://hi.events/compare/luma-vs-posh)
- [Luma vs Meetup vs Eventbrite vs Partiful (2026)](https://hiddenevents.online/blog/luma-vs-meetup-vs-eventbrite-vs-partiful/)
- [Best Luma alternatives 2026](https://socialloop.ai/best/luma-alternatives)
- [Luma event platform tips](https://party.pro/luma/)
- [Stripe Connect features](https://stripe.com/connect/features) · [Disputes on Connect platforms](https://docs.stripe.com/connect/disputes) · [Pay out to connected accounts](https://docs.stripe.com/connect/marketplace/tasks/payout)
- [What actually gets senior product designers hired in 2026](https://www.thefountaininstitute.com/blog/senior-product-designers-hired)
- Screens and flows curated by [Mobbin](https://mobbin.com) (linked inline)
