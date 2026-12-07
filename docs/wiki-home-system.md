# Wiki Home System

Versioned wiki home pages route through `minecraft-mod/<mod_id>/wiki/<version>/home.md` and use `_layouts/minecraft-mod/wiki/home.html`. The layout always renders a standard introductory paragraph, then chooses between the modular Markdown loader and its legacy data-driven renderer.

## Active modular content

The preferred content system is described in [Wiki Module Loader](wiki-module-loader.md). Put shared Markdown modules directly in `minecraft-mod/<mod_id>/wiki/`; put a version override at `minecraft-mod/<mod_id>/wiki/<version>/<module>.md`. The loader selects module order from page frontmatter, legacy `section_order` data, or auto-discovery, in that order. Version files override shared files for the same module ID.

When one or more modules load, the layout renders them and does not render legacy YAML sections or data-driven announcements. The per-page `wiki_top_note` and `wiki_bottom_note` frontmatter values still render. If the loader finds no module, the layout tries the legacy renderer and finally the `home.md` body.

## Legacy data-driven renderer

Existing `_data/wiki_home/<mod_id>.yml` files remain supported when no Markdown modules load. This is a compatibility path, not the active authoring recommendation. Its top-level structure may include:

- `announcements.top` and `announcements.bottom`
- `section_order`, listing keys under `sections`
- `sections`, containing section data
- `version_overrides`, keyed by the exact `minecraft_version` string

Legacy section kinds include `intro`, `key_values`, `integrations`, `development`, `effects`, `compatibility`, `translation`, `links`, and `text`. Includes under `_includes/minecraft-mod/wiki/` render these kinds. For a legacy section override, `hide: true` suppresses that section; `mode: replace` replaces its shared section data. Version-specific announcements may provide `top` and `bottom` lists. Page-level `wiki_top_note` and `wiki_bottom_note` are also supported.

Compatibility sections use `columns`, `rows`, `legend`, and optional `notes`; translation sections use `entries` and optional `closing_text`. Quote YAML strings containing colons, pipes, or Markdown syntax as needed to prevent YAML or Markdown from interpreting them as structure.

## Version route pages

Keep a `home.md` for every wiki version that should have a home route. The version navigation uses the current page name to build links for other available versions. These files can be frontmatter-only when all prose comes from modules, or can contain local Markdown if neither modular content nor legacy section data takes over rendering.

## Authoring and validation

1. Create or edit shared modules under `minecraft-mod/<mod_id>/wiki/`.
2. Add a version-specific module under `wiki/<version>/` only when that version needs different content.
3. Set `wiki_module_order` in home frontmatter when you need an explicit list. An explicit non-empty list also prevents auto-discovery; missing module IDs are skipped.
4. Build the site with `bundle exec jekyll build` and inspect the generated versioned home pages.

For a new version's route files, use [Wiki Version Scaffolder](wiki-version-scaffolder.md). Recipe data and recipe documentation pages remain separate from home modules; the scaffolder reports whether versioned recipe data exists but does not create or copy recipe files.
