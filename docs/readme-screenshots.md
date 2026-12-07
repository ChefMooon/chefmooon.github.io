# README screenshots

Run `npm --prefix _e2e run capture:readme-screenshots` after a visible UI change. The script starts Jekyll and captures the home page in light and dark themes using Edge, writing `docs/images/home-light.png` and `docs/images/home-dark.png` for the README picture block. It requires installed bundled gems and the existing Playwright dependency; external requests are blocked.
