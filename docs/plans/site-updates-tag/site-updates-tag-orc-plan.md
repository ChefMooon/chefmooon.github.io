---
name: site-updates-tag
type: orc-plan
status: COMPLETED
source_brainstorm: none
planner: gpt-6.1-terra/medium
implementer: codex gpt-6.1-terra/medium
dispatch: ctx_a8251853a381
created: 2026-12-09
phases: 1/1
size: M
files: 5
plan_time: 2m21s
plan_usage: +7% session, +1% weekly (approximate)
impl_time: 5m49s
impl_usage: +5% session, +1% weekly
models: [codex/gpt-6.1-terra, codex/gpt-6-luna, antigravity/gemini-4-neon]
---
# Plan: site-updates-tag

## Plan (approved)

### Summary

Make the three selected site announcements discoverable through the existing `site` tag page and tag cloud. Record the visitor-facing addition in the site changelog and make the existing announcement guidance apply the tag to future site posts.

### Overview

| ID | Goal | Files | Steps | parallel_safe | Effort | Size |
|---|---|---:|---:|---|---|---|
| P1 | Add and verify the site announcements tag and maintain its guidance | 5 | 4 | no | low | M |

Size M · 1 phases · 5 files · 0 parallel_safe · longest chain P1 · risk low (existing tag rendering is reused; the cloud on existing tag pages necessarily gains one entry)

### Design decisions

- Add `tags: site` to the three named posts, following the scalar front matter already used by mod posts. Their tags are explicitly present in post files; no plugin that derives post tags from mod metadata was found in `_plugins/`. `jekyll-tagging` consumes `site.tags`, and its installed 1.1.0 generator creates a page for each active tag. Confirm the behavior in the build.
- Keep the existing generic version-styled chip: `_layouts/tag_page.html` already uses it for unrecognized plain tags and displays `site_version` in the result. No CSS or layout change is needed.
- Do not add chips to individual site post pages: `_layouts/post.html` does not render tags and the scope makes this optional.
- Add `tags: site` to the explicit front matter example in `.github/skills/changelog-to-site-post/SKILL.md` and state it applies to site announcements; the skill already defines that format. This keeps future posts discoverable.
- Add a dated `## 2026-12-09` / Added entry in `CHANGELOG.md` (the file uses dated headings only, no Unreleased section; if a `## 2026-12-09` heading already exists, add under it): it is the dated site release changelog and the new discoverability is visitor-facing. Leave existing dated entries intact.
- Interpret unchanged existing tag pages as unchanged existing tag results, other tag counts and styling, with the necessary new `site` cloud entry on every tag page. Byte-identical pages would conflict with the required shared cloud.

### Phases

#### P1 — Add the tag and verify its generated pages

- **Goal:** Publish the three site posts under the `site` tag using existing behavior.
- **depends_on:** none
- **Files owned (modify):** `_posts/main/2026-03-25-website-v2-release.md`, `_posts/main/2026-12-07-easier-wiki-navigation.md`, `_posts/main/2026-12-08-a-smoother-experience-on-smaller-screens.md`, `.github/skills/changelog-to-site-post/SKILL.md`, `CHANGELOG.md`.
- **Ripple tests:** searches of `_tests/` and `_e2e/` found no tests asserting the site tag cloud, tag counts, or `/tag/` pages; recipe ingredient tag tests are unrelated. Existing `_e2e/tests/visual.spec.js` covers other routes and no tag page. No test files need modification.
- **Steps:**
  1. Before editing, build and preserve a temporary, outside-repository baseline copy of `_site/tag/` for comparison; if baseline build fails, report it and do not claim a comparison. Do not edit generated files manually.
  2. Add exactly `tags: site` inside each named post's YAML front matter; retain all other metadata and content. Do not tag the two 2025 posts.
  3. Add `tags: site` to the announcement skill's YAML example and explicitly say to include it for site announcements. Add `## 2026-12-09`, `### Added`, and `- Added a site updates tag for website announcements.` above the dated changelog entries. Preserve LF and final newlines.
  4. Run the checks below and compare every pre-existing tag page against the baseline: its result cards and existing tag cloud links/counts must match, allowing only the added `site` cloud link and count. Inspect the new page and report any failure or pre-existing unrelated proofing issues rather than silently treating them as passing.
