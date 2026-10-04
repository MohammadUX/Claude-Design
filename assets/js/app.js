/* ==========================================================================
   Convene — prototype interactions
   Small, dependency-free. Behaviour is declared in markup via data-* hooks
   so the HTML stays readable as a design artefact.
   ========================================================================== */
(function () {
  "use strict";

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* --- Theme ------------------------------------------------------------- */
  const THEME_KEY = "convene-theme";
  function readTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }
  function applyTheme(t) {
    if (t) document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
    $$("[data-theme-toggle]").forEach((b) => {
      const dark = t === "dark" ||
        (!t && window.matchMedia("(prefers-color-scheme: dark)").matches);
      b.setAttribute("aria-pressed", String(dark));
      const icon = $(".theme-icon", b);
      if (icon) icon.textContent = dark ? "☾" : "☀";
    });
  }
  applyTheme(readTheme());

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-theme-toggle]");
    if (!t) return;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark" ||
      (!document.documentElement.hasAttribute("data-theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    const next = isDark ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* private mode */ }
    applyTheme(next);
  });

  /* --- Toast ------------------------------------------------------------- */
  let stack = null;
  function toast(msg, opts = {}) {
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "toast-stack";
      (document.querySelector(".device") || document.body).appendChild(stack);
    }
    const el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.innerHTML = `<span>${msg}</span>`;
    if (opts.undo) {
      const u = document.createElement("button");
      u.className = "undo";
      u.type = "button";
      u.textContent = "Undo";
      u.addEventListener("click", () => {
        el.remove();
        toast("Reverted.");
        if (typeof opts.onUndo === "function") opts.onUndo();
      });
      el.appendChild(u);
    }
    stack.appendChild(el);
    setTimeout(() => el.remove(), opts.ms || (opts.undo ? 7000 : 3200));
  }
  window.toast = toast;

  /* --- Overlays: [data-open-target] / [data-close] ----------------------- */
  function setOverlay(id, open) {
    const el = document.getElementById(id);
    if (!el) return;
    el.setAttribute("data-open", String(open));
    const scrim = $(`[data-scrim-for="${id}"]`);
    if (scrim) scrim.setAttribute("data-open", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      const f = el.querySelector("[autofocus], button, a, input");
      if (f) f.focus();
    }
  }
  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-open-target]");
    if (opener) { e.preventDefault(); setOverlay(opener.dataset.openTarget, true); return; }
    const closer = e.target.closest("[data-close]");
    if (closer) { e.preventDefault(); setOverlay(closer.dataset.close, false); return; }
    const scrim = e.target.closest("[data-scrim-for]");
    if (scrim) setOverlay(scrim.dataset.scrimFor, false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    $$('[data-open="true"]').forEach((el) => { if (el.id) setOverlay(el.id, false); });
  });

  /* --- Toggle groups: [data-toggle-group] -------------------------------- */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-toggle-group] button, [data-toggle-group] .scope-chip");
    if (!btn) return;
    const group = btn.closest("[data-toggle-group]");
    if (group.dataset.toggleGroup === "multi") {
      btn.setAttribute("aria-pressed", btn.getAttribute("aria-pressed") === "true" ? "false" : "true");
    } else {
      $$("button, .scope-chip", group).forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
    }
    if (group.dataset.onChange) toast(group.dataset.onChange);
  });

  /* --- Selectable rows: [data-select-group] ------------------------------ */
  document.addEventListener("click", (e) => {
    const item = e.target.closest("[data-select-group] [data-selectable]");
    if (!item || e.target.closest("button, a, input")) return;
    const group = item.closest("[data-select-group]");
    $$("[data-selectable]", group).forEach((n) => n.setAttribute("data-selected", "false"));
    item.setAttribute("data-selected", "true");
    document.dispatchEvent(new CustomEvent("convene:select", { detail: { item, group } }));
  });

  /* --- Stepper + live order total ---------------------------------------- */
  function money(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  window.money = money;

  function recalc() {
    const root = $("[data-order]");
    if (!root) return;

    let subtotal = 0, count = 0;
    $$("[data-tier]", document).forEach((t) => {
      const qty = parseInt(t.dataset.qty || "0", 10);
      const price = parseFloat(t.dataset.price || "0");
      subtotal += qty * price;
      count += qty;
    });

    const discountPct = parseFloat(root.dataset.discountPct || "0");
    const discount = +(subtotal * (discountPct / 100)).toFixed(2);
    const afterDiscount = subtotal - discount;

    // Platform fee 5%, processor 2.9% + $0.30 per order, tax 8.875%.
    const platform  = +(afterDiscount * 0.05).toFixed(2);
    const processor = afterDiscount > 0 ? +(afterDiscount * 0.029 + 0.30).toFixed(2) : 0;
    const absorbed  = root.dataset.absorb === "true";
    const passedOn  = absorbed ? 0 : platform + processor;
    const tax       = +((afterDiscount + passedOn) * 0.08875).toFixed(2);
    const total     = +(afterDiscount + passedOn + tax).toFixed(2);

    const set = (sel, val) => { const n = $(sel, root); if (n) n.textContent = val; };
    set("[data-f-subtotal]", money(subtotal));
    set("[data-f-discount]", "−" + money(discount));
    set("[data-f-platform]", money(absorbed ? 0 : platform));
    set("[data-f-processor]", money(absorbed ? 0 : processor));
    set("[data-f-tax]", money(tax));
    set("[data-f-total]", money(total));
    set("[data-f-count]", String(count));
    set("[data-f-receive]", money(absorbed ? afterDiscount - platform - processor : afterDiscount));

    const dRow = $("[data-discount-row]", root);
    if (dRow) dRow.hidden = discount <= 0;
    const empty = $("[data-order-empty]", root);
    if (empty) empty.hidden = count > 0;
    const filled = $("[data-order-filled]", root);
    if (filled) filled.hidden = count === 0;

    $$("[data-pay-btn]").forEach((b) => {
      b.toggleAttribute("disabled", count === 0);
      const lbl = $("[data-pay-label]", b);
      if (lbl) lbl.textContent = count === 0 ? "Select a ticket" : "Pay " + money(total);
    });
  }
  window.recalc = recalc;

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-step]");
    if (!btn) return;
    const tier = btn.closest("[data-tier]");
    const max = parseInt(tier.dataset.max || "10", 10);
    let qty = parseInt(tier.dataset.qty || "0", 10);
    qty = Math.max(0, Math.min(max, qty + parseInt(btn.dataset.step, 10)));
    tier.dataset.qty = String(qty);
    const out = $("[data-qty]", tier);
    if (out) out.textContent = String(qty);
    $$("[data-step]", tier).forEach((b) => {
      const dir = parseInt(b.dataset.step, 10);
      b.toggleAttribute("disabled", (dir < 0 && qty === 0) || (dir > 0 && qty === max));
    });
    tier.setAttribute("data-selected", qty > 0 ? "true" : "false");
    recalc();
  });

  /* --- Coupon ------------------------------------------------------------ */
  const COUPONS = {
    EARLYBIRD: { pct: 20, note: "Early bird — 20% off" },
    FIRSTTIME: { pct: 25, note: "First-time attendee — 25% off" },
    COMMUNITY: { pct: 50, note: "Community rate — 50% off" }
  };
  document.addEventListener("submit", (e) => {
    const form = e.target.closest("[data-coupon-form]");
    if (!form) return;
    e.preventDefault();
    const input = $("input", form);
    const code = (input.value || "").trim().toUpperCase();
    const order = $("[data-order]");
    const err = $("[data-coupon-err]", form.parentElement) || $("[data-coupon-err]");
    const ok  = $("[data-coupon-ok]", form.parentElement) || $("[data-coupon-ok]");
    const hit = COUPONS[code];

    if (!code) return;
    if (hit) {
      input.setAttribute("aria-invalid", "false");
      if (err) err.hidden = true;
      if (ok) { ok.hidden = false; $("[data-coupon-code]", ok).textContent = code;
                $("[data-coupon-note]", ok).textContent = hit.note; }
      if (order) { order.dataset.discountPct = String(hit.pct);
                   const l = $("[data-f-discount-label]", order); if (l) l.textContent = code; }
      form.hidden = true;
      recalc();
      toast(hit.note + " applied.");
    } else {
      input.setAttribute("aria-invalid", "true");
      if (ok) ok.hidden = true;
      if (err) { err.hidden = false; }
    }
  });
  document.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-coupon-remove]");
    if (!rm) return;
    const order = $("[data-order]");
    if (order) order.dataset.discountPct = "0";
    const ok = $("[data-coupon-ok]"); if (ok) ok.hidden = true;
    const form = $("[data-coupon-form]"); if (form) { form.hidden = false; $("input", form).value = ""; }
    recalc();
    toast("Coupon removed.");
  });

  /* --- Fee absorption toggle (organizer) --------------------------------- */
  document.addEventListener("change", (e) => {
    const t = e.target.closest("[data-absorb-toggle]");
    if (!t) return;
    const order = $("[data-order]");
    if (order) order.dataset.absorb = String(t.checked);
    recalc();
    toast(t.checked ? "You now absorb fees — attendee pays face value."
                    : "Fees passed on to attendees.");
  });

  /* --- Staged actions: approve / discard (patterns B1, B2, B5) ----------- */
  document.addEventListener("click", (e) => {
    const approve = e.target.closest("[data-approve]");
    if (approve) {
      const card = approve.closest(".ai-card");
      const label = approve.dataset.approve || "Action approved";
      card.style.transition = "opacity 200ms, transform 200ms";
      card.style.opacity = "0";
      card.style.transform = "translateY(-4px)";
      setTimeout(() => { card.hidden = true; }, 200);
      toast(label, { undo: true, onUndo: () => {
        card.hidden = false; card.style.opacity = "1"; card.style.transform = "none";
      }});
      return;
    }
    const discard = e.target.closest("[data-discard]");
    if (discard) {
      const card = discard.closest(".ai-card");
      card.hidden = true;
      toast("Suggestion dismissed. Convene will stop proposing this.");
    }
  });

  /* --- Feedback (pattern C3) --------------------------------------------- */
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".feedback button");
    if (!b) return;
    const on = b.getAttribute("aria-pressed") === "true";
    $$("button", b.parentElement).forEach((x) => x.setAttribute("aria-pressed", "false"));
    b.setAttribute("aria-pressed", String(!on));
    if (!on && b.dataset.fb) toast(b.dataset.fb);
  });

  /* --- Copilot composer --------------------------------------------------- */
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-copilot-form]");
    if (!f) return;
    e.preventDefault();
    const ta = $("textarea", f);
    if (!ta.value.trim()) return;
    toast("Convene is working on it…");
    ta.value = "";
  });
  document.addEventListener("click", (e) => {
    const s = e.target.closest(".suggest");
    if (!s) return;
    const ta = $("[data-copilot-form] textarea");
    if (ta) { ta.value = s.dataset.prompt || s.textContent.trim(); ta.focus(); }
  });

  /* --- Citations: tap to open (touch has no hover) ------------------------ */
  document.addEventListener("click", (e) => {
    const chip = e.target.closest(".cite");
    if (chip && !e.target.closest(".cite-pop")) {
      e.preventDefault();
      const wasOpen = chip.getAttribute("data-open") === "true";
      $$('.cite[data-open="true"]').forEach((c) => c.removeAttribute("data-open"));
      if (!wasOpen) chip.setAttribute("data-open", "true");
      return;
    }
    if (!e.target.closest(".cite-pop")) {
      $$('.cite[data-open="true"]').forEach((c) => c.removeAttribute("data-open"));
    }
  });

  /* --- Bulk selection ------------------------------------------------------ */
  document.addEventListener("change", (e) => {
    const all = e.target.closest("[data-check-all]");
    if (all) {
      const scope = document.getElementById(all.dataset.checkAll) || document;
      $$("[data-check-item]", scope).forEach((c) => { c.checked = all.checked; });
    }
    if (all || e.target.closest("[data-check-item]")) {
      const n = $$("[data-check-item]:checked").length;
      const bar = $("[data-bulk-bar]");
      if (bar) {
        bar.hidden = n === 0;
        const c = $("[data-bulk-count]", bar);
        if (c) c.textContent = String(n);
      }
    }
  });

  /* --- Generic demo actions ------------------------------------------------ */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-toast]");
    if (t) { e.preventDefault(); toast(t.dataset.toast, { undo: t.hasAttribute("data-undoable") }); }
  });

  /* --- Init ----------------------------------------------------------------- */
  recalc();
})();
