# ChefMooon's Hub

ChefMooon's Hub is a Jekyll website for exploring ChefMooon's Minecraft mods,
reading their release updates, and using their wikis. Mod pages bring together
project information, roadmaps, changelogs, and links to external mod platforms.
Visit [ChefMooon's Hub](https://chefmooon.github.io/).

> **AI disclosure:** This software was built with AI assistance under human design and review. Found a problem? Please report it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/images/home-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="./docs/images/home-light.png">
  <img src="./docs/images/home-light.png" alt="ChefMooon's Hub home page">
</picture>

## Explore the site

- Mod pages include individual changelogs and roadmaps, with dated release posts.
- Wikis provide home pages and, where available, recipe, item, and block details.
  Wiki content can be shared between versions or overridden for a specific version;
  some mods use a single version-independent wiki.
- The recipe generator reads mod data and renders recipes for supported Minecraft
  versions and loaders. It validates recipe data and reports missing tag definitions.
- [Recent updates](recent-updates.md) collects posts across mods. The site also
  has [privacy](privacy-policy.md) and [cookie](cookie-policy.md) policy pages.
- Liquid layouts and includes share the site's navigation and presentation.
  Custom Ruby plugins load wiki content, process recipes, and provide Liquid helpers.
  Structured data in `_data/` supplies mod metadata, recipes, translations, and
  release information. Browser scripts support site interactions.

## Getting started

**To run locally:**

The deployment workflow uses Ruby 3.3; `Gemfile.lock` records Bundler 2.6.2.
Install Git, Ruby, Bundler, and the native build tools needed by your Ruby gems
(on Windows, RubyInstaller with Devkit is one option). Initial installation needs
network access for RubyGems and the Minima theme hosted on GitHub. Node.js and npm
are needed for Playwright browser tests. See [local development](docs/local-development.md)
for setup, troubleshooting, and details of each check.

From the repository root:

```sh
gem install bundler -v 2.6.2  # if Bundler is not installed
bundle install
bundle exec jekyll serve
```

Open [http://localhost:4000](http://localhost:4000). Stop the server with Ctrl+C.
Restart it after changing `_config.yml` or Ruby plugin code.

## Development

| Command | What it covers | When to run |
| --- | --- | --- |
| `bundle exec jekyll serve` | Local site preview | While developing |
| `bundle exec jekyll build` | Build the site into `_site/` | Before checking generated output |
| `bundle exec htmlproofer ./_site --assume-extension=.html --disable-external --root-dir (Resolve-Path _site).Path` | Generated internal links (PowerShell) | After building |
| `ruby run_tests.rb` | Recipe fixture, edge-case, and discovery tests | After recipe changes |
| `npm --prefix _e2e run test` | Browser tests | After browser-facing changes |

See the [full command list](docs/local-development.md#commands) for individual test and setup commands.

The Ruby tests need Minitest installed separately; `run_tests.rb` also needs
`minitest-reporters`. Run them outside `bundle exec`, as described in the local
development guide. Playwright starts Jekyll on port 4000 or reuses a server already
there; make sure that server is this site. HTMLProofer's command above skips external
links. Browser screenshot baselines are platform-specific.

## Contributing

Follow [AGENTS.md](AGENTS.md) for repository conventions, validation and deployment
constraints. Consult the guides below before changing wiki content, recipes, or
maintenance scripts, and include relevant documentation updates with script changes.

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

## License

This project is licensed under the [MIT License](LICENSE).
