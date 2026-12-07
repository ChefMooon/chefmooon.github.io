---
title: "Front-end polish - Implementation Plan"
plan_profile: FULL
status: COMPLETED
verification_status: PASSED
current_phase: 5 / 5
created: 2026-11-11
last_updated: 2026-11-11
---

# Overall Plan Completion Status

* **Total Phases Completed:** 5 / 5
* **Summary of Outcome:** All five phases and mandatory final validation checks are complete and passed; review removed a duplicate navigation landmark and reran affected checks. The full Playwright suite passed (28/28), Jekyll built successfully, required stylesheet/template scans passed, generated JavaScript assets were present, and the complete working tree contained no forbidden gem or backend paths. Optional user visual and heading-font attestations remain pending; the optional browser page-error assertion remains skipped.

# Specification & Overview

### 1. Scope & Objective
- **Goal:** Give the ChefMooon Jekyll site a calmer, consistent look and modular front-end code with no duplication. Non-brand pills stop using teal and red. Mod page navigation becomes accent-underlined tabs. Pill markup, inline scripts, inline styles and stylesheet duplication are cleaned up behind browser tests, so behavior and appearance stay the same except for the intended visual changes.
- **In-Scope:**
  - Non-brand pills (Roadmap, Source, Issues, Wiki Home, Item Details, Block Details, Recipes, Previous/Next/Page pagination pills, roadmap-page mod links) become neutral grey, with a green border on hover. They work in dark and light themes.
  - Brand pills (Discord, Bluesky, GitHub, Modrinth, CurseForge) keep their current colors.
  - Pill text and padding get slightly bigger.
  - One shared pill include, `_includes/pill.html`, renders every pill.
  - Mod page navigation (Home / Wiki / Changelog / Roadmap) becomes tabs. Tab text is neutral. The underline and hover use the mod's `accent_colour`, falling back to `var(--green)`.
  - Top nav shows a consistent current-section state and an explicit keyboard focus ring.
  - Color tokens for the site green and the five brand colors replace raw values in the data files and `assets/css/main.css`.
  - Layout inline `style=` attributes move into stylesheet classes.
  - The stylesheet is tidied: duplicate section headings, the `!important` overrides caused by duplicate rules, and the duplicated responsive section.
  - Inline scripts move to `assets/js/*.js`. Exception: the pre-paint theme script stays inline in `<head>`.
  - Dead includes and button images are removed once confirmed unused.
  - Playwright browser tests and before/after screenshots, in a new `_e2e/` folder.
  - `docs/styling-guide.md` is updated to match.
- **Out-of-Scope:**
  - Ruby gems, `Gemfile`, `Gemfile.lock`, `_plugins/`, `lib/`, `scripts/`, `run_tests.rb`, `_tests/`.
  - Brand pill colors.
  - Unifying heading fonts. The Space Mono / Inter split stays.
  - Content changes to mod pages, wiki or posts.
  - Merging `.btn` into the pill system. `.btn` is a form button (consent modal, recipe toolbar) and is not a pill.
  - Replacing the 46 other `rgba()` values or the nav background. Only the site green and the brand colors become tokens.
  - Running the tests in CI. They are local-only.
  - Self-hosting the fuse.js CDN script or the Google Fonts links.
  - Committing, pushing or deploying.

### 2. Technical Constraints & Architecture
- **Stack (verified):**
  - Jekyll with Liquid; baseurl is `""`. One stylesheet, `assets/css/main.css` (2338 lines). There is no `assets/js` and no `package.json`.
  - Mod ids: `breezebounce`, `colourfulclocks`, `differentdoors`, `frightsdelight`, `playfulplanes`, `ubesdelight`. Each has an `accent_colour` in `_data/minecraft_mods.yml`.
  - Test URLs: `/`, `/frightsdelight/`, `/frightsdelight/changelog.html`, `/frightsdelight/roadmap.html`, `/frightsdelight/wiki/1.21.1/home.html`, `/frightsdelight/wiki/1.21.1/recipes.html`.
  - frightsdelight's accent is `#379992`, which is `rgb(55, 153, 146)`. It supports wiki versions 1.19.2 to 1.21.11, so the version selector renders there.
- **Theme tokens (verified):** `:root` and `[data-theme="light"]` at `assets/css/main.css:4-34`. The site green is `--green: #4ade80`. There is no teal token. The raw green also appears as `rgba(74, 222, 128, …)`; for example `.btn.primary` at about line 1699.
- **Current pill system (verified):**
  - `.social-pill` at `main.css:397-418` reads `--pill-color`. Border is `1.5px solid`, padding `0.5rem 1rem`, font-size `0.75rem`.
  - Pill markup is hand-written in `_layouts/home.html:13-19`, `_layouts/roadmap.html:29-38`, `_layouts/minecraft-mod/base.html:14-19`, `_layouts/minecraft-mod/page.html:25-39` and `:87-94`, and `_layouts/minecraft-mod/wiki/base.html:25-30`.
  - Colors come from `_data/mod_buttons.yml` (teal `#2dd4bf` on 8 entries, Source `#a8aaae`, Issues `#f87171`) and `_data/socials.yml` (the `roadmap` entry is teal).
- **Current inline scripts (verified):**
  - `_layouts/default.html:144-448`, one `<script>` containing: the nav dropdown, the mobile menu, the Discord count (global `const DISCORD_SERVER_ID` and `updateDiscordCount`), and the consent modal (global names `consentModal`, `consentApi`, `openConsentModal`, `closeConsentModal`, `applyChoice`).
  - `_includes/theme-toggle.html`: a boot script (when `include.boot_script`), and a click-handler script in the `else` branch.
  - `_includes/google-analytics.html`: defines `window.__analyticsConsent` and calls `gtag`. It uses the Liquid values `site.google_analytics` and `jekyll.environment`.
  - `_layouts/minecraft-mod/wiki/base.html`: a version-selector change handler and a `.wiki-version-toggle` DOMContentLoaded handler. It also loads the fuse.js CDN script at the end.
  - `_layouts/minecraft-mod/wiki/recipes.html`: one script that defines `window.setAll`, which the inline `onclick="setAll(...)"` attributes call.
