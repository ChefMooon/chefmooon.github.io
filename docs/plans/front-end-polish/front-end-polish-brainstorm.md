---
name: Front-end polish
type: brainstorm
status: PLANNED
ready_for_planning: yes
created: 2026-11-11
plans: [docs/plans/front-end-polish/front-end-polish-plan.md]
---
# Brainstorm Scope: Front-end polish

## Goal
- **Intended outcome:** a calmer, more consistent look for the ChefMooon site, and front-end code that is modular and free of the duplication found in review.
- **Affected users:** site visitors (clearer buttons and mod page navigation) and the maintainer (one place to change each thing).
- **Why it matters:** the earlier refresh left non-brand buttons in a teal that competes with the site green and brand colors, and left scripts, pill markup and styles scattered inline.

## In Scope
- **Buttons**
  - Non-brand pills (Roadmap, Source, Issues and similar) become neutral grey with the site green on hover.
  - Brand pills (Discord, Bluesky, GitHub, Modrinth, CurseForge) keep their colors.
  - The red on Issues is dropped.
  - Pill label text and padding get slightly bigger.
  - Pill colors work in both dark and light themes.
- **Mod page navigation**
  - Home / Wiki / Changelog / Roadmap become plain tabs.
  - Tab text is neutral; the underline and hover use the mod's own accent color.
  - The underline falls back to site green if a mod has no accent.
- **Top nav:** a consistent current-section state, after checking whether the outlined "Mods" item is only a focus ring.
- **Code cleanup, all six areas**
  - One shared pill include replaces about 20 hand-written pills in 5 layouts.
  - Color tokens replace raw values in the data files and the stylesheet.
  - Layout inline styles move into stylesheet classes.
  - The stylesheet is tidied: duplicate section headers, the doubled rule with `!important`, scattered media queries.
  - Inline scripts move into script files.
  - Dead includes and button images are removed once confirmed unused.
- **Tests**
  - Browser tests cover the nav dropdown, mobile menu, theme toggle, consent modal, Discord count (network stubbed), wiki search and recipe controls.
  - Before/after screenshots cover home, mod page, wiki and changelog, in dark and light, at desktop and phone widths.
- **Guards (requirements)**
  - Behavior tests are written against current behavior before any script moves.
  - Screenshots are made stable: network stubbed, fonts loaded, one baseline environment.
  - The pre-paint theme script stays inline in the head.
  - Work lands in separate steps (tests, buttons, styles, scripts), each with its own screenshot check.
- **Docs:** `docs/styling-guide.md` is updated to match, including the heading font rule (leaning).

## Out of Scope
- Ruby gems, `Gemfile`, `Gemfile.lock`, and the Ruby plugins and scripts.
- Brand button colors.
- Unifying heading fonts: the monospace and Inter split stays.
- Content changes to mod pages, wiki or posts.

## Repository Context
- **Stack (confirmed):** Jekyll with Liquid; one stylesheet, `assets/css/main.css`, about 2,340 lines; no script files and no `assets/js`.
- **Color tokens (confirmed):** defined at `assets/css/main.css:2-35`. There is no teal token.
- **Pill colors (confirmed):** `#2dd4bf` appears eight times in `_data/mod_buttons.yml`; brand colors are in `_data/socials.yml`; Issues is `#f87171`. Pill colors have no light-theme override.
- **Pill markup (confirmed):** hand-written in `_layouts/minecraft-mod/base.html:15-18`, `wiki/base.html:26-29`, `minecraft-mod/page.html:27-36` and `:89-93`, and `home.html:15`. There are two button systems, `.social-pill` (`main.css:397`) and `.btn` (`main.css:1681-1705`).
- **Inline scripts (confirmed):** about 450 lines across 6 files, the largest a 300-line block at `_layouts/default.html:144-448`. The theme boot script is in `_includes/theme-toggle.html:1-24`. Others: `wiki/base.html:46`, `:54`, `:72` (CDN fuse.js), `wiki/recipes.html:65`, `google-analytics.html`.
- **Inline styles (confirmed):** about 68 `style=` attributes across 16 files, of which 25 to 30 are the pill color injection.
- **Mod accents (confirmed):** each mod has an `accent_colour` in `_data/minecraft_mods.yml`. Whether every mod has one set is unknown.
- **Dead files (likely):** `_includes/minecraft-mods.html`, `minecraft-mods-simple.html` and 14 `assets/img/buttons/button_*.png` images. The built output was not checked.
- **Test tooling (confirmed):** no `package.json` or browser test setup. Ruby Minitest (`_tests/`, `run_tests.rb`) covers the recipe generator only. `.github/workflows/jekyll.yml` builds and publishes without running tests. `html-proofer` is already in the Gemfile and documented in `docs/htmlproofer.md`.
- **Unknown:** light-theme contrast of the grey pills and mod accents; per-selector dead CSS across the stylesheet.

## Acceptance Criteria
- No teal or red remains on non-brand pills, and brand pills look unchanged apart from size.
- Mod pages show tabs with the correct accent underline on the current page, in both themes.
- Every pill on the site is rendered by the shared include.
- Templates contain no inline scripts except the pre-paint theme script, and no layout inline styles.
- The stylesheet uses tokens for the site green and pill colors, with no duplicate rule definitions.
- All behavior tests pass before and after the script move.
- Screenshot diffs show only the intended visual changes.
- No gem files are modified.

## Assumptions and Decisions
- **Settled:** neutral non-brand buttons; accent-underlined tabs; all six cleanup areas; browser tests plus screenshots; the three guards; bigger pill text; nav current state; heading fonts unchanged.
- **Leaning:** update the styling guide as part of this work.
- **Assumptions:**
  - Node-based test tooling is acceptable as a new dev dependency.
  - Mod accents are legible enough to use as an underline.
- **Open, not blocking:**
  - Do the tests run in CI or only locally?
  - Are the dead files truly unused?
  - How do the pills and accents hold up in light theme?
  - Is the "Mods" outline a bug or a focus ring?

## Authorization and Handoff
- **Limits:** nothing has been changed in the repo. No commits, pushes or deploys are authorized by this brainstorm, and gems stay untouched.
- **Ready for planning:** yes. The open items are checks for the scoping stage.

## Ledger
- **Settled:** the user chose "everything" for cleanup scope on the condition that tests are made for everything being updated; tests must exist before the script move.
- **Leaning:** tab text stays neutral with the accent only on underline and hover (suggested refinement, not contradicted).
- **Open (not blocking):** other stylesheet hard-coded values beyond the site green (46 `rgba()` values, nav background) and how far token cleanup should go.
- **Parked:** unifying heading fonts; writing the existing split into the styling guide instead.
- **Assumptions:** the mixed heading fonts are partly deliberate (Space Mono on classed component headings, Inter elsewhere); `run_tests.rb` relies on a globally installed Minitest, which is outside this work.
