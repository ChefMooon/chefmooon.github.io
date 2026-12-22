# Repository guidance

## Project

ChefMooon's Hub is a Jekyll site for Minecraft mods, their updates and wikis.
Ruby plugins process recipe and wiki data into Liquid templates. The site supports
versioned and `mono_wiki` content and multiple Minecraft loaders.

## Layout

- `_config.yml`, `Gemfile`: site configuration and Ruby dependencies.
- `_data/`: mod metadata, recipes, language strings, tags and release information.
- `minecraft-mod/`: mod pages and shared or version-specific wiki content.
- `_posts/`: dated mod changelog posts.
- `_layouts/`, `_includes/`: Liquid templates and reusable components.
- `_plugins/`, `lib/recipe_generator/`: Jekyll plugins and recipe processing.
- `assets/`, `_sass/`: styles, browser scripts, images and other assets.
- `scripts/`: wiki and release metadata maintenance tools.
- `_tests/`, `_e2e/`: Ruby tests and Playwright browser tests.
- `_site/`: generated output; change sources rather than generated files.

## Development and validation

Run commands from the repository root unless stated otherwise. The Pages workflow
uses Ruby 3.3; the lockfile records Bundler 2.6.2. Install Ruby build tools on
Windows, and use Node.js and npm for browser tests. Theme installation needs network
access. See [local development](docs/local-development.md) for details.

```powershell
bundle install
bundle exec jekyll serve
bundle exec jekyll build
bundle exec htmlproofer ./_site --assume-extension=.html --disable-external --root-dir (Resolve-Path _site).Path
ruby _tests/recipe_generator_test.rb
ruby _tests/recipe_generator_discovery_test.rb
ruby run_tests.rb
npm --prefix _e2e ci
npx --prefix _e2e playwright install chromium
npm --prefix _e2e run test
```

Build before HTMLProofer; its command skips external links. Ruby tests require
Minitest installed separately; the optional runner also requires minitest-reporters.
Playwright can reuse a server on port 4000; ensure it is the intended site.
Restart Jekyll after changing `_config.yml` or Ruby plugin code. Choose checks
appropriate to the change and report what was not run.

`npm --prefix _e2e run capture:readme-screenshots` regenerates the light and dark pair used by the README picture block; run it after a visible UI change.

## Content and data conventions

- Keep valid YAML front matter enclosed by `---` and match `mod_id` to mod data.
- Use existing kebab-case paths where applicable, snake_case front matter keys,
  Minecraft language keys such as `block.ubesdelight.lumpia_feast`, and lowercase
  mod/version/loader tag slugs. Existing mod IDs and paths are not interchangeable.
- Changelog posts live in `_posts/{mod_id}/YYYY-MM-DD-version.md` and use
  `minecraft-mod/post/changelog`, `mod_id`, comma-separated `minecraft_version`,
  and `minecraft_loader`; tags are generated from the front matter.
- Wiki pages set `mod_id`, `minecraft_version` and the appropriate wiki layout.
  Follow existing routes and metadata when adding a mod or Minecraft version.
- Recipe YAML belongs under `_data/{mod_id}/recipes/{version}/`; language data
  belongs under `_data/{mod_id}/lang/`. Match version folders and wiki metadata.
- Choose either versioned wiki content or `mono_wiki` for a mod consistently.
  Version-specific wiki modules override shared modules; review overrides before
  scaffolding a version and use the scaffolder's `--dry-run` first.
- Use loader-specific condition keys correctly: `fabric:load_conditions`,
  `neoforge:conditions`, or Forge `conditions`.
- Recipe ingredients can contain items, tags, fluids, counts or amounts. Shaped
  recipe quantities follow the pattern. Use existing data as the format reference.

## Recipe generator

Read [the recipe generator architecture](lib/recipe_generator/README.md) before
changing the plugin. `_plugins/recipe_generator.rb` explicitly requires and
includes shared utilities and mod normalizers from `lib/recipe_generator/`.
`SchemaRegistry` maps recipe types to schemas and normalizer methods;
`_data/crafting_types.yml` supplies display names, not type registration.

For a new type, inspect the actual recipe data and a related normalizer, implement
and register the type in its mod module, and use existing shared normalization
helpers where appropriate. Normalized recipes need `type`, `input` and `output`.
For a new mod module, add both its require and include to the coordinator. Keep
shared utilities generic and update architecture documentation and focused tests.
Review validation warnings, missing tag definitions and version/loader handling.

## Script documentation

When creating or changing any file in `scripts/`, update the related documentation
in the same task. If no script-specific guide exists, create one in `docs/` and add
it to `docs/README.md`. Update usage, output and troubleshooting examples as needed;
include documentation in implementation plans and check it against the script.

## Safety and formatting

- Preserve the LF text endings specified by `.gitattributes` and `.editorconfig`;
  Windows shell scripts use CRLF. Keep final newlines.
- Do not overwrite generated or shared wiki content blindly; inspect existing data
  and use dry runs for filesystem-generating maintenance commands.
- Keep `assets/css/style.scss` as the unused Minima stylesheet override; make site
  styling changes in `assets/css/main.css` following the styling guide.
- Do not expose secrets, alter unrelated content, or treat validation warnings as
  proof that all content is correct.

## Deployment

For intentional site releases, follow [release-site](.github/skills/release-site/SKILL.md); use [changelog-to-site-post](.github/skills/changelog-to-site-post/SKILL.md) for announcements.
For a mod changelog post that only adds or edits files under `_posts/`, follow [release-mod-post](.github/skills/release-mod-post/SKILL.md).

The working branch is `dev`; local commits are fine. Pushing to `main` deploys
the site to GitHub Pages. Agents never push, merge to `main`, or tag without the
owner's explicit instruction. The Pages workflow can also be run manually.

## Documentation index

- [Documentation index](docs/README.md)
- [Local development](docs/local-development.md)
- [Wiki version checklist](docs/wiki-version-checklist.md)
- [Wiki version scaffolder](docs/wiki-version-scaffolder.md)
- [Wiki module loader](docs/wiki-module-loader.md)
- [Wiki home system](docs/wiki-home-system.md)
- [Wiki status checker](docs/wiki-status-checker.md)
- [Release info updater](docs/release-info-updater.md)
- [Styling guide](docs/styling-guide.md)
- [Translations](docs/translations.md)
- [HTMLProofer](docs/htmlproofer.md)
- [Recipe validation](docs/recipe-validation-system.md) (its type-extension instructions are outdated; use the architecture guide)
- [Recipe generator architecture](lib/recipe_generator/README.md)
- [Ruby test guide](_tests/README.md)