- **Inline `style=` (verified):** about 70 occurrences in `_layouts/*.html`, `_layouts/minecraft-mod/**`, `_includes/minecraft-mod/wiki/*.html`, `cookie-policy.md` and `privacy-policy.md`. Runtime `element.style.display` assignments made by JS are not template attributes and are not part of this cleanup.
- **Mods nav outline (verified):** `main.css` has no `:focus` or `outline` rule for `.nav-dropdown-trigger`, and no template or script sets `.nav-link.active`. The outlined "Mods" item is therefore the browser's default focus ring, not a bug.
- **Dead-file candidates (verified):**
  - `_includes/minecraft-mods.html` and `_includes/minecraft-mods-simple.html` are not referenced by any other source file (grep of `minecraft-mods`).
  - `assets/img/buttons/button_*.png` (13 files listed) is referenced only by `_includes/minecraft-mods.html`.
- **Jekyll ignores folders starting with `_`.** Put all test tooling under `_e2e/` so no `_config.yml` change is needed and nothing leaks into `_site`.
- **Test constraints:**
  - Playwright runs against `bundle exec jekyll serve`.
  - Network is stubbed. The Discord widget is mocked, Google Fonts and analytics requests are aborted, and the fuse.js CDN is served from the local `fuse.js@7.0.0` npm package.
  - Screenshots are taken with Chromium only, at 1280x800 and 375x812, in dark and light themes, and use zero tolerance.
  - Baselines are platform-specific and local-only.
- **Inline-style rule used by this plan:** after Phase 3, template `style=` attributes may only set CSS custom properties (the value starts with `--`), for example `style="--tab-accent: …"`. Any other inline style is a violation.

### 3. Roles & Delegation
*This is an explicit user override of the usual same-model-workers default of `orchestrate-implementation`. The plan is intended for a Codex session.*

| Role | Agent or session | Model | Responsibility |
| --- | --- | --- | --- |
| Planner | pace-helm (Claude Code) with user | Not assigned for downstream use | Plan authoring and scope ownership |
| Orchestrator | Codex session that runs this plan | gpt-6.1-terra | Sequencing, phase briefs, review of each phase result, evidence recorded in this plan. It must not implement phase tasks itself. |
| Implementer | One Codex subagent per phase | gpt-6-luna (reasoning effort: medium) | Implementation and phase evidence |
| Validator | Final-validation Codex subagent | gpt-6-luna (reasoning effort: medium) | Final validation against the plan |

Run phases strictly sequentially. No parallel groups: every phase edits `assets/css/main.css` or the layouts, and each phase gates the next.

### 4. Decisions & Change Log

| Decision | Source and date | Supersedes | Affected scope or acceptance criteria |
| --- | --- | --- | --- |
| Non-brand pills are neutral grey with a green border on hover. Hover text stays `var(--text)`. | User (brainstorm), 2026-11-11; hover-text refinement by planner for light-theme contrast | Teal and red pills | Phase 2 |
| Brand pills keep their colors. | User, 2026-11-11 | None | Phase 2 |
| Mod navigation becomes tabs with neutral text. The underline and hover use the mod accent, falling back to `var(--green)`. | User, 2026-11-11 | Home, Wiki, Changelog, Roadmap pills | Phase 2 |
| Wiki sub-navigation (Wiki Home, Item Details, Block Details, Recipes) stays pills, now neutral. | Planner assumption, 2026-11-11 | None | Phase 2 |
| Pagination pills and roadmap-page mod links become neutral. | Planner assumption, 2026-11-11 | Per-mod accent coloring | Phase 2 |
| The Mods nav outline is a default focus ring. Add an explicit `:focus-visible` ring and a server-rendered current-section state. | Repo evidence, 2026-11-11 | None | Phase 2 |
| All six cleanup areas are in scope, with tests before any script move. | User, 2026-11-11 | None | Phases 1 to 5 |
| Playwright is the new Node dev dependency, in `_e2e/`. Tests are local-only and not wired into CI. | Planner decision (user assumption: Node tooling is acceptable), 2026-11-11 | None | Phase 1 |
| Token cleanup covers only the site green and the five brand colors. | Planner decision, 2026-11-11 | None | Phase 3 |
| `.btn` and `.social-pill` stay separate systems. | Planner decision, 2026-11-11 | None | Out of scope |
| Heading fonts stay unchanged, and the existing split is documented in the styling guide. | User, 2026-11-11 | None | Phase 5 |
| Keep responsive blocks separate to preserve cascade order. | Phase 3 inspection, 2026-11-11 | Proposed merge | Phase 3 CSS cleanup |
| Model override: the orchestrator uses gpt-6.1-terra and the per-phase implementers and validator use gpt-6-luna. | User, 2026-11-11 | The same-model-workers default | Section 3 |

---

# Execution Plan & Handoffs

## Phase 1: Test harness and baseline
- **Status:** COMPLETED
- **Objective:** Create a Playwright suite that pins current behavior and current appearance, with no site files changed.
- **Exit Deliverable:** The suite passes twice in a row against the unmodified site, and baseline screenshots exist.

### Tasks
- [x] Create `_e2e/package.json` with `"private": true` and scripts `"test": "playwright test"` and `"test:update": "playwright test --update-snapshots"`. Run `npm --prefix _e2e install -D @playwright/test fuse.js@7.0.0`, then `npx --prefix _e2e playwright install chromium`.
- [x] Append `_e2e/node_modules/`, `_e2e/test-results/` and `_e2e/playwright-report/` to the repo root `.gitignore` (create the file if absent). Do not edit `_config.yml`.
- [x] Create `_e2e/playwright.config.js`:
  - `testDir: './tests'`, Chromium project only, `use.baseURL: 'http://127.0.0.1:4000'`.
  - `expect.toHaveScreenshot` with `maxDiffPixels: 0` and `animations: 'disabled'`.
  - `webServer: { command: 'bundle exec jekyll serve --port 4000 --no-watch', cwd: '..', url: 'http://127.0.0.1:4000/', reuseExistingServer: true, timeout: 180000 }`.
