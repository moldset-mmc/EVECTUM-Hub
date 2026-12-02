# EVECTUM Hub

A curated, multilingual discovery library of useful software, agent skills and developer tools.

**Public site:** https://moldset-mmc.github.io/EVECTUM-Hub/

The public catalog contains descriptions, category and subcategory pages, original project links and clearly stated review status. It is not a hosted execution service. The private working archive and its history are deliberately excluded.

## Maintain the library

- `catalog.public.json` is the public, allowlisted editorial data. Each collection can have multiple subcollections and tools. Localize every title and description in English and Russian.
- Run `node scripts/build.mjs` from the repository root to generate static pages into `docs/`. No third-party runtime or build dependency is needed. The self-hosted Golos Text font is licensed under OFL (see `docs/assets/OFL.txt`).
- Publish from the `main` branch, `/docs` folder, through GitHub Pages. English is the default. Russian lives at `/ru/` with matching URLs.
- Never copy private notes, credentials, raw internal archives or private repository history. Credit all upstream projects; no ownership of third-party products is implied.
- Documented selections and evaluation candidates have distinct status; do not claim runtime testing without proof.

## Design

See PRODUCT.md and DESIGN.md. Every thematic collection and product has original vector artwork, responsive layout and keyboard-accessible navigation. All pages are generated as real HTML routes.
