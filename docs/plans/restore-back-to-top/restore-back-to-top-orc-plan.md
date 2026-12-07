---
name: restore-back-to-top
type: orc-plan
render_with_liquid: false
status: COMPLETED
source_brainstorm: none
planner: sonnet (high)
implementer: codex gpt-6.1-terra (medium)
dispatch: ctx_cc3dd5364b68
created: 2026-11-11
---
# Plan: Restore site-wide back-to-top button

## Plan (approved)

## Summary

Add the button once in `_layouts/default.html` through a new include, `_includes/back-to-top.html`. Its behavior lives in a new deferred file, `assets/js/back-to-top.js`, and its styling in a new section at the end of `assets/css/main.css`. The old behavior stays: hidden at the top, fades in after scrolling, click scrolls to top. It adds reduced-motion handling, a real accessible hidden state, and theme-token styling in the same language as the theme toggle and the consent panel. A new Playwright spec covers dark and light at 1280px and 375px, keyboard use, and the consent modal.

## Verified facts

- **i18n key.** `layout.back_to_top: "Back to Top"` still exists in `_data/i18n/en/strings.yml` (line 110). No string change is needed. `default.html` already defines `t` on its first lines, so `{{ t.layout.back_to_top | default: 'Back to Top' }}` works.
- **Old implementation.**
  - Markup in `_layouts/base.html`: `<button id="back-to-top" title=...>↑</button>`, placed after `</body>` (invalid).
  - Script: an inline `DOMContentLoaded` handler. It showed the button when `pageYOffset > 200` and used `setTimeout` plus `display:none` to hide it.
  - Click did `scrollTo({top:0, behavior:'smooth'})`.
  - CSS lived in the deleted `assets/css/style.scss`: fixed, bottom/right 20px, 50px circle, `rgba(0,0,0,.5)`. At 600px it became 44px with 16px offsets, and at 480px 40px with 12px offsets.
  - Do not copy the markup, script or CSS. The structure was invalid and it used hard-coded colors.
- **Where scripts load.** Scripts are `<script defer src=...>` in the `<head>` of `default.html`. `docs/styling-guide.md` ("Scripts and analytics metadata") says the only inline script is the theme boot script. So the new JS must be a file in `assets/js/`.
- **Tokens (`assets/css/main.css`).**
  - Dark `:root`: `--bg #0d0f0e`, `--surface #151918`, `--surface2 #1c2220`, `--border #2a3330`, `--text`, `--muted #88978f`, `--green #4ade80`, `--green-rgb`.
  - `[data-theme="light"]` overrides: `--surface #fff`, `--surface2 #edf2ef`, `--border #d3ddd7`, `--muted #627870`.
  - `--green-rgb` is defined only in `:root` and is inherited in light.
- **Patterns to match.**
  - `.theme-toggle-btn` (~line 311): `surface2` background, `1px var(--border)`, hover `border-color: var(--green)`, `transition: border-color .2s`.
  - Consent panel: `background: color-mix(in srgb, var(--surface) 94%, transparent)`, `box-shadow: 0 12px 28px rgba(0,0,0,.18)`.
  - Focus ring on `.chip:focus-visible`, `.btn:focus-visible` (~line 2016): `outline: 2px solid rgba(var(--green-rgb), .42); outline-offset: 2px`.
  - Icons are inline SVG: `viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"`.
  - The chip jump button uses a target glyph, and nav arrows are chevrons. The back-to-top icon is therefore a plain arrow, which no existing control uses.
- **Fixed and z-index stack.**
  - Nav is `position: sticky; z-index: 100`. Dropdown inside the nav is 1000.
  - `body::before` grid texture is fixed at `-1`.
  - `.analytics-consent-modal` is fixed, full width, bottom 0, `z-index: 2000`, with `pointer-events: none` on the wrapper and `auto` on the panel.
  - The panel is a column on mobile (<=720px), so its height varies.
  - The consent modal toggles `document.body.classList 'consent-modal-open'`.
  - The "online" Discord pill is inside the nav, not fixed. There are no other fixed bottom-right elements.
  - `body.consent-modal-open` currently only sets `overflow: auto`.
