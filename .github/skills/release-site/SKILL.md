---
name: release-site
description: Prepare and verify an intentional versioned site release.
---

# Release the site

Use this checklist for an explicit site release request. Routine mod content updates follow [release-mod-post](../release-mod-post/SKILL.md). Site releases carry a `major.minor.patch` version and a date, and are tagged in git as `v<version>` (for example `v2.0.2`). Do not create a GitHub release unless the owner says so.

## Version

- `version` in `_config.yml` is the single source of truth. There is no root `package.json`. The footer shows it on every page as `site.version`.
- Each release announcement in `_posts/main/` stores its own version in the front matter string `site_version`, for example `site_version: "2.0.2"`. Do not use `mod_version`. Home and All Updates show `<site_version> - <title>`, the post page shows the version as a subtitle, and a tag page shows it above the title if the post has tags. Posts without the field are unchanged; do not add it to older posts.
- The tag is `v` followed by the `_config.yml` value. Creating and pushing it needs the owner's explicit authorization.

1. Work on `dev`. Identify the last successful Pages deployment SHA from the Actions run and github-pages deployment, and record the candidate SHA with `git rev-parse HEAD`. Fetch current refs with `git fetch origin`, compare `git log --oneline origin/main..HEAD` and `git diff --stat origin/main...HEAD`, and review the full deployment diff with `git diff origin/main...HEAD`. Reconcile production and branch history with the previous announcement. Stop if the production base is unresolved or has changed without reconciliation, or if scope, owner-approved version or owner-approved date is unclear.
2. Add an approved dated entry to `changelog.md`, using applicable Added, Changed, Fixed and Removed sections. Set `version` in `_config.yml` to the approved version. For substantial reader-facing changes use the `changelog-to-site-post` skill and give the post the matching `site_version`. Record the final candidate SHA after all preparation.
3. Run the following from the repository root (PowerShell):

   ```powershell
   $env:JEKYLL_ENV = 'production'
   bundle exec jekyll build --baseurl=
   bundle exec htmlproofer ./_site --assume-extension=.html --disable-external --root-dir (Resolve-Path _site).Path
   ruby run_tests.rb
   npm --prefix _e2e run test
   ```

   Run these commands sequentially; a build running alongside the browser server can cause `_site` EACCES errors. Run the link check after a fresh production build. The screenshot capture script rebuilds `_site` with localhost URLs, so rebuild for production before checking links. Compare missing-href anchor failures against a fresh production build of the live branch to identify the existing baseline and any new failures; the baseline is expected to change.

   Install documented dependencies if needed. Inspect build, recipe and wiki warnings. Select additional focused content checks for the scope, review whitespace with `git diff --check`, and inspect any snapshot differences. Verify the announcement on Home, All Updates, its direct route and sitemap; check a mod changelog and representative affected pages. Manually check relevant desktop/mobile and light/dark interactions. After visible UI changes run `npm --prefix _e2e run capture:readme-screenshots` and inspect both images. List known failures, warnings and unverified checks for the owner. Release only with the owner’s explicit acceptance of failures and unverified checks recorded in the pull request body.
4. Present the exact candidate SHA, full deployment scope, approved version and date, public copy, checks and outstanding issues to the owner. Pushing or merging to `main` is go-live: stop until the owner explicitly authorizes it. Before go-live verify the workflow tool versions work on the current `ubuntu-latest` runner; a Ruby patch version previously failed deployment. The dev-to-main PR runs no checks; absence of checks is not a pass. Use a reviewed dev-to-main PR and merge with a merge commit. Recheck production base and final merge SHA; use the automatic Pages run. When authorized, tag the released merge commit `v<version>`, reading the version from `_config.yml`, and push that tag. Manual dispatch is only for an explicitly authorized production rebuild of an identified main ref.
5. Verify both the Actions run and github-pages deployment succeeded for the exact final SHA. Check the live homepage, All Updates, article, representative wiki/recipe route and mod changelog, and confirm `/changelog.md` returns 404. Allow for caching. If an interactive browser is unavailable, ask the owner to perform the hands-on check and report it as unverified. Record the version, tag, date, SHA, run, deployment, URLs and results. A pending run or cached page is not proof of deployment. After successful deployment, fast-forward dev to main, push dev and confirm the remote SHAs match.
6. If deployment fails, stop and report it. Check whether the last healthy SHA still serves and diagnose first. Any fix, retry or revert requires the owner’s authorization. For a bad deployment, obtain authorization to revert the merge or offending commits through main, preserving later valid changes; verify the revert SHA, deployment and restored routes.
