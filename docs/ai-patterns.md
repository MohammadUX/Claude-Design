# AI product patterns — inventory and where Convene uses them

Research date: October 2026.

The baseline in 2026 is no longer "does it have AI". Inline citations with hover
preview are table stakes; the differentiators are **source ranking**, **surfacing the
reasoning chain**, and **what the UI does before a consequential action runs**.

This document is the pattern inventory, then the specific commitment: which pattern
appears on which Convene screen, and why.

---

## A. Trust patterns — making a claim checkable

### A1. Inline citation chip
A compact numbered chip immediately after the specific claim it supports — not at the
end of the paragraph, not at the end of the answer. Perplexity's convention.

- **Anatomy:** `[n]` chip, 16–18px tall, tinted surface, 2px gap from the preceding word.
- **Hover/tap:** popover with source title, 50–100 word snippet, deep link.
- **Rule:** one chip per claim. A sentence with three claims gets three chips.

### A2. Evidence popover
The hover card itself. Gives on-demand detail without losing reading position.
Must contain enough to *decide* — not just a title.

### A3. Source list / evidence drawer
A persistent list of everything the answer drew on. NotebookLM makes this a permanent
sidebar that doubles as a knowledge-base manager; Perplexity renders it as cards
(title, URL, snippet, preview image) in the same shape across every view.

### A4. Deep link to the exact passage
NotebookLM scrolls to the cited paragraph in the source document. Perplexity uses text-fragment
URLs on the open web. The citation isn't finished until it lands you on the evidence.

### A5. Confidence indicator
Tied to citation quality, not vibes. Must be legible as *why*: how many independent
signals, how recent, how direct.

### A6. Source scoping control
"Answering from: [your past events] [public profiles] [connected calendar]" with toggles.
Gives the user control over the retrieval set, and makes the absence of a source explicit.

### A7. Graceful uncertainty
An explicit "I can't verify this from your data" state. The product's credibility is
set by what it refuses to claim, not by what it asserts.

---

## B. Agency patterns — what happens before something irreversible

### B1. Staged action / proposal card
The model stages an action and stops. Nothing has run. The full payload is inspectable:
**action, target, content, impact.** This is the single most important pattern for any
AI that touches money or sends messages to real humans.

### B2. Approval gate
The staged action waits for an explicit human decision. Approve / Edit / Discard.

### B3. Confidence-based routing
Rather than queueing every action for a human, set a threshold. Above it, auto-execute;
below it, escalate. Solves the approval-queue bottleneck — and the threshold itself
should be a visible, user-owned setting.

### B4. Step ledger
A vertical list of steps, one line each with a status glyph, collapsed by default.
Tool-call detail nests *inside* its step so input and output stay attached to it.

### B5. Undo window
A reversible period after execution. Cheaper than a confirmation dialog and less
annoying. Pairs with B3: auto-executed actions get a longer undo.

### B6. Scope and blast-radius preview
Before a bulk action: "this will email 212 people" / "this will discount 40 tickets,
est. −$1,840 revenue". State the cost in the units the user cares about.

---

## C. Interaction patterns