- **Other facts.**
  - `wiki-recipes.js` uses `scrollIntoView` with a `prefers-reduced-motion` check. That is the in-repo reduced-motion pattern to mirror.
  - All pages use `default.html`, directly or through nested layouts.
  - The footer is centered Space Mono text and has no right-aligned content. The last footer link is the RSS `<a>`.
- **Visual snapshots.** `visual.spec.js` uses `toHaveScreenshot({fullPage:true})` with `maxDiffPixels: 0`, at the scroll top, with consent pre-declined. A hidden button (`visibility:hidden`) leaves them pixel-identical. Page heights are 1826 to 7864px, so all are scrollable.

## Design decisions

1. **Markup in a new include, `_includes/back-to-top.html`, included as the last element in `<body>` of `default.html`**, after the consent modal. This follows the `theme-toggle` and `footer` include pattern. Last in DOM order makes it the last tab stop, and it fixes the invalid placement after `</body>`.
2. **JS is a new file, `assets/js/back-to-top.js`, loaded deferred in `<head>`** with the other scripts. Inline scripts are disallowed by the styling guide.
3. **Element:** `<button type="button" id="back-to-top" class="back-to-top" aria-label="{{ t.layout.back_to_top | default: 'Back to Top' }}" title="same">` with an inline SVG arrow-up. It keeps the old `id` and gains a class. Using `aria-label` avoids the old "↑" glyph being read aloud.
4. **Icon:** plain arrow-up, `<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>`, stroke 2, round caps and joins, 20x20 inside the button. Reason: it is unambiguous "scroll up". A chevron is not used because it reads as a dropdown, which the user disliked on the chip jump.
5. **Threshold:** show when `window.scrollY > 300`. Hide at or below. The old value was 200. Reason: avoids flicker on small scrolls and is still trivially reachable in tests.
6. **Scroll listener:** passive, `requestAnimationFrame`-throttled. State is evaluated once at init, so reload with a restored scroll position works. The `is-visible` class is toggled only on change.
7. **Hidden state is CSS-only.** The default is `opacity:0; visibility:hidden; pointer-events:none; transform:translateY(8px)`. `.is-visible` sets `opacity:1; visibility:visible; pointer-events:auto; transform:none`. Visibility is delayed on hide with `transition: opacity .2s, transform .2s, visibility 0s linear .2s`, and the delay is 0 on show. A hidden button is thereby not focusable, not announced, and not clickable. No `aria-hidden` or `display:none` is needed. Without JS the button never appears, which is acceptable.
8. **Click:** `window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'})`. The media query is read at click time, mirroring `wiki-recipes.js`. After the click, focus moves to `.nav-logo` with `focus({preventScroll:true})`. Reason: the button turns invisible at the top and would otherwise drop keyboard focus to `<body>`. A programmatic focus after a mouse click does not draw a focus ring.
9. **Position and size.**
   - Desktop: fixed, 44x44 circle, `right: max(1.5rem, env(safe-area-inset-right))`, `bottom: max(1.5rem, env(safe-area-inset-bottom))`.
   - Max-width 600px: still 44x44 (touch target), offsets `1rem`.
   - Reason: it matches the site's rem spacing and the old breakpoint, and 44px is the touch target size.