- [x] Create `_e2e/tests/helpers.js`, exporting a `prepare(page, { theme })` helper that:
  - registers `page.route` handlers that abort `https://fonts.googleapis.com/**`, `https://fonts.gstatic.com/**` and `https://www.googletagmanager.com/**`;
  - fulfils `https://discord.com/api/guilds/1159501560997498952/widget.json` with JSON `{"presence_count":42}`;
  - fulfils `https://cdn.jsdelivr.net/npm/fuse.js@7.0.0/dist/fuse.min.js` with the body of `_e2e/node_modules/fuse.js/dist/fuse.min.js`;
  - uses `page.addInitScript` to set `localStorage.theme` to the requested theme, and to seed the consent key `chefmooon-analytics-consent-v1` as `{"choice":"declined","timestamp":1,"version":"v1"}` unless the test passes `consent: false`.
  - The helper also exposes `settle(page)`, which awaits `document.fonts.ready` and masks `.discord-pulse`.
- [x] Create `_e2e/tests/behavior.spec.js` with the tests below. For each assertion, first read the current script or markup and make the assertion pass against the current behavior. Do not change site files.
  - **Nav dropdown (1280x800):**
    - Hovering `.nav-dropdown` adds class `open` to `.nav-dropdown-menu`.
    - Clicking `.nav-dropdown-trigger` sets `aria-expanded="true"`.
    - Clicking the first `.dropdown-mod-toggle` opens its next-sibling `.dropdown-submenu` (class `open`, `aria-expanded="true"`).
    - Clicking the second toggle closes the first (accordion).
    - Escape closes the menu and focuses the trigger.
    - A click outside closes it.
  - **Mobile menu (375x812):**
    - Clicking `#mobile-menu-trigger` adds `open` to `#mobile-menu` and sets `aria-expanded="true"`.
    - Clicking `#mobile-mods-toggle` shows `#mobile-mods-list`.
    - Clicking the first `.mobile-mod-toggle` shows its next-sibling `.mobile-mod-submenu` and hides the others.
    - Escape closes the menu.
    - Clicking a `.mobile-menu-link` closes the menu.
  - **Theme toggle:**
    - Clicking `#theme-toggle` flips `html[data-theme]` between `dark` and `light` and stores it in `localStorage.theme`.
    - After `page.reload()` the stored theme is applied.
  - **Consent modal (use `consent: false`):**
    - `#analytics-consent-modal` is visible on first load.
    - Clicking `[data-consent-decline]` hides it and stores `choice: "declined"` under `chefmooon-analytics-consent-v1`.
    - Re-opening via `[data-open-consent-modal]` works. First check that `_includes/footer.html` contains this attribute; if it does not, skip that sub-assertion and log it in the Phase Record.
    - Clicking `[data-consent-accept]` stores `"accepted"`.
    - Escape closes the modal.
  - **Discord count:** `#discord-count` has text `42` on `/`.
  - **Wiki recipes (`/frightsdelight/wiki/1.21.1/recipes.html`):**
    - Take the text of the first `.recipe-name`, type its first 4 characters into `#recipe-search`, and assert `#search-count` is non-empty and `#clear-search-btn` is visible.
    - Click `#clear-search-btn` and assert the input is empty.
    - Click the "Hide All" button (`.toolbar-actions .btn`, first) and then "Show All", and assert the visibility class change that `setAll` produces. Read `window.setAll` and `toggleSection` in `recipes.html` to find the exact class.
  - **Wiki version selector:** on `/frightsdelight/wiki/1.21.1/home.html`, selecting another option in `#wiki-version-selector` navigates to that option's value.
- [x] Create `_e2e/tests/visual.spec.js`. Loop over pages `/`, `/frightsdelight/`, `/frightsdelight/wiki/1.21.1/home.html` and `/frightsdelight/changelog.html`, themes `dark` and `light`, and viewports 1280x800 and 375x812. Each iteration calls `prepare`, then `settle`, then `expect(page).toHaveScreenshot({ fullPage: true })`. That gives 16 snapshots.
- [x] Generate baselines: `npm --prefix _e2e run test:update`. Then run `npm --prefix _e2e run test` twice and confirm both pass with zero diffs. If a screenshot is flaky, mask or stub the cause in `helpers.js`. Do not raise the tolerance.

### Outcome & Evidence Ledger
| Outcome / acceptance criterion | Check | Verification method | Result / evidence |
| --- | --- | --- | --- |
| All behavior tests pass against the unmodified site. | Mandatory | `npm --prefix _e2e run test -- behavior.spec.js` exits 0. | PASS: behavior suite 7/7; independently rerun by orchestrator. |
| 16 baseline screenshots exist and are reproducible. | Mandatory | `npm --prefix _e2e run test -- visual.spec.js` exits 0 twice in a row, after `test:update` ran once. | PASS: 16 snapshots generated; full suite 23/23 twice consecutively. |
| No site file changed in this phase. | Mandatory | `git diff --name-only -- _layouts _includes _data assets *.md _config.yml` prints nothing. | PASS: source scope diff empty; only .gitignore and _e2e changed. |
| Test tooling is not published. | Mandatory | After `bundle exec jekyll build`, `ls _site` shows no `_e2e`, `package.json` or `node_modules`. | PASS: Jekyll build succeeded; output excludes test tooling. |

### Scope & Diff Guardrails
- Only `.gitignore` and files under `_e2e/` may be added or changed.
- Do not change tolerance, retries or timeouts to make a flaky test pass; fix the cause.
- Do not edit `Gemfile`, `Gemfile.lock`, `_plugins/`, `lib/`, `scripts/`, `run_tests.rb` or `_tests/`.