### C1. Suggested-action chips
Entry points for people who don't know what to ask. Asana, ClickUp and Seline all open
their assistant with a scoped list rather than an empty box.
([Asana](https://mobbin.com/screens/f2b651ef-bce1-464c-9c47-52f2fb187238) ·
[ClickUp](https://mobbin.com/screens/eee7da65-c3d6-49a3-8b32-0cf3d64e5730) ·
[Seline](https://mobbin.com/screens/33f047c0-7e1c-4f29-a65b-a25189a5e5ff))

### C2. Streaming + skeleton states
Show structure arriving, not a spinner.

### C3. Inline feedback affordance
Thumbs, or better, a domain-specific correction ("not a fit" on a match). A
domain-specific signal is worth more than a thumbs-down because it's actionable.

### C4. Assistant as panel, not page
ClickUp, HoneyBook, Asana and Seline all dock the assistant beside the work rather than
routing to a separate destination. Convene follows this: **the copilot is never a page.**

---

## D. Anti-patterns to avoid

| Anti-pattern | Why it fails |
|---|---|
| Citations at paragraph end | Can't tell which claim each source supports. |
| Confidence as a bare % | Unfalsifiable. 73% of what? |
| Chat as the only surface | Forces recall over recognition; hides capability. |
| AI that writes directly into a field with no diff | User can't see what changed. |
| Decorative sparkles on a deterministic feature | Burns trust for every genuinely probabilistic feature. |
| Bulk action with no blast-radius preview | The one case where a confirm dialog is non-negotiable. |
| Infinite agent autonomy on money | Never. Money moves behind an approval gate. |

---

## E. Convene's commitment — pattern → screen

Convene's AI does exactly one job: **match people to rooms, and rooms to people.**
Every AI surface below is an expression of that one job.

| Screen | Patterns used | What it does |
|---|---|---|
| **discover** | A1, A2, A5, A6, C1, C2, C3 | Natural-language event search. Each result carries a fit score with a *why*: "3 signals" chips that expand to the actual evidence (past events attended, role, mutual connections). Source scoping shows what it's reading. |
| **event** | A1, A2, A4, A5, A7 | "Why you'd fit here" card. Named people you'd meet, each claim cited to a profile field. Explicit low-confidence state when the signal is thin. |
| **checkout** | — | **Deliberately zero AI.** Payment is deterministic. Nothing probabilistic goes near the money path. |
| **dashboard** | B1, B2, B6, C1, C4 | Copilot panel proposes moves; each is a staged action card with blast radius. Nothing auto-fires. |
| **create** | A5, B1, C2 | Predicted reach from the match graph, with the segment breakdown it's based on. Staged ticket-tier suggestion the organizer can edit. |
| **tickets** | B1, B6 | Proposes a tier structure; shows projected revenue and composition impact side by side. |
| **guests** | A1, A2, A3, A5, B3, C3 | **The core screen.** Waitlist ranked by fit instead of FIFO. Every rank has an expandable evidence list. Confidence routing: high-fit auto-approve above a threshold the organizer sets. |
| **money** | B1, B2, B5 | Refund and payout proposals only. Approval gate on everything. Never auto-executes. |
| **coupons** | A1, B1, B6, C3 | Targets a code at an under-represented segment. Shows est. revenue cost *and* est. composition change, cited to the audience data. |
| **audience** | A1, A2, A3, A4, A5, A6, B1, B6 | The evidence drawer in full. Lookalike invite lists, every person cited to the signals that surfaced them. |

### The rule that holds it together
**Probabilistic features carry evidence. Deterministic features carry none.**
A fit score is a claim and gets cited. A ticket price is a fact and doesn't.
Mixing the two is how products teach users to ignore both.

---

## Sources

- [AI citation and source UI patterns 2026](https://www.aydesign.ai/blog/ai-citation-source-ui-patterns-2026)
- [AI RAG citation UX patterns 2026](https://www.aydesign.ai/blog/ai-rag-citation-ux-design-patterns-2026)
- [Perplexity citations UX teardown](https://aiuxplayground.com/teardowns/perplexity/citations/)
- [Shape of AI — citations pattern](https://www.shapeof.ai/patterns/citations)
- [16 AI agent UI design patterns](https://www.setproduct.com/blog/ai-agent-ui-design-patterns)
- [Human-in-the-loop AI agents: implementation patterns](https://www.buildmvpfast.com/blog/human-in-the-loop-ai-agents-implementation-patterns-2026)
- [Human-in-the-loop UX guide 2026](https://aiuxplayground.com/guides/how-to-design-human-in-the-loop/)
- [8 UX patterns for AI-native products in 2026](https://medium.com/design-bootcamp/8-ux-patterns-for-ai-native-workflows-in-2026-c469c35d7513)
- [Magentic-UI: towards human-in-the-loop agentic systems](https://arxiv.org/pdf/2507.22358)
- [Patterns for a new generation: AI and agents](https://arxiv.org/pdf/2506.09696)
- Assistant-panel screens curated by [Mobbin](https://mobbin.com) (linked inline)
