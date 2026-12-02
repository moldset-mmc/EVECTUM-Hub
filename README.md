<div align="center">

# EVECTUM Hub

**Discover tools worth keeping.**

A considered, independent library of software, agent skills, developer tools and professional implementation guides.

[Explore the library in English](https://moldset-mmc.github.io/EVECTUM-Hub/) · [Открыть русскую версию](https://moldset-mmc.github.io/EVECTUM-Hub/ru/)

<a href="https://moldset-mmc.github.io/EVECTUM-Hub/"><img src="docs/assets/dark/hero.webp" alt="EVECTUM Hub — Dark Interactive Edition, cinematic laptop illustration" width="1080"></a>

</div>

## Dark Interactive Edition

Explore the live dashboard: six featured products and six directions, searchable product navigation, four explanatory modes per product, three simultaneous steps, and controllable playback. The E-Voice feature links to its official project site. The existing collection, subcollection and guide routes remain available. The animations are educational illustrations, not software execution.

[English dashboard](https://moldset-mmc.github.io/EVECTUM-Hub/) · [Русский дашборд](https://moldset-mmc.github.io/EVECTUM-Hub/ru/) · [All guides](https://moldset-mmc.github.io/EVECTUM-Hub/tools/)

## A library designed to be used

EVECTUM Hub is an editorial collection, not a directory of unchecked links. Every reviewed listing should make the product understandable: what it solves, how it works, how to get started and what remains to verify.

| Collection | Explore |
|---|---|
| **Security & privacy** | [Digital footprint and responsible review](https://moldset-mmc.github.io/EVECTUM-Hub/collections/security/) |
| **Design & development** | [Design-to-code workflows](https://moldset-mmc.github.io/EVECTUM-Hub/collections/design-development/) |
| **Creative AI** | [Video and storytelling](https://moldset-mmc.github.io/EVECTUM-Hub/collections/creative-ai/) |
| **Knowledge & research** | [Research assistants and implementation methodologies](https://moldset-mmc.github.io/EVECTUM-Hub/collections/knowledge/) |

## From discovery to practical knowledge

Product pages combine original sources, a clear review status, explanatory workflows and practical guidance. Documentation reviews are distinguished from independently verified runtime tests. Evaluation candidates are clearly identified.

<a href="https://moldset-mmc.github.io/EVECTUM-Hub/collections/security/digital-footprint/sherlock/"><img src="docs/assets/dark/sherlock.webp" alt="Sherlock — conceptual artwork for responsible public brand review" width="460"></a>

**Featured guide:** [Sherlock](https://moldset-mmc.github.io/EVECTUM-Hub/collections/security/digital-footprint/sherlock/) · [Русский](https://moldset-mmc.github.io/EVECTUM-Hub/ru/collections/security/digital-footprint/sherlock/)

Follow the illustrative three-stage workflow from an authorized brand-review scope to possible matches and manual verification. The website does not perform searches or host tool execution.

[All products](https://moldset-mmc.github.io/EVECTUM-Hub/tools/) · [Our approach](https://moldset-mmc.github.io/EVECTUM-Hub/about/)

## Built for clarity

- **English first. Russian in parallel.** Every published route has a matching localized page.
- **Visual direction with purpose.** Original editorial artwork and explanatory motion complement readable documentation; conceptual artwork is not evidence of a working product.
- **Transparent provenance.** Original creators, applicable source licenses and documented limitations are credited.

## Development

This is a static GitHub Pages site, generated from `catalog.public.json` into `docs/` using Node.js. No server-side execution or third-party build dependencies are required.

```sh
node scripts/build.mjs
```

The approved dashboard is rendered by `scripts/dark-home.mjs` from `scripts/dark-home-template.html` and `scripts/dark-home-data.json`. When extending the catalog, add the corresponding three-stage scenarios and artwork to that manifest; the build checks that every catalog product route is represented. Serve `docs/` with any static HTTP server to review the site locally. Publish via the existing GitHub Pages configuration (`main`, `/docs`). See [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md) for the product and design system. Keep the public catalog separate from non-public working materials. Preserve stable IDs and translations.

## Русский

**EVECTUM Hub — библиотека тщательно отобранных программ, навыков агентов и инструментов разработки.** Выбирайте направление, изучайте принцип работы и практические руководства, переходите к первоисточникам. Статус обзора и статус реального тестирования обозначаются отдельно.

[Открыть каталог](https://moldset-mmc.github.io/EVECTUM-Hub/ru/) · [Все инструменты](https://moldset-mmc.github.io/EVECTUM-Hub/ru/tools/) · [Методология FDE](https://moldset-mmc.github.io/EVECTUM-Hub/ru/collections/knowledge/implementation-methods/fde/)

---

Curated by **EVECTUM**. Third-party product names, source code and documentation remain subject to their respective creators' licenses and terms. The self-hosted Golos Text font is provided under [SIL OFL](docs/assets/OFL.txt).
