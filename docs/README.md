# Documentation

This directory contains documentation for the ChefMoon website wiki system and maintenance tools.

## Using Scripts

- Run `ruby scripts/update_release_info_from_recent_posts.rb` to update release metadata from changelog posts.
- Run `ruby scripts/check_wiki_status.rb` to report wiki coverage.
- Run `ruby scripts/scaffold_wiki_version.rb MOD_ID VERSION [--from VERSION] [--dry-run]` to scaffold missing files for a per-version wiki. See [Wiki Version Scaffolder](wiki-version-scaffolder.md).

## Automated Workflows

### Wiki Status Report Workflow
The **Wiki Status Report** GitHub Actions workflow automates the wiki status reporting process. It runs the release info updater and wiki status checker sequentially, then uploads a report as an artifact for download.

**To run manually:**
1. Navigate to the [Actions tab](../../actions) in GitHub.
2. Click **Wiki Status Report** in the left sidebar.
3. Click **Run workflow** and select the branch (default: main).
4. Monitor the workflow in progress or review the completed run.
5. Download the **wiki-status-report** artifact from the workflow summary.
6. View the report output directly in the workflow logs under the "Run wiki status checker and save report" step.

**Workflow behavior:**
- Always updates the `wiki-status` branch from the latest `main` before running scripts.
- Only commits changes to `_data/minecraft_mod_release_info.yml` if modifications are detected.
- Uploads the wiki status report as an artifact for easy access and historical reference.
- Does not trigger the main branch website publish action (commits go to `wiki-status`).

## Wiki Documentation

### [wiki-version-checklist.md](wiki-version-checklist.md)
Step-by-step checklist for adding or updating a Minecraft version, including scaffolding, content and recipe review, metadata, status checks, and local preview.

### [wiki-module-loader.md](wiki-module-loader.md)
Guide to `_plugins/wiki_module_loader.rb`. Explains how modular wiki markdown files are discovered, how version overrides are resolved, how module content is Liquid-rendered, and how layouts consume `page.wiki_modules`.

### [wiki-home-system.md](wiki-home-system.md)
Guide to the active modular wiki home system and the legacy YAML renderer retained as a fallback. Covers shared and version-specific Markdown modules, ordering, route pages, and validation.

### [wiki-version-scaffolder.md](wiki-version-scaffolder.md)
Guide to `scripts/scaffold_wiki_version.rb`, including CLI arguments, zero-write dry runs, previous-version review, generated files, metadata follow-up, and the mono-wiki restriction.

### [wiki-status-checker.md](wiki-status-checker.md)
Guide to the `check_wiki_status.rb` script that scans the repository to identify which Minecraft mod versions have wiki pages. Explains how to run the script, interpret its output, and handle missing wikis. Includes coverage of `mono_wiki` mode for mods with version-agnostic wikis.

### [release-info-updater.md](release-info-updater.md)
Guide to the `update_release_info_from_recent_posts.rb` script that inspects recent changelog posts and adds missing Minecraft versions to release data in `_data/minecraft_mod_release_info.yml`. Covers field preservation behavior for optional mod flags like `mono_wiki`.

## Frontend & Styling

### [styling-guide.md](styling-guide.md)
Comprehensive styling guide documenting the design system, CSS patterns, and component conventions used across the site. Covers color tokens, typography, spacing, layout patterns, component styles, responsive design, and best practices for maintaining visual consistency when updating pages.

## Build & Validation

### [local-development.md](local-development.md)
Setup, local preview, project structure, tests, troubleshooting, and deployment for developers.

### [translations.md](translations.md)
Runbook for the translation workflow with jekyll-polyglot. Covers adding a new language, maintaining i18n keys, Lokalise sync, fallback behavior, and release checks.

### [htmlproofer.md](htmlproofer.md)
Guide to HTMLProofer link validation tool. Explains how to run HTMLProofer, why we disable external link checking, what errors we validate, and how to fix common link issues.

### [recipe-validation-system.md](recipe-validation-system.md)
Guide to the Recipe Validation System in the recipe generator plugin. Explains how validation schemas work, what errors mean, how to fix invalid recipe data, and how to add support for new recipe types.

---

**Quick Links:**
- [Wiki Status Checker Script](../scripts/check_wiki_status.rb)
- [Release Info Updater Script](../scripts/update_release_info_from_recent_posts.rb)
- [Release Info Data](../_data/minecraft_mod_release_info.yml)
- [Wiki Home Data (Archived)](../_data/wiki_home_archive/)
- [Wiki Modular Content](../minecraft-mod/)
- [Wiki Layouts](../_layouts/minecraft-mod/wiki/)
- [Wiki Module Loader](wiki-module-loader.md)

- [README screenshots](readme-screenshots.md)