10. **Z-index 900.** Above page content and below the nav dropdown (1000) and consent modal (2000). It is never under the nav (they are on opposite screen edges).
11. **Consent modal interaction:** `body.consent-modal-open .back-to-top` forces `opacity:0; visibility:hidden; pointer-events:none`, with no delay. Specificity `(0,2,1)` beats `.back-to-top.is-visible` `(0,2,0)`. Reason: the modal is full-width at the bottom and its height varies, so any fixed offset could overlap it on 375px. The button returns after the choice. Lifting the button above the modal was rejected as fragile.
12. **Theme styling uses tokens only:**
    - `background: color-mix(in srgb, var(--surface) 94%, transparent)`.
    - `border: 1px solid var(--border)`.
    - `color: var(--muted)`.
    - Hover and focus-visible: `border-color: var(--green)`, `color: var(--text)`, `background: var(--surface2)`.
    - Shadow: `0 8px 20px rgba(0,0,0,.28)` dark, and a `[data-theme="light"]` override of `0 8px 20px rgba(26,36,32,.14)`.
    - No hex values and no light-only color overrides other than the shadow. Reason: the tokens flip automatically, which gives a native look.
13. **Focus ring:** `.back-to-top:focus-visible { outline: 2px solid var(--green); outline-offset: 3px; }`. This is stronger than the `.42` alpha ring on chips because a floating control over arbitrary content needs a visible ring.
14. **Reduced motion:** `@media (prefers-reduced-motion: reduce)` sets `transition: none; transform: none` on the button.
15. **Docs:** add a short back-to-top entry to `docs/styling-guide.md`. This is minor and optional.

## Phases

### P1: Button markup, script, and styling
- **Goal:** the working button site-wide.
- **depends_on:** none.
- **Files:**
  - Create `_includes/back-to-top.html` and `assets/js/back-to-top.js`.
  - Modify `_layouts/default.html` and `assets/css/main.css`.
- **Steps:**
  1. Create `_includes/back-to-top.html`. It holds the `<button>` from decision 3 with the SVG from decision 4. It needs no `{% assign t %}` because `t` is inherited from the layout. Add a fallback `| default: 'Back to Top'`.
  2. Edit `default.html`. Add `{%- include back-to-top.html -%}` immediately after the consent modal `</div>`, before the "Scripts are deferred" comment. Add `<script defer src="{{ '/assets/js/back-to-top.js' | relative_url }}"></script>` after the `consent-modal.js` line.
  3. Create `assets/js/back-to-top.js`. Write it as an IIFE in the style of `consent-modal.js`:
     - Get `#back-to-top` and return if it is missing.
     - Define a `THRESHOLD` of 300 and an `update()` that toggles `is-visible`.
     - Add a passive scroll listener, rAF-throttled, plus a call to `update()` at init.
     - Add the click handler from decision 8.
  4. Append a "Back to top" section to the end of `main.css`, using the file's `/* === Section N — ... === */` header style and the next section number. Implement decisions 7, 9 to 14, including the 600px media query and the `consent-modal-open` rule (placed after the `.is-visible` rule).
- **Acceptance criteria:**
  - The button exists once in the rendered HTML of every page type.
  - It is invisible and unfocusable at scroll 0.
  - It appears after scrolling past 300px, and a click returns to top.
  - Light and dark both render from tokens.
  - Existing visual snapshots are unchanged.
- **Checks:**
  - `bundle exec jekyll build` completes with no errors or new warnings.
  - Inspect `_site/index.html` and the built recipes page (output path may vary, e.g. `_site/minecraft-mod/frightsdelight/wiki/1.21.1/recipes.html` or `_site/frightsdelight/wiki/1.21.1/recipes.html`): each has exactly one `id="back-to-top"` with `aria-label="Back to Top"`.
  - `cd _e2e; npx playwright test visual.spec.js` passes with no snapshot diffs. Kill any server already on port 4000 first, because `reuseExistingServer: true` would serve a stale `_site`.
- **parallel_safe:** no
- **effort:** medium