- **Acceptance criteria:** The new page contains exactly the three selected post result cards; the newest card shows `v2.0.2`; the site cloud link shows 3; existing tag results and counts remain unchanged; the skill and changelog reflect the change.
- **Checks:** Run the overall build, generated-output assertions, existing-page comparison and HTMLProofer commands below; run `git diff --check`. No full Ruby or Playwright suite is required for front matter and documentation alone.
- **parallel_safe:** no
- **effort hint:** low
- **docs:** `CHANGELOG.md` 2026-12-09 / Added; announcement skill front matter guidance.

### Acceptance criteria (overall)

- `_site/tag/site.html` is generated and contains exactly the three selected announcements, excluding both 2025 posts; its newest result displays `v2.0.2`.
- The All Tags cloud links to `/tag/site.html` with count 3, including on an existing tag page; HTMLProofer finds no broken local tag links.
- Existing tag result membership and other tag counts are unchanged; existing pages gain the required shared cloud link. No mod posts or mod tags are edited.

### Checks (overall)

Run from the repository root in PowerShell. First, before source edits, build and copy the generated tag directory into a unique temporary directory, preserving its path in the same shell:

```powershell
bundle exec jekyll build
$tagBaseline = Join-Path ([System.IO.Path]::GetTempPath()) ("chefmooon-tags-" + [guid]::NewGuid())
Copy-Item -LiteralPath '_site/tag' -Destination $tagBaseline -Recurse
```

After edits, build again, then inspect generated cards and cloud with Nokogiri (a dependency available through the bundle); the assertions fail on missing or extra cards, wrong release label, or missing count:

```powershell
bundle exec jekyll build
bundle exec ruby -r nokogiri -e 'd=Nokogiri::HTML(File.read("_site/tag/site.html")); cards=d.css(".tag-result-card"); expected=["Website V2 Release!", "Easier wiki navigation", "A smoother experience on smaller screens"]; abort "wrong results" unless cards.map { |c| c.at_css(".tag-result-title a")&.text&.strip }.sort == expected.sort; newest=cards.find { |c| c.at_css(".tag-result-title a")&.text&.strip == expected.last }; abort "missing version" unless newest.at_css(".tag-result-release")&.text&.strip == "v2.0.2"; cloud=d.at_css(".tag-cloud-list a[href$=\"/tag/site.html\"]"); abort "wrong site count" unless cloud && cloud.at_css(".tag-cloud-count")&.text&.strip == "3"; puts "site tag assertions passed"'
```

Compare all pre-existing pages with their baseline, removing only the new site cloud anchor in the new DOM; compare result cards and the remaining cloud links including counts and hrefs. Also assert the new link exists with count 3 on every old page:

```powershell
$env:CHEFMOOON_TAG_BASELINE = $tagBaseline
bundle exec ruby -r nokogiri -e 'base=ENV.fetch("CHEFMOOON_TAG_BASELINE"); files=Dir.glob(File.join(base,"*.html")); abort "empty baseline" if files.empty?; files.each { |f| current=File.join("_site/tag",File.basename(f)); abort "missing #{current}" unless File.file?(current); old=Nokogiri::HTML(File.read(f)); now=Nokogiri::HTML(File.read(current)); link=now.at_css(".tag-cloud-list a[href$=\"/tag/site.html\"]"); abort "site cloud missing in #{current}" unless link && link.at_css(".tag-cloud-count")&.text&.strip == "3"; link.remove; [".tag-result-card", ".tag-cloud-list a"].each { |sel| abort "changed #{sel} in #{current}" unless old.css(sel).map(&:to_html) == now.css(sel).map(&:to_html) } }; puts "existing tag results and cloud entries unchanged"'
bundle exec htmlproofer ./_site --assume-extension=.html --disable-external --root-dir (Resolve-Path _site).Path
git diff --check
```

