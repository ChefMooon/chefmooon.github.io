# Wiki Version Scaffolder

`scripts/scaffold_wiki_version.rb` creates missing route/frontmatter files for a new version of an existing per-version wiki. It does not copy old page content or recipe data. Run it from the repository root:

```powershell
ruby scripts/scaffold_wiki_version.rb MOD_ID VERSION [--from VERSION] [--dry-run]
```

For example, preview a new version using the latest earlier numeric wiki version as the source for its review report:

```powershell
ruby scripts/scaffold_wiki_version.rb ubesdelight 26.1.3 --dry-run
```

## Arguments and options

- `MOD_ID` must use lowercase letters and digits, optionally separated by single hyphens or underscores. Matching removes hyphens and underscores; uppercase input is rejected. The metadata entry and its mod directory must resolve unambiguously.
- `VERSION` and `--from VERSION` require numeric dotted versions such as `1.21.11`.
- `--from VERSION` selects an existing wiki directory as the previous version to review. Without it, the script chooses the highest numeric version lower than the target. If no earlier version exists, or equally ranked spellings make the choice ambiguous, specify `--from`.
- `--dry-run` prints the planned actions and returns before creating directories or files. It makes zero writes.

The target must be a non-mono wiki mod with an existing `minecraft-mod/<mod>/wiki/` directory. The script resolves the mod's content directory and optional data directory without following symlink path components. It refuses ambiguous directories, unsafe paths, invalid metadata, and invalid target file types.

## Review output

Before creating anything, the script reports the resolved mod directory, source and target versions, and any existing files it will keep. It reviews the previous version's immediate files to flag content that needs a human decision: extra files/home modules, non-standard frontmatter, `quick_links`, and Markdown body text. It does not copy these items automatically.

It also reports whether `VERSION` appears in `wiki_available_minecraft_versions` and whether recipe files exist under `_data/<mod>/recipes/<version-with-dashes>/`. Both are review-only. After scaffolding, manually update `_data/minecraft_mods.yml` to add the version if needed. Review or add recipe data separately; the script does not create, move, or copy recipe files.

## Files created

The script creates only missing files in `minecraft-mod/<mod>/wiki/<VERSION>/`:

- `home.md`
- `item-details.md`
- `block-details.md`
- `recipes.md`

Each contains the corresponding `minecraft-mod/wiki/<name>` layout, title, `mod_id`, `minecraft_version`, and versioned permalink. Existing regular files are kept unchanged. `mkdir` and exclusive file creation avoid overwriting an existing target. The generated home file is a route stub; author shared/version-specific home modules as described in [Wiki Home System](wiki-home-system.md) and [Wiki Module Loader](wiki-module-loader.md).

Empty item and block detail stubs load their corresponding shared content from `minecraft-mod/<mod>/wiki/_shared/item-details.md` or `block-details.md` when available. A non-empty local body takes precedence over shared content. For an empty stub that loads shared content, shared `quick_links` are used only when the local page does not define `quick_links`; a local value takes precedence. Set `wiki_details_shared: false` in the local page frontmatter to suppress shared detail content and shared `quick_links`.

## Wiki strategy

The default strategy is one wiki directory per Minecraft version. The script checks `mono_wiki` in both `_data/minecraft_mods.yml` and `_data/minecraft_mod_release_info.yml`. If either marks the mod as a single-wiki mod, it rejects the request, including dry runs, because that mod uses a version-independent wiki. The script also requires an existing wiki root and at least one earlier version (or an explicit valid `--from` source).

## Troubleshooting

- **Unknown or ambiguous mod ID:** check `_data/minecraft_mods.yml` for one matching ID and confirm the mod directory is unambiguous.
- **No previous numeric wiki version found:** create the first version's route files manually, or ensure an earlier numeric wiki directory exists.
- **Ambiguous previous numeric version:** choose the intended source with `--from`.
- **Cannot scaffold a mono-wiki mod:** this command only handles per-version wiki directories.
- **Invalid frontmatter in source:** repair the previous page frontmatter before rerunning so the review report can inspect it.

To verify planned output without touching the repository, run the same command with `--dry-run` first.
