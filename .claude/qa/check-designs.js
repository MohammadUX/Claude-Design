#!/usr/bin/env node
// QA browser checks for the HTML designs.
//
// Usage:
//   node .claude/qa/check-designs.js [designs-dir] [output-dir]
//   defaults: designs  qa/latest
//
// Accessibility checks use axe-core. Install it once outside the project:
//   npm install --prefix "$TMPDIR/qa-tools" axe-core
//   AXE_DIR="$TMPDIR/qa-tools/node_modules/axe-core" node .claude/qa/check-designs.js
// Without AXE_DIR (or a resolvable axe-core) the accessibility step is skipped and reported.
//
// For every .html file it records, at 375 / 768 / 1280 px:
//   - a full-page screenshot
//   - console errors and failed page errors
//   - failed requests (missing images, fonts, CSS)
//   - horizontal overflow (page wider than the viewport)
//   - small touch targets (< 44x44 px) on mobile
//   - axe-core WCAG 2.1 AA violations (once, at 1280 px)
// It also checks local links between pages, and that every page is linked from index.html.
// Results: <output-dir>/results.json and screenshots in <output-dir>/screenshots/.

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const designsDir = path.resolve(process.argv[2] || 'designs');
const outDir = path.resolve(process.argv[3] || 'qa/latest');
const shotsDir = path.join(outDir, 'screenshots');
const WIDTHS = [375, 768, 1280];

function findAxe() {
  const candidates = [];
  if (process.env.AXE_DIR) candidates.push(path.join(process.env.AXE_DIR, 'axe.min.js'));
  try { candidates.push(require.resolve('axe-core/axe.min.js')); } catch (_) {}
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function listHtml(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listHtml(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out.sort();
}

(async () => {
  if (!fs.existsSync(designsDir)) {
    console.error(`No designs folder at ${designsDir}`);
    process.exit(2);
  }
  fs.mkdirSync(shotsDir, { recursive: true });
  const axePath = findAxe();
  const files = listHtml(designsDir);
  const browser = await chromium.launch();
  const results = { designsDir, axe: axePath ? 'on' : 'skipped (axe-core not found)', pages: [] };

  for (const file of files) {
    const rel = path.relative(designsDir, file);
    const page_ = { file: rel, viewports: [], links: { broken: [] }, axe: null };

    for (const width of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      const consoleErrors = [];
      const failedRequests = [];
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
      page.on('pageerror', (e) => consoleErrors.push(String(e)));
      page.on('requestfailed', (r) => failedRequests.push(`${r.url()} (${r.failure()?.errorText})`));
      page.on('response', (r) => { if (r.status() >= 400) failedRequests.push(`${r.url()} (HTTP ${r.status()})`); });

      await page.goto('file://' + file, { waitUntil: 'load' });
      await page.waitForTimeout(300);

      const checks = await page.evaluate((w) => {
        const doc = document.documentElement;
        const overflow = doc.scrollWidth > window.innerWidth + 1;
        const small = [];
        if (w <= 375) {
          for (const el of document.querySelectorAll('a, button, input, select, textarea, [role="button"], [tabindex]')) {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.width < 44 || r.height < 44) {
              small.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} "${(el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 40)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
            }
          }
        }
        const links = [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
        return { overflow, scrollWidth: doc.scrollWidth, smallTargets: small, links };
      }, width);

      const shot = path.join(shotsDir, `${rel.replace(/[\\/]/g, '__').replace(/\.html$/, '')}@${width}.png`);
      await page.screenshot({ path: shot, fullPage: true });

      page_.viewports.push({
        width,
        screenshot: path.relative(outDir, shot),
        consoleErrors,
        failedRequests,
        horizontalOverflow: checks.overflow ? `page is ${checks.scrollWidth}px wide` : false,
        smallTouchTargets: checks.smallTargets,
      });

      if (width === 1280) {
        for (const href of checks.links) {
          if (!href || /^(https?:|mailto:|tel:|#|javascript:)/.test(href)) continue;
          const target = path.resolve(path.dirname(file), href.split('#')[0].split('?')[0]);
          if (!fs.existsSync(target)) page_.links.broken.push(href);
        }
        page_.links.all = checks.links;
        if (axePath) {
          await page.addScriptTag({ path: axePath });
          const axe = await page.evaluate(async () => {
            const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
            return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 5).map((n) => n.target.join(' ')) }));
          });
          page_.axe = axe;
        }
      }
      await ctx.close();
    }
    results.pages.push(page_);
  }

  const index = results.pages.find((p) => p.file === 'index.html');
  if (index) {
    const linked = new Set((index.links.all || []).map((h) => path.normalize(h.split('#')[0])));
    results.notLinkedFromIndex = results.pages.map((p) => p.file).filter((f) => f !== 'index.html' && !linked.has(path.normalize(f)));
  } else {
    results.notLinkedFromIndex = 'designs/index.html is missing';
  }

  await browser.close();
  fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify(results, null, 2));

  let problems = 0;
  for (const p of results.pages) {
    const n = p.viewports.reduce((s, v) => s + v.consoleErrors.length + v.failedRequests.length + (v.horizontalOverflow ? 1 : 0) + v.smallTouchTargets.length, 0)
      + p.links.broken.length + (p.axe ? p.axe.length : 0);
    problems += n;
    console.log(`${n === 0 ? 'PASS' : 'FAIL'}  ${p.file}  (${n} automated issue${n === 1 ? '' : 's'})`);
  }
  console.log(`\nAccessibility (axe): ${results.axe}`);
  console.log(`Not linked from index: ${Array.isArray(results.notLinkedFromIndex) ? (results.notLinkedFromIndex.join(', ') || 'none') : results.notLinkedFromIndex}`);
  console.log(`Results: ${path.join(outDir, 'results.json')}`);
  process.exit(problems ? 1 : 0);
})();