### P2: Playwright spec
- **Goal:** automated coverage.
- **depends_on:** P1.
- **Files:** create `_e2e/tests/back-to-top.spec.js`. No other file.
- **Steps:** use `const { test, expect } = require('@playwright/test'); const { prepare } = require('./helpers');`. Use `page.emulateMedia({ reducedMotion: 'reduce' })` where determinism is needed, and a default-motion test for smooth scrolling with `expect.poll(..., { timeout: 5000 })`. Tests:
  1. **Theme and viewport matrix.** `for theme of ['dark','light']` x `for width of [1280, 375]` at height 800, on `/frightsdelight/wiki/1.21.1/recipes.html`:
     - At top, `#back-to-top` is hidden (`toBeHidden`) and has `visibility: hidden`.
     - `btn.focus()` does not make it `document.activeElement`.
     - After `page.evaluate(() => window.scrollTo(0, 1200))` it is visible with opacity 1 (poll via `toHaveCSS('opacity','1')`).
     - It has accessible name "Back to Top" (`getByRole('button', {name:'Back to Top'})`).
     - Bounding box is within the viewport, with `viewport.width - (x+width)` and `viewport.height - (y+height)` about 24px at 1280 and about 16px at 375.
     - `border-top-color` equals `rgb(42, 51, 48)` (dark) or `rgb(211, 221, 215)` (light).
     - Click, then `expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)`.
     - After that it is hidden again.
  2. **Page types** at 1280, dark. Pages are `/`, `/frightsdelight/`, `/frightsdelight/wiki/1.21.1/home.html`, `/frightsdelight/wiki/1.21.1/recipes.html`, `/frightsdelight/changelog.html`, `/recent-updates/`, and one changelog post reached by clicking the first `.mod-changelog-title a` on the changelog page. For each, scroll to `document.documentElement.scrollHeight` and assert visible. Click and assert `scrollY` is 0 (with reduced motion). Before each scroll, assert `scrollHeight - innerHeight > 300` so a too-short page fails loudly. If a route 404s (for example `/recent-updates/`), swap it for a real route and note the change.
  3. **Keyboard.** At 1280 and in both themes: scroll down, `page.locator('.site-footer a').last().focus()`, press Tab, and expect `#back-to-top` focused. Expect its computed `outline-style` to not be `none` and its `outline-width` to be `2px`. Press Enter and expect `scrollY` to reach 0 and `.nav-logo` to be focused.
  4. **Consent modal.** `prepare(page, { consent:false })`, then scroll after the modal is visible. Expect the button hidden while the modal is open, at 375 and at 1280. Click `[data-consent-decline]`, then expect the button visible.
  5. **Smooth scroll path** (no reduced motion), one case: click and poll `scrollY` to 0.
- **Acceptance criteria:** all new tests pass. No pre-existing test changes.
- **Checks:** `cd _e2e; npx playwright test back-to-top.spec.js` passes.
- **parallel_safe:** no
- **effort:** medium

### P3: Full regression run, visual check, and docs
- **Goal:** confirm nothing else regressed and record the component.
- **depends_on:** P1 and P2.
- **Files:** modify `docs/styling-guide.md` only.
- **Steps:**
  1. Run the full suite and the Jekyll build (checks below).
  2. Optionally take manual or temporary Playwright screenshots of the scrolled recipes page in both themes at 1280 and 375 (outside the repo) to confirm the button is not clipped by the footer text. If it overlaps footer text, do not hide it near the footer (out of scope). Report it instead.
  3. Add a short "Back to top" entry to `docs/styling-guide.md` near "Navigation Components". It covers the include, JS file, 300px threshold, token use, the consent-modal hide rule, and the z-index 900 layer.
- **Acceptance criteria:** the full suite is green. The docs mention the component.
- **Checks:** see overall.
- **parallel_safe:** no
- **effort:** low

## Acceptance criteria (overall)

- The button appears bottom-right after scrolling past 300px on home, mod home, wiki home, recipes, changelog, recent updates and a post. It is hidden at the top.
- Click scrolls to top: smooth by default, instant under `prefers-reduced-motion`.
- Keyboard use works: Tab reaches it, there is a visible 2px green ring, and Enter works. The hidden button is not focusable.
- Dark and light use the same tokens and look consistent with the theme toggle and consent panel.
- No overlap with the consent modal (the button hides while it is open) at 1280px and 375px.
- No existing snapshot changes.
- The Jekyll build is clean.

