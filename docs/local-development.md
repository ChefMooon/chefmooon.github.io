# Local development

ChefMooon's Hub is a Jekyll static site. Jekyll combines Markdown pages, Liquid layouts, data files, Sass, and custom Ruby plugins into the generated site. Run the commands below from the repository root unless stated otherwise.

## Prerequisites

- Git and Ruby with Bundler. The GitHub Pages workflow uses Ruby **3.3**; the lockfile records Bundler **2.6.2**. On Windows, use a Ruby installation with the development tools needed to compile native gems (such as RubyInstaller with Devkit).
- Internet access for the initial gem installation: the Gemfile includes the Minima theme from GitHub, and the site also uses a remote theme.
- Node.js and npm only if you want to run the Playwright browser tests. The Node dependencies live in `_e2e`, not at the repository root.

If Bundler is missing, install it with `gem install bundler -v 2.6.2`. Then install the project's locked dependencies:

```sh
bundle install
bundle exec jekyll serve
```

Open [http://localhost:4000](http://localhost:4000). Keep the terminal open while developing and stop the server with Ctrl+C. Jekyll watches source files and rebuilds after changes; refresh the browser to see them. Restart the server after changing `_config.yml` or Ruby plugin code. If port 4000 is occupied, use `bundle exec jekyll serve --port 4001` and open the corresponding URL.

For extra site debug output, start with the optional overlay:

```sh
bundle exec jekyll serve --config _config.yml,_config_debug.yml
```

## Where to make changes

| Location | Purpose |
| --- | --- |
| Root Markdown files and `_posts/` | Site pages and dated posts. |
| `minecraft-mod/` | Mod pages and modular wiki content, including version-specific content. |
| `_data/` | Structured site, mod, recipe, and translation data. |
| `_layouts/` and `_includes/` | Liquid page templates and reusable components. |
| `_sass/` and `assets/` | Styles, browser JavaScript, images, and other static assets. |
| `_plugins/` and `lib/recipe_generator/` | Jekyll extensions and recipe generation logic. |
| `scripts/` | Maintenance scripts for release information and wiki status. |
| `_site/` | Generated output; edit the source files instead. |

See the [documentation index](README.md) for wiki authoring, styling, translations, recipe validation, and maintenance scripts.

### Stylesheet override

The site's default layout loads [`assets/css/main.css`](../assets/css/main.css) for its styles. [`assets/css/style.scss`](../assets/css/style.scss) is an intentionally empty local override of the Minima remote theme's Sass entry point. It prevents Jekyll from compiling the theme's unused stylesheet and emitting its Sass deprecation warnings. A generated `style.css` may still exist, but the site's layout does not load it. Keep the override in place unless the site starts using Minima's stylesheet; make site styling changes in `main.css` instead. See the [styling guide](styling-guide.md) for conventions.

## Commands

| Purpose | Command |
| --- | --- |
| Run recipe fixture and edge-case tests | `ruby _tests/recipe_generator_test.rb` |
| Validate discovered recipe data | `ruby _tests/recipe_generator_discovery_test.rb` |
| Install browser test dependencies | `npm --prefix _e2e ci` |
| Install the Playwright browser | `npx --prefix _e2e playwright install chromium` |

## Build and check the site

Generate the site without starting a server:

```sh
bundle exec jekyll build
```

The output goes to `_site/`. To check generated internal links, build first and then run:

```powershell
bundle exec htmlproofer ./_site --assume-extension=.html --disable-external --root-dir (Resolve-Path _site).Path
```

External links are intentionally excluded from this check; see the [HTMLProofer guide](htmlproofer.md) for details.

### Ruby recipe tests

The recipe tests use Minitest, which is not declared in the Gemfile. Install it separately if needed, and run these commands with Ruby outside `bundle exec`:

```sh
gem install minitest
ruby _tests/recipe_generator_test.rb
ruby _tests/recipe_generator_discovery_test.rb
```

The first suite exercises fixtures and edge cases; the second discovers and validates recipe data in the repository. See the [test guide](../_tests/README.md) for targeted and verbose runs. The optional `ruby run_tests.rb` runner additionally requires the separately installed `minitest-reporters` gem.

### Browser tests

Install the locked npm dependencies and Chromium once, then run the suite:

```sh
npm --prefix _e2e ci
npx --prefix _e2e playwright install chromium
npm --prefix _e2e run test
```

Playwright starts Jekyll on `http://127.0.0.1:4000` if a server is not already available there; otherwise it reuses the existing server. Stop any unrelated server on that port before testing. The suite includes interaction and screenshot checks. Screenshot baselines are platform-specific; inspect differences before intentionally updating them with `npm --prefix _e2e run test:update`. Browser tests are not part of the current Pages deployment workflow.

## Deployment and troubleshooting

- Pushes to `main`, or a manual run of **Deploy Jekyll site to Pages**, build and deploy through [GitHub Actions](../.github/workflows/jekyll.yml). The workflow builds with `JEKYLL_ENV=production` and a Pages-provided base path. A successful local preview does not itself publish the site. Work on `dev`; agents must not push, merge to `main`, or tag without explicit owner instruction. Follow [release-site](../.github/skills/release-site/SKILL.md) for intentional releases.
- If `bundle install` fails while compiling a gem, check that Ruby's native build tools are installed and that your Ruby version matches the workflow. If a gem or theme cannot be fetched, check network access to RubyGems and GitHub.
- If a change does not appear, check the terminal for build errors, refresh the browser, and restart Jekyll for configuration or plugin changes. Run `bundle exec jekyll clean` followed by `bundle exec jekyll serve` if stale generated output or cache is suspected.
- If Playwright cannot find Chromium, rerun the browser installation command. If screenshot comparisons fail across platforms, inspect the generated differences and the platform-specific baselines before updating them.
