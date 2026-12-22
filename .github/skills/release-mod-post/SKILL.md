---
name: release-mod-post
description: Publish a mod changelog post (a diff that only adds or edits files under _posts/) without a site release.
---

# Release a mod post

Use this checklist when the only change to publish is a mod changelog post. Pushing to `main` deploys to GitHub Pages, so go-live always needs the owner's explicit authorization.

## Scope guard

- The diff against `origin/main` may only add or edit files under `_posts/` (mod changelog posts such as `_posts/<mod_id>/`). Check with `git diff --stat origin/main...HEAD`.
- If anything else changes (layouts, includes, `_data/`, workflows, tests, `_config.yml`, `changelog.md`), stop and use [release-site](../release-site/SKILL.md). Test-only commits already on `dev` count as a change to publish; list them in the pull request.
- A site announcement in `_posts/main/` is a site release, not a mod post: use [release-site](../release-site/SKILL.md).

## Review the post

1. Compare the front matter with the previous post of the same mod: `layout`, `mod_id`, `author`, categories, `date` format (`YYYY-MM-DD H:MM:SS -0500`), and the structure and headings of the body.
2. File name is `YYYY-MM-DD-<mod_version>.md`, and the date matches the front matter `date`.
3. `mod_version` matches the version in the mod's `gradle.properties`. That file is in the mod repository, not this one: ask the owner or the preparer to confirm it.
4. `minecraft_version` and `minecraft_loader` are space-separated lists, and `tags` holds the mod id, every Minecraft version and every loader, lowercase, in the same order as earlier posts.
5. The owner confirms that every loader and Minecraft version the post claims has a published build. List it as unverified until they answer; do not block the release on it unless the owner says so.
6. Run `git diff --check origin/main...HEAD`. Trailing double spaces in a post body are cosmetic; report them and fix them only if the owner asks.

## Checks

Run from the repository root (PowerShell), sequentially:

```powershell
$env:JEKYLL_ENV = 'production'
bundle exec jekyll build --baseurl=
bundle exec htmlproofer ./_site --assume-extension=.html --disable-external --root-dir (Resolve-Path _site).Path
```

- Inspect build warnings. htmlproofer must finish successfully.
- Skip the e2e suite and `ruby run_tests.rb` for a post-only change. The e2e run was only needed because a new post changed the four Home visual snapshots through the Recent Updates list; the snapshots now mask Recent Updates (commit af2daae), so a post alone cannot change them. If the diff touches anything other than `_posts/`, the scope guard sends it to release-site.
- Do not bump `version` in `_config.yml`, add a `changelog.md` entry, or create a `v` tag. The site version does not change for a mod post.

## Check placement in the built site

In `_site`, confirm the post appears on Home, All Updates (`/recent-updates/`), its direct route (`/<mod_id>/YYYY/MM/DD/<mod_version>.html`), the mod changelog page (`/<mod_id>/changelog`) and `sitemap.xml`. `/changelog.md` must not exist in `_site`.

## Go-live

1. Show the owner the post text, the checks and the unverified items. Stop until the owner explicitly authorizes go-live.
2. Run `git fetch origin` and confirm `origin/main` is still the base you checked. Push `dev`, open a dev-to-main pull request (it runs no checks) and list the checks, known failures and unverified items in its body. Merge with a merge commit, using `--match-head-commit` with the reviewed SHA. Use the automatic Pages run; do not dispatch the workflow manually.
3. Verify the Actions run and the github-pages deployment both succeeded for the exact merge SHA. A pending run or a cached page is not proof.
4. Check the live homepage, All Updates, the post, the mod changelog page and the sitemap; `/changelog.md` must return 404.
5. Fast-forward `dev` to `main`, push `dev` and confirm the remote SHAs match.
6. If deployment fails, stop and report. Any fix, retry or revert needs the owner's authorization (see release-site, step 6).

## Known follow-ups

- `_data/minecraft_mod_release_info.yml` lags behind the posts (for Ube's Delight it stops at 26.1.2). Raise it with the owner; do not change it inside a post-only release.
- Posts are normally prepared by Captain Holt and handed over with the precinct-handoff "Ready to release" fields.