### Phase Record
- **Artifacts created/modified:** .gitignore; _e2e/package.json, lockfile, config, helpers, specs and 16 screenshots.
- **Decisions/deviations:** Installed locked gems without lockfile changes; four Playwright workers avoid a navigation flake observed with eight. Sass deprecation warnings remain.
- **Next-phase context:** Phase 2 intentionally changes pill and tab appearance. Its screenshots will differ from these baselines. Phase 2 regenerates the baselines after reviewing the diffs, and Phases 3 and 4 must then match the regenerated baselines exactly.

## Phase 2: Neutral pills, shared pill include and accent tabs
- **Status:** COMPLETED
- **Objective:** Deliver the visual changes: neutral non-brand pills from one shared include, accent-underlined mod tabs, and the top-nav current and focus states.
- **Dependencies:** Phase 1 completed with a passing suite.
- **Exit Deliverable:** Regenerated baseline screenshots that reflect the new look, with all behavior tests passing.

### Tasks
- [x] In `assets/css/main.css` `:root`, add the brand tokens `--brand-discord: #5865F2; --brand-bluesky: #4d97ff; --brand-github: #A8AAAE; --brand-modrinth: #1bd96a; --brand-curseforge: #ff784d;` and `--green-rgb: 74, 222, 128;`. Also add the brand tokens (same values) to the `[data-theme="light"]` block so both blocks define the same set. Do not change any other value.
- [x] Edit `_data/socials.yml`:
  - Set `color: "var(--brand-discord)"`, `"var(--brand-bluesky)"`, `"var(--brand-github)"`, `"var(--brand-modrinth)"` and `"var(--brand-curseforge)"` on the matching entries.
  - Remove the `color` key from the `roadmap` entry, which makes it a neutral pill.
- [x] Edit `_data/mod_buttons.yml`: remove the `color` key from every entry. Keep `id`, `label`, `icon` and `icon_svg`.
- [x] Create `_includes/pill.html`. Parameters: `href`, `label`, `icon_svg` (optional), `icon` (optional), `color` (optional; present means a brand pill), `external` (optional; adds `target="_blank" rel="noopener"`), `pulse` (optional; prepends `<span class="discord-pulse"></span>`), `extra_class` (optional), and `current` (optional; adds `aria-current="page"`).
  - Output: `<a class="social-pill{% if include.color %} social-pill--brand{% endif %}{% if include.extra_class %} {{ include.extra_class }}{% endif %}" href="…" …>`.
  - When `color` is set, add `style="--pill-color: {{ include.color }}"`; otherwise emit no `style` attribute.
  - Inside the link, render the icon with `{% svg_icon include.icon_svg %}` when `icon_svg` is set (as `page.html` does today) or `include.icon` otherwise, then a space, then the label.
- [x] Replace every hand-written pill with the include, keeping labels, URLs and `t.buttons.*` translation fallbacks identical:
  - `_layouts/home.html` social loop: pass `color: social.color`, `pulse: social.pulse`, and `external` only when `social.url contains '://'`.
  - `_layouts/roadmap.html` mod links: no `color`, `extra_class: roadmap-pill`.
  - `_layouts/minecraft-mod/page.html` Modrinth and CurseForge pills pass `color` from the socials data and `external=true`. The Source and Issues pills pass `external=true` and no color. The three pagination elements pass no color. The "Page N" element is a non-link `<span>`: either give the include an `as_span` option, or leave the span hand-written with classes `social-pill social-pill--static`, and note which in the Phase Record.
  - `_layouts/minecraft-mod/wiki/base.html` four wiki pills: no color.