## Checks (overall)

Run from the repo root unless noted.
- `bundle exec jekyll build` completes with exit code 0 and no new warnings.
- Stop any process already on port 4000.
- `cd _e2e; npm test` has all tests passing, including the existing visual snapshots with zero diff.
- `cd _e2e; npx playwright test back-to-top.spec.js` is also run on its own.
- `ruby run_tests.rb` is unverified. Run it if it is the repo's Ruby test entry point, and confirm it still passes.
- Playwright needs Chromium installed. If it is not, `npx playwright install chromium` is required first. If that is not possible, the e2e checks cannot be run and must be reported as unrun.

## Risks and open questions

- **Stale server.** `reuseExistingServer: true` plus `--no-watch` means an already-running Jekyll on port 4000 serves old output. Kill it before testing.
- **Focus ring contrast.** `var(--green)` on white is a low contrast ratio in light theme. The 3px offset and 2px width mitigate it. If stricter contrast is wanted in light, a `[data-theme="light"]` override is a follow-up.
- **Footer overlap.** At the page bottom the button can sit over the centered footer text on 375px. Hiding near the footer is out of scope. Flag it in the P3 report if it is visible.
- **`color-mix`.** Browser support is the same as the existing consent panel, so there is no new risk.
- **Route assumptions.** `/recent-updates/` and the post route are unverified. P2 says to adjust them if they fail.
- **Open question (non-blocking).** Is it acceptable that the button hides while the consent modal is open, instead of lifting above it? This plan assumes yes.

## Out of scope / do not touch

- Progress ring, hiding near the footer, any redesign.
- Nav, recipe pages, chips, and other layouts' content.
- Other languages, and any `strings.yml` edit.
- Commits.
- Existing snapshot images.
- Existing tests.
- The deleted `style.scss` content. It stays a stub.

## Run log
### 1. Implementer started (2026-11-11)
Codex, model gpt-6.1-terra (medium), dispatch ctx_cc3dd5364b68, kept open. Terra is instructed to delegate each phase to gpt-6-luna subagents.
### 2. Build blocker resolved (2026-11-11)
After P1, the implementer asked for help: Jekyll parsed this plan file as Liquid (it has front matter) and its Liquid snippets broke the build and the Playwright web server. Coordinator added `render_with_liquid: false` to the plan front matter; `bundle exec jekyll build` is clean. Implementer told to resume with P2 and P3.
### 3. Implementer report (2026-11-11)
STATUS: done. Luna subagents (gpt-6-luna): luna_phase_1 (medium, P1), luna_phase_2 (medium, P2), luna_phase_3 (low, P3). Files: _includes/back-to-top.html, assets/js/back-to-top.js, _layouts/default.html, assets/css/main.css, _e2e/tests/back-to-top.spec.js, docs/styling-guide.md. Checks: jekyll build pass; visual.spec.js 16 pass; back-to-top.spec.js 8 pass; full e2e npm test 40 pass; ruby run_tests.rb pass (46 runs). Deviation: changelog post test uses a 300px viewport because the post is short at default height. Open issues: none reported. Note: it took three turns (the worker ended early twice and was nudged), and the plan file needed render_with_liquid: false.
### 4. Wrap-up (2026-11-11)
User skipped review. Built: site-wide back-to-top button (include, JS, CSS, e2e spec, styling-guide entry). All reported checks passed (build, 16 visual, 8 new, 40 full e2e, 46 ruby). Models: gpt-6.1-terra orchestrating gpt-6-luna (luna_phase_1/2/3). Open: visual look at 1280/375 in both themes and footer overlap on mobile not seen by a human.
<!-- run-log-end -->
