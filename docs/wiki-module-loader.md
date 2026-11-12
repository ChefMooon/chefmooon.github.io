# Wiki Module Loader

`_plugins/wiki_module_loader.rb` loads modular Markdown sections for pages using the `minecraft-mod/wiki/home` layout. It runs during Jekyll generation and stores rendered modules on `page.wiki_modules`.

## Content locations and precedence

For a home page at `minecraft-mod/<mod>/wiki/<version>/home.md`, modules are stored in that mod's wiki root:

- Shared module: `minecraft-mod/<mod>/wiki/<module>.md`
- Version-specific override: `minecraft-mod/<mod>/wiki/<version>/<module>.md`

When an ordered module exists in both locations, the version-specific file is used. Otherwise the shared file is used. A missing module is skipped. Modules are plain Markdown and may include Liquid; Liquid is rendered with the current site and page context before the layout converts the result to Markdown/HTML.

## Choosing module order

The loader uses the first non-empty array from these sources:

1. `wiki_module_order` in the home page front matter.
2. `section_order` in `_data/wiki_home/<mod_id>.yml` (legacy compatibility).
3. Auto-discovery of Markdown files directly inside the mod's `wiki/` directory.

Auto-discovery excludes `home`, `recipes`, `item-details`, `block-details`, and `translations-overview`. It sorts known names in this preferred order: `intro`, `features`, `effects`, `mod_integrations`, `development`, `compatibility`, `translation`, `links`; remaining names follow alphabetically. Version-only override files are not discovered by themselves: their module ID must be in the selected order (or a shared file of that name must be discovered).

Use an explicit non-empty order to control modules. To disable discovery for one page, set an order containing an ID with no corresponding shared or version-specific file, for example `wiki_module_order: [no-modules]`. An empty or absent array does not disable discovery; it falls through to the next source.

## Layout behavior

The loader only sets `page.wiki_modules` when it finds at least one non-empty module. The home layout renders those modules in order and marks version overrides in the rendered section. When modules exist, the legacy `wiki_home` section renderer and its data-driven announcement blocks are skipped. Per-page `wiki_top_note` and `wiki_bottom_note` still render.

When no modules are found, `_layouts/minecraft-mod/wiki/home.html` uses the legacy data-driven sections if `site.data.wiki_home[mod_id].section_order` is present; otherwise it renders the `home.md` body. This permits gradual migration. The layout also renders its standard introductory paragraph in either mode.

## Reserved names and errors

Reserved filenames are excluded only from auto-discovery; an explicitly ordered reserved name can still be read as a module if a matching module file exists. If Liquid rendering fails, the plugin logs a warning and uses the raw Markdown as fallback.

## Related guidance

See [Wiki Home System](wiki-home-system.md) for authoring examples and the legacy renderer's data structure. See [Wiki Version Scaffolder](wiki-version-scaffolder.md) for creating new version route pages.
