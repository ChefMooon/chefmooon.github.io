# Minecraft mod wiki version checklist

Use this checklist when updating a mod wiki for a new Minecraft version. Run commands from the repository root. Substitute the mod ID and version in the examples; `ubesdelight` and `26.1.3` are examples only.

## 1. Decide which wiki to update

- [ ] Identify the mod, Minecraft version, supported loaders, and relevant mod release or changelog.
- [ ] Check whether the mod uses a single version-independent wiki (`mono_wiki`). If it does, update its existing wiki and review its content and recipes for the release; do **not** scaffold another version directory. The scaffolder rejects these mods. Check the flags in `_data/minecraft_mods.yml` and `_data/minecraft_mod_release_info.yml`.
- [ ] For a per-version wiki, preview the setup:

  ```powershell
  ruby scripts/scaffold_wiki_version.rb ubesdelight 26.1.3 --dry-run
  ```

  The command selects the latest earlier numeric wiki version for its review report. To choose another existing version, add `--from 1.21.11`. Review the source, proposed files, metadata and recipe messages, and previous-version overrides. The dry run writes nothing.

## 2. Create and review the wiki

- [ ] For a per-version wiki, run the same command without `--dry-run`. It creates missing home, item details, block details and recipes page files, preserving existing files. Resolve any reported errors or conflicts. See the [scaffolder guide](wiki-version-scaffolder.md).
- [ ] Review each previous-version override reported by the command. Decide whether it still applies; add an override only if needed. Previous overrides are **not** copied automatically.
- [ ] Review the shared home modules and shared item and block details against the new release. Check features, compatibility, integrations, mechanics, item/block descriptions, links and quick links. Shared edits affect every version that uses them; use a version-specific override for differences. See the [home system](wiki-home-system.md) and [shared detail rules](wiki-version-scaffolder.md#files-created).
- [ ] Use your recipe tool to add or update the new version's recipe data separately. Check applicable loaders, ingredients, outputs and conditions. Review item names/language data and any item tags used by the new recipes; see [recipe validation](recipe-validation-system.md). The scaffold does not copy or create recipe data.

## 3. Update version and release metadata

- [ ] For a per-version wiki, add the new version to `wiki_available_minecraft_versions` for the mod in `_data/minecraft_mods.yml`, as reported by the scaffolder. Decide separately whether `wiki_default_minecraft_version` should change; the script does not change it.
- [ ] Check the relevant changelog post's `mod_id` and `minecraft_version`, and confirm the version is present in `_data/minecraft_mod_release_info.yml` for the status checker. If appropriate, preview the release metadata updater:

  ```powershell
  ruby scripts/update_release_info_from_recent_posts.rb --dry-run
  ```

  The updater reads only the five most recent posts by default, across all mods. Use `--limit N` if the relevant post is older. After reviewing the preview, run without `--dry-run` to write the update, then inspect the changes. It does not update the wiki navigation list. See the [release info updater guide](release-info-updater.md).

## 4. Check and preview

- [ ] Run the status report and inspect the relevant mod/version:

  ```powershell
  ruby scripts/check_wiki_status.rb
  ```

  It reads `_data/minecraft_mod_release_info.yml`, checks for the four page files and counts **JSON** recipe files. A version absent from that metadata will not appear; YAML recipe data is not counted. A check mark confirms file presence, not content correctness, completeness or working links. See the [status checker guide](wiki-status-checker.md).
- [ ] Build and review the output and warnings. Recipe validation can skip invalid recipes while allowing the build to complete.

  ```powershell
  bundle exec jekyll build
  ```

- [ ] Preview locally with `bundle exec jekyll serve`. Open the new home, item details, block details and recipes pages; check shared content, version-specific differences, recipe display, links and the version selector. For a mono wiki, inspect its existing route instead.
- [ ] Review the Git diff for unintended changes and confirm the release metadata, navigation list and chosen default are correct before publishing.

For setup, local preview and optional internal-link checks, see [local development](local-development.md).