A zero exit from each command and the two success messages establish these checks. The baseline commands and generated output assertions are specified from current templates and data but were not executed during planning. Record build warnings and any failures separately. If a baseline is unavailable or a command cannot run, report that check as unverified. Screenshot capture is not needed (decided by the owner: the only visible change is one tag-cloud chip).

### Manual checks (owner)

1. Run `bundle exec jekyll serve` from the repository root and open `http://localhost:4000/tag/site.html`.
2. Verify the three results, the `v2.0.2` label, the site count of 3 and the default chip appearance. Open an existing tag page and follow its site cloud link to the new page.

### Risks and open questions

- The new tag is intentionally absent from individual post pages because their current layout has no tag display. The cloud is the existing discovery path.
- A baseline comparison is required before editing; build output and test execution have not been verified by the planner. Build warnings are not evidence that all content is correct.
- Open questions: none. The changelog is explicitly a site release record; the future-post skill has a concrete front matter example.

### Out of scope / do not touch

- Do not tag the two 2025 site posts, modify mod posts or their tag metadata, redesign layouts, or manually edit `_site/`.
- Do not commit, push, merge or create Git tags as part of this plan unless separately instructed.

## Run log

### 1. Planned (2026-12-09)
- Planner: gpt-6.1-terra / medium (Codex worker, no scouts)
- plan_time: 2m21s
- plan_usage: +7% session, +1% weekly (approximate; also counts other sessions)

### 2. Implementer started (2026-12-09)
- Requested: codex gpt-6.1-terra medium, dispatch ctx_a8251853a381. Pre-start usage: codex session 35%, weekly 84%.
- Owner decisions applied to the plan before start: screenshot step dropped, CHANGELOG heading is dated 2026-12-09.

### 3. Implementer report (2026-12-09)
- STATUS done; P1 done via one gpt-6-luna subagent (low). Files: three site posts (tags: site), changelog-to-site-post SKILL.md, changelog.md (dated 2026-12-09 entry).
- Checks: jekyll build (no warnings), generated-page assertions and baseline tag-page comparison, HTMLProofer (265 internal links), git diff --check: pass. Typecheck/lint: none exist.
- Deviations: file is lowercase changelog.md; inline Ruby failed on PowerShell quoting, so equivalent assertions ran from temp scripts outside the repo; changelog entry placement fixed after the last build (docs only, no rebuild).
- Open: manual checks pending (view /tag/site.html).
- cost: stage=implement harness=codex model=gpt-6.1-terra/medium time=5m49s usage=+5% session, +1% weekly

### 4. Review (2026-12-09)
- Reviewer: antigravity gemini-4-neon/high (Orca worker, dispatch ctx_85e70e38e485). Verdict: clean, no findings.
- Verified: 5 planned files only, `git diff --check`, jekyll build (0 warnings), site.html has the 3 posts with v2.0.2 and cloud count 3, all 24 other tag pages show site count 3, HTMLProofer 265 links / 0 failures.
- Not reviewed: pre-edit baseline DOM diff (read-only), manual browser check, Ruby and Playwright suites (not required).
- cost: stage=review harness=antigravity model=gemini-4-neon/high time=2m42s usage=+1% weekly (Gemini group, approximate)

### 5. Completed (2026-12-09)
- Built: `tags: site` on the V2 release and the two December 2026 posts; announcement skill tells future site posts to carry the tag; dated changelog entry. Files: 3 posts, `.github/skills/changelog-to-site-post/SKILL.md`, `changelog.md`.
- Docs updated: announcement skill, changelog. Open: manual check of /tag/site.html in a browser.
- Cost summary:
  - plan: gpt-6.1-terra/medium, 2m21s, +7% session, +1% weekly
  - implement: gpt-6.1-terra/medium (one gpt-6-luna subagent), 5m49s, +5% session, +1% weekly
  - review: gemini-4-neon/high, 2m42s, +1% weekly (Gemini group)
  - total time 10m52s; plan size M, 1 phase, 5 files

<!-- run-log-end -->