- [x] Update the pill CSS in `main.css` Section 8:
  - `.social-pill` becomes neutral: `border: 1.5px solid var(--border); background: var(--surface); color: var(--text);`, `font-size: 0.8125rem; padding: 0.625rem 1.125rem;`. Keep the other properties.
  - `.social-pill:hover` becomes `border-color: var(--green); background: var(--surface2); transform: translateY(-2px);` with no `filter`.
  - `.social-pill--brand` restores the brand look: `border-color: var(--pill-color); background: transparent; color: var(--pill-color);`.
  - `.social-pill--brand:hover` becomes `border-color: var(--pill-color); background: transparent; filter: brightness(1.2);`.
  - `.social-pill--static` (or the include's span option) gets `opacity: 0.8; cursor: default;`.
  - Update `.roadmap-links .roadmap-pill` rules (around `main.css:1130`) so they no longer depend on `--pill-color`. Read them first.
- [x] Replace the `social-pills` navigation in `_layouts/minecraft-mod/base.html` with tabs:
  - `<nav class="mod-tabs" aria-label="…" style="--tab-accent: {{ base_mod_info.accent_colour | default: 'var(--green)' }}">` containing four `<a class="mod-tab">` links with the same hrefs and labels as today.
  - Current tab: Wiki when `page.url` contains `/wiki/`; else Changelog when it contains `/changelog`; else Roadmap when it contains `/roadmap`; else Home. The current tab gets class `is-current` and `aria-current="page"`.
  - Add CSS (new section "Mod tabs"): `.mod-tabs { display:flex; justify-content:center; gap:1.5rem; border-bottom:1px solid var(--border); flex-wrap:wrap; }`.
  - `.mod-tab { padding:0.625rem 0.25rem; margin-bottom:-1px; border-bottom:2px solid transparent; color:var(--muted); font-family:'Space Mono', monospace; font-size:0.8125rem; font-weight:600; text-transform:uppercase; letter-spacing:0.5px; text-decoration:none; transition:color .2s, border-color .2s; }`.
  - `.mod-tab:hover, .mod-tab.is-current { color:var(--text); border-bottom-color:var(--tab-accent, var(--green)); }`.
  - `.mod-tab:focus-visible { outline:2px solid var(--tab-accent, var(--green)); outline-offset:2px; }`.
- [x] Top nav: in `_layouts/default.html`:
  - Add `active` to the `class` attribute and `aria-current="page"` on the Mods trigger when `page.mod_id` is set.
  - Do the same on the Updates link when `page.url` starts with `/recent-updates`, and on the About link when it starts with `/about`.
  - Do not change the script block; it moves in Phase 4.
  - In `main.css`, add `.nav-link:focus-visible, .nav-dropdown-trigger:focus-visible { outline:2px solid var(--green); outline-offset:2px; }`.
  - Update `.nav-dropdown-trigger.active` to share the existing `.nav-link.active` look (`color: var(--text); background: var(--surface2);`).
- [x] Create `_e2e/tests/pills.spec.js`. It asserts:
  - On `/frightsdelight/`, no `.social-pill` has computed `border-top-color` `rgb(45, 212, 191)` or `rgb(248, 113, 113)`.
  - Brand pills: the pill with `href` containing `modrinth.com` has computed `color` `rgb(27, 217, 106)`, and the one containing `curseforge.com` has `rgb(255, 120, 77)`.
  - On `/` the Discord pill has computed `color` `rgb(88, 101, 242)`.
  - On `/frightsdelight/changelog.html`, `.mod-tab[aria-current="page"]` has computed `border-bottom-color` `rgb(55, 153, 146)` and exactly one tab is current.
  - The same holds in light theme.
  - On `/frightsdelight/`, the top-nav Mods trigger has class `active`.
- [x] Regenerate baselines with `npm --prefix _e2e run test:update` only after running the suite once and reviewing the screenshot diffs. Every diff must be a pill, tab, or top-nav change. If any other region changed, fix the cause first.

### Outcome & Evidence Ledger
| Outcome / acceptance criterion | Check | Verification method | Result / evidence |
| --- | --- | --- | --- |
| No teal or red remains in pill data. | Mandatory | `grep -rniE "2dd4bf\|f87171" _data _layouts _includes assets/css` prints nothing. | PASS: no matching teal/red literals. |
| Every pill is rendered by the shared include. | Mandatory | `grep -rn "social-pill" _layouts _includes` matches only `_includes/pill.html`, plus the static span if `as_span` was not used. Record any exception. | PASS: actual pill elements are in the include; broad grep also matches social-pills wrappers. |
| Brand pills keep their colors; non-brand pills are neutral; tabs show the accent underline. | Mandatory | `npm --prefix _e2e run test -- pills.spec.js` exits 0. | PASS: pills suite 5/5, independently rerun by orchestrator. |
| Behavior is unchanged. | Mandatory | `npm --prefix _e2e run test -- behavior.spec.js` exits 0. | PASS: behavior suite 7/7. |
| Screenshot changes are only the intended ones, and the new baselines are stable. | Mandatory | After `test:update`, `npm --prefix _e2e run test` exits 0 twice. The reviewed diffs are listed in the Phase Record. | PASS: reviewed representative screenshots across four page types; expected pill, tab and active nav changes and resulting vertical shifts; 28/28 twice after update. |
| Look is acceptable in dark and light themes at both widths. | Optional | **Manual Validation:** the user opens `/frightsdelight/` and the wiki home in both themes and confirms the neutral pills and tabs read well. Owner: user. | PENDING: user visual attestation; owner: user. |

### Scope & Diff Guardrails
- Do not change brand colors. The five brand tokens must equal the values listed above.
- Do not change `.btn` styles or the consent and toolbar buttons.
- Do not change label text, URLs or translation keys.
- Do not edit scripts in this phase.

### UI Validation
- **Viewport(s):** 1280x800 and 375x812.
- **Interactions/states:** dark and light themes, tab hover and current states, pill hover, and keyboard focus on tabs and the Mods trigger.
- **Requested measurements:** none beyond the computed-style assertions.
- **Preview limitations/fallbacks:** Chromium via Playwright only. Fonts are blocked and fall back to system fonts, so the baselines show fallback fonts.

### Phase Record
- **Artifacts created/modified:** _includes/pill.html, data, layouts, main.css, pills spec and 16 updated screenshots.
- **Decisions/deviations:** Used as_span in shared include. Broad grep matches plural wrapper classes; element inspection confirms shared include.
- **Next-phase context:** Screenshot baselines are now the Phase 2 look. Phases 3 and 4 must produce zero screenshot diffs.

## Phase 3: Stylesheet tidy, tokens and inline layout styles
- **Status:** COMPLETED
- **Objective:** Remove stylesheet duplication, replace raw green values with tokens, and move layout inline styles into classes, with no visual change.
- **Dependencies:** Phase 2 completed.
- **Exit Deliverable:** Zero screenshot diffs against the Phase 2 baselines and no non-custom-property inline styles.

### Tasks
- [x] Green tokens in `assets/css/main.css`: replace the literal `#4ade80` outside the token blocks with `var(--green)`. Replace `rgba(74, 222, 128, X)` with `rgba(var(--green-rgb), X)`. In `:root`, set `--accent-colour: var(--green);`. Leave other colors alone.
- [x] Section headings: the file has two "Section 12.5" headings (Tag pages near line 823 and Recipe wiki UI near line 1322) and two "Section 13 — Responsive" headings (near lines 1931 and 2266). Rename them to unique, ordered names such as "12.6 — Recipe wiki UI" and "13.5 — Responsive (wiki and mobile)". Do not move rules in this step.
- [x] `!important`: inspect the `!important` declarations at about lines 1213, 1393 and 1556-1557 (`display:none`, `display:block`, `justify-content`, `align-items`).
  - Find the duplicate or competing rule each one overrides.
  - Where a doubled rule exists, delete the losing rule and drop the `!important`.
  - Remove an `!important` only if the screenshot suite still shows zero diffs afterward. If one cannot be removed without a diff, keep it and add a Decisions & Change Log row stating why.
- [x] Media queries: merge the two Section 13 responsive blocks into one section, only if every rule keeps its relative order with respect to rules that target the same selector. If a merge would change cascade order, leave the blocks separate and record why.
- [x] Add a "Section utilities" block to `main.css` and replace the template inline styles with classes:

| Original inline declarations | New class |
| --- | --- |
| `padding-top: 2.5rem; padding-bottom: 1.5rem;` on a `.hero` section | `.hero--compact` (added to the `hero` element) |
| `padding: 1.5rem 0 0.5rem;` on the wiki/base section | `.section--tabs` |
| `justify-content: center;` on `.social-pills` | `.social-pills--center` |
| `padding: 0 0 2rem;` | `.section--pb-2` |
| `padding: 0 0 3rem;` | `.section--pb-3` |
| `padding: 2rem 0;` | `.section--py-2` |
| `padding: 2rem 0 4rem;` | `.section--page` |
| `display:flex; flex-direction:column; gap:0.75rem;` | `.stack-md` |
| `display:flex; flex-direction:column; gap:0.5rem;` | `.stack-sm` |
| `cursor: pointer;` on tooltip spans/paragraphs | `.has-tooltip` |

  - For every other inline `style="…"` that is not a `--custom-property` assignment, create a class named after its component and containing the same declarations (for example `.home-all-updates-link`, `.version-selector-wrap`, `.version-selector-label`, `.pagination-container`).
  - Cover `_layouts/home.html`, `_layouts/post.html`, `_layouts/recent-updates.html`, `_layouts/roadmap.html`, `_layouts/minecraft-mod/changelog.html`, `_layouts/minecraft-mod/page.html`, `_layouts/minecraft-mod/wiki/base.html`, `_includes/minecraft-mod/wiki/recipe-info.html`, `_includes/minecraft-mod/wiki/tag-renderer.html`, `cookie-policy.md` and `privacy-policy.md`.
  - Keep `style="--…"` custom-property attributes (the tab accent, the pill color, `--chip-colour`, `--accent-colour`).
  - Do not touch the two `style="display: none;"` attributes on the mobile menu lists in `_layouts/default.html` (lines about 93 and 102). Phase 4 handles them with the script move.
- [x] Run the suite and fix any diff by adjusting the new classes, never by changing tolerances. Do not run `test:update` in this phase.

### Outcome & Evidence Ledger
| Outcome / acceptance criterion | Check | Verification method | Result / evidence |
| --- | --- | --- | --- |
| No visual change. | Mandatory | `npm --prefix _e2e run test -- visual.spec.js` exits 0 against the Phase 2 baselines (no `--update-snapshots`). | PASS: 16/16 visual snapshots; independently rerun by orchestrator. |
| Behavior and pill/tab assertions unchanged. | Mandatory | `npm --prefix _e2e run test` exits 0. | PASS: full suite 28/28. |
| No layout inline styles remain, other than the two mobile-menu lists. | Mandatory | `grep -rnE 'style="[^-]' _layouts _includes cookie-policy.md privacy-policy.md` prints only the two `style="display: none;"` lines in `_layouts/default.html`. | PASS: only two reserved mobile display styles remain. |
| No raw site-green literals outside the token blocks. | Mandatory | `grep -nE "#4ade80\|74, ?222, ?128" assets/css/main.css` matches only the token definitions at the top of the file. | PASS: green literals only in token definitions. |
| No duplicate section headings. | Mandatory | `grep -n "^   Section" assets/css/main.css` shows each heading exactly once. | PASS: section headings unique. |
| Site still builds. | Mandatory | `bundle exec jekyll build` exits 0. | PASS: bundle exec jekyll build; existing Sass warnings. |

### Scope & Diff Guardrails
- Do not change any visual value. A class must carry exactly the declarations of the inline style it replaces.
- Do not delete CSS rules unless they are duplicates whose removal leaves zero screenshot diffs. Do not hunt for dead selectors in general.
- Do not edit gem-related files.

### UI Validation
- **Viewport(s):** 1280x800 and 375x812.
- **Interactions/states:** same pages and themes as the visual suite.
- **Requested measurements:** zero pixel diff.
- **Preview limitations/fallbacks:** Chromium only.

### Phase Record
- **Artifacts created/modified:** main.css and listed layout, include and policy templates.
- **Decisions/deviations:** Removed four unnecessary !important declarations after cascade inspection; kept responsive blocks separate to preserve selector order.
- **Next-phase context:** The JS files use the class names `open` and the existing ids and selectors. Phase 4 must not rename any id, class or data attribute that the tests use.

## Phase 4: Move inline scripts to files
- **Status:** COMPLETED
- **Objective:** Remove all inline scripts except the pre-paint theme script, with the behavior tests as the safety net.
- **Dependencies:** Phase 3 completed.
- **Exit Deliverable:** All behavior and screenshot tests pass and the only inline `<script>` left is the theme boot script.

### Tasks
- [x] Create these files, preserving the logic of the current inline code exactly. Wrap each in an IIFE, so no new globals appear except `window.__analyticsConsent` and `window.setAll`.
  - `assets/js/nav-dropdown.js`: the first IIFE from `_layouts/default.html:145-318`.
  - `assets/js/mobile-menu.js`: the mobile menu IIFE from `default.html:321-389`.
  - `assets/js/discord-count.js`: `DISCORD_SERVER_ID`, `updateDiscordCount()`, the call and the 60s `setInterval`, from `default.html:391-408`.
  - `assets/js/consent-modal.js`: `default.html:410-447`. It must read `window.__analyticsConsent` when it runs.
  - `assets/js/theme-toggle.js`: the click handler from `_includes/theme-toggle.html` (else-branch script).
  - `assets/js/analytics-consent.js`: the body of `_includes/google-analytics.html` (the `gtag` function, `window.__analyticsConsent` and the default consent call). Read the analytics id and environment from `<meta>` tags instead of Liquid inside JS: `const analyticsId = document.querySelector('meta[name="analytics-id"]')?.content || ''; const analyticsEnabled = document.querySelector('meta[name="analytics-env"]')?.content === 'production' && analyticsId !== '';`.
  - `assets/js/wiki-base.js`: the version-selector change handler (null-checked, since the element exists only when more than one version is available) and the `.wiki-version-toggle` handler from `_layouts/minecraft-mod/wiki/base.html`.
  - `assets/js/wiki-recipes.js`: the body of the script in `_layouts/minecraft-mod/wiki/recipes.html`, keeping `window.setAll`.
- [x] Rewrite `_includes/google-analytics.html` to emit only the two `<meta>` tags: `<meta name="analytics-id" content="{{ site.google_analytics | default: '' | escape }}">` and `<meta name="analytics-env" content="{{ jekyll.environment }}">`. The include is already placed in `<head>` by `default.html`.
- [x] In `_layouts/default.html` `<head>`, after the stylesheet link and the include of `google-analytics.html`, add `<script defer src="{{ '/assets/js/NAME.js' | relative_url }}"></script>` in this order: `analytics-consent`, `theme-toggle`, `nav-dropdown`, `mobile-menu`, `discord-count`, `consent-modal`. Delete the large inline `<script>` block at the end of `<body>`.
  - `defer` runs them in order, after parsing and before `DOMContentLoaded`. `consent-modal.js` therefore sees the DOM and `__analyticsConsent`.
- [x] `_includes/theme-toggle.html`: keep the `boot_script` branch unchanged and inline, as it is the only allowed inline script. Delete the else-branch `<script>` block, since `theme-toggle.js` replaces it.
- [x] Replace the inline `style="display: none;"` on `#mobile-mods-list` and each `.mobile-mod-submenu`:
  - Add CSS: `.mobile-submenu, .mobile-mod-submenu { display: none; } .mobile-submenu.open, .mobile-mod-submenu.open { display: block; }`.
  - In `mobile-menu.js`, replace every `style.display` read or write on those lists with `classList.contains('open')` and `classList.toggle('open', …)`. Keep `aria-expanded` updates identical.
- [x] In `wiki/base.html`, remove the two inline scripts and add `<script defer src="{{ '/assets/js/wiki-base.js' | relative_url }}"></script>`. Leave the fuse.js CDN `<script src>` tag as it is. In `recipes.html`, remove the inline script, add `<script defer src="{{ '/assets/js/wiki-recipes.js' | relative_url }}"></script>`, and leave the `onclick="setAll(...)"` attributes unchanged.
- [x] Run the tests. Do not run `test:update`. If a behavior test fails, fix the script, not the test.

### Outcome & Evidence Ledger
| Outcome / acceptance criterion | Check | Verification method | Result / evidence |
| --- | --- | --- | --- |
| Behavior is unchanged: dropdown, mobile menu, theme toggle, consent modal, Discord count, wiki search and recipe controls. | Mandatory | `npm --prefix _e2e run test -- behavior.spec.js` exits 0. | PASS: behavior suite 7/7; independently rerun by orchestrator. |
| No visual change. | Mandatory | `npm --prefix _e2e run test -- visual.spec.js` exits 0 against the existing baselines. | PASS: visual suite 16/16. |
| No inline scripts remain except the theme boot script. | Mandatory | `grep -rnE "<script([^>]*)>" _layouts _includes *.md \| grep -v "src="` prints only the one `<script>` inside the `boot_script` branch of `_includes/theme-toggle.html`. | PASS: only theme boot script remains. |
| No inline `style=` remains other than custom properties. | Mandatory | `grep -rnE 'style="[^-]' _layouts _includes cookie-policy.md privacy-policy.md` prints nothing. | PASS: non-custom inline style scan empty. |
| Built site references the script files, and they exist. | Mandatory | `bundle exec jekyll build` exits 0, and `ls _site/assets/js` lists all 8 files. | PASS: build succeeded and all eight JS files present. |
| The pre-paint script is still in `<head>` before the stylesheet link. | Mandatory | In `_site/index.html`, the text `data-theme` boot script appears before `main.css`. Check with `grep -n "localStorage.getItem('theme')\|main.css" _site/index.html` and compare line order. | PASS: built index boot script line 14 precedes stylesheet line 23. |
| No browser console errors on the tested pages. | Optional | Add a `page.on('pageerror')` assertion to the visual or behavior suite. Owner: implementer. If skipped, record the reason. | SKIPPED: optional pageerror assertion not added; owner: implementer; mandatory behavior and visual suites passed. |

### Scope & Diff Guardrails
- Do not change the logic, timing values (150 ms close delay, 60 s refresh), ids, classes or data attributes the tests use.
- Do not self-host fuse.js and do not change the Google Fonts links.
- Do not modify the theme boot script contents.
- Do not edit gem-related files.

### Phase Record
- **Artifacts created/modified:** Eight assets/js files; default and wiki layouts, analytics and theme includes, mobile CSS.
- **Decisions/deviations:** Optional pageerror assertion skipped; no test harness expansion.
- **Next-phase context:** The scripts live in `assets/js/`. Phase 5 documents them.

## Phase 5: Dead-file removal and docs
- **Status:** COMPLETED
- **Objective:** Remove the confirmed-unused includes and button images, and update the styling guide.
- **Dependencies:** Phase 4 completed.

### Tasks
- [x] Re-confirm no references: `grep -rn "minecraft-mods" . --include=*.html --include=*.md --include=*.yml --include=*.rb --include=*.js --exclude-dir=_site --exclude-dir=vendor --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=plans` and `grep -rn "buttons/button_" . …` (same excludes). If anything outside `_includes/minecraft-mods.html` references them, do not delete the referenced file. Record it in the Phase Record and leave it.
- [x] If the references check is clean, remove with `git rm`: `_includes/minecraft-mods.html`, `_includes/minecraft-mods-simple.html`, and `assets/img/buttons/button_*.png`. The `assets/img/social-icons/` folder is used by the `svg_icon` tag and stays.
- [x] Update `docs/styling-guide.md`. First read it, then update or add:
  - the pill system: `_includes/pill.html` parameters, neutral versus brand pills, and the brand tokens;
  - the mod tabs and `--tab-accent`;
  - the rule "template inline styles may only set CSS custom properties; use classes for layout";
  - the utilities classes from Phase 3;
  - the script layout (`assets/js/*.js`, deferred, with the pre-paint theme script as the only inline script) and the `analytics-id` and `analytics-env` meta tags;
  - the heading font rule (Inter for h1 to h6 by default, Space Mono on classed component headings and code), verified by reading `main.css` before writing it;
  - a "Front-end tests" section with: `npm --prefix _e2e install`, `npx --prefix _e2e playwright install chromium`, `npm --prefix _e2e run test`, `npm --prefix _e2e run test:update`, and the note that baselines are local, platform-specific and not run in CI.
- [x] Do not change `docs/plans/` files other than recording this plan's own progress.

### Outcome & Evidence Ledger
| Outcome / acceptance criterion | Check | Verification method | Result / evidence |
| --- | --- | --- | --- |
| Dead files are removed only when unreferenced. | Mandatory | The two `grep` commands above print nothing outside the deleted files, and `git status --short` shows the deletions. | PASS: reference searches empty after deletion; staged deletions shown in git status. |
| Site and tests still pass after removal. | Mandatory | `bundle exec jekyll build` exits 0 and `npm --prefix _e2e run test` exits 0. | PASS: Jekyll build and full suite 28/28. |
| Styling guide matches the new code. | Mandatory | `docs/styling-guide.md` mentions `_includes/pill.html`, `--tab-accent`, `assets/js/` and `npm --prefix _e2e run test`. Check with `grep -n "pill.html\|tab-accent\|assets/js\|_e2e" docs/styling-guide.md`. | PASS: guide markers and all Phase 3 utilities independently checked. |
| The documented heading font rule matches the stylesheet. | Optional | **Manual Validation:** the user confirms the heading-font wording. Owner: user. | PENDING: user confirmation; owner: user. |

### Scope & Diff Guardrails
- Only the listed dead files may be deleted. Do not delete anything else.
- No gem files, `_plugins/`, `lib/`, `scripts/`, `run_tests.rb`, `_tests/`, `Gemfile` or `Gemfile.lock` may appear in the diff.
- Do not commit.

### Phase Record
- **Artifacts created/modified:** docs/styling-guide.md; removed two includes and 14 matching button PNGs.
- **Decisions/deviations:** 14 PNGs matched the specified glob, rather than the estimated 13; all references were confined to deleted include. Social icons preserved.

## Final validation requirements
After Phase 5, a final-validation subagent (gpt-6-luna, medium) uses `helm-implement-final-validation` against this plan. It must check:
- `git diff --name-only main...HEAD`, plus untracked files, contains none of `Gemfile`, `Gemfile.lock`, `_plugins/`, `lib/`, `scripts/`, `run_tests.rb`, `_tests/`.
- `npm --prefix _e2e run test` passes in full.
- The greps from Phases 2, 3 and 4 all still pass.
- `bundle exec jekyll build` succeeds.
- No brand pill color changed. The five brand tokens equal `#5865F2`, `#4d97ff`, `#A8AAAE`, `#1bd96a` and `#ff784d`.

### Final validation results (2026-11-11)

Commit review removed the duplicate nested mod navigation landmark and unused Liquid assignment. The full Playwright suite passed 28/28 with unchanged screenshots, Jekyll build passed, and the built mod page contains one labeled mod navigation landmark.

| Requirement | Result / evidence |
| --- | --- |
| Full browser suite | PASS: `npm --prefix _e2e run test` completed with 28/28 tests passing, including behavior, pill and visual suites at the planned viewports and themes. |
| Jekyll build and generated scripts | PASS: `bundle exec jekyll build` completed successfully; `_site/assets/js/` contains all eight expected files. Built `_site/index.html` places the pre-paint `data-theme` script before the `main.css` link. Existing Sass deprecation warnings remain. |
| Phase 2 color and shared pill checks | PASS: scan for `2dd4bf` and `f87171` in `_data`, `_layouts`, `_includes` and `assets/css` returned no matches. Pill elements are rendered by `_includes/pill.html`; remaining layout matches are plural container classes. |
| Phase 3 stylesheet and inline-style checks | PASS: no non-custom-property `style=` attributes remain in the specified templates and policy pages; raw site-green values occur only in the root/light token definitions; responsive/section headings are unique. |
| Phase 4 scripts | PASS: the only inline script is the allowed theme boot script in `_includes/theme-toggle.html`; other template scripts load by `src` (including the retained fuse.js CDN). All eight bundled JS files are present in the built site. |
| Brand token values | PASS: both `:root` and `[data-theme="light"]` define Discord `#5865F2`, Bluesky `#4d97ff`, GitHub `#A8AAAE`, Modrinth `#1bd96a` and CurseForge `#ff784d`. |
| Full working-tree boundary review | PASS: `git diff --name-only main...HEAD`, staged and unstaged paths, and untracked files were reviewed. No `Gemfile`, `Gemfile.lock`, `_plugins/`, `lib/`, `scripts/`, `run_tests.rb` or `_tests/` paths are present. No commits exist for this work, so the committed `main...HEAD` range is empty; this review also covered all working-tree changes. The untracked `docs/plans/front-end-polish/front-end-polish-brainstorm.md` is a planning artifact and was left untouched. |
| Optional checks and attestations | PENDING: user visual attestation for the dark/light pill and tab appearance, and user confirmation of the documented heading-font wording. The optional `pageerror` assertion remains skipped as recorded in Phase 4. |

Lifecycle: `COMPLETED` (5/5 phases). Verification: `PASSED` for all mandatory checks; optional user attestations remain pending.
