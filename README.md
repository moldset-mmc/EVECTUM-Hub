# EVECTUM Hub

## Find tools and their artwork

Start with [catalog-index.json](./catalog-index.json). One file covers every public tool and collection, with aliases, plain-language tasks, examples, source links and image captions in English, Russian and Romanian. Use the page URL for the reader’s language. Resolve requests for an illustration against its caption.

A local checkout can answer a task or picture query directly:

```sh
node scripts/find-tool.mjs --lang=ru "сделать короткий ролик из урока"
node scripts/find-tool.mjs --image --lang=ro "stilou de alamă"
```

The same [published JSON](https://moldset-mmc.github.io/EVECTUM-Hub/catalog-index.json) and [short directory](https://moldset-mmc.github.io/EVECTUM-Hub/llms.txt) are available without a checkout.

[Open the Platinum library (EN)](https://moldset-mmc.github.io/EVECTUM-Hub/) · [Открыть русскую версию](https://moldset-mmc.github.io/EVECTUM-Hub/ru/) · [Catalog în română](https://moldset-mmc.github.io/EVECTUM-Hub/ro/)

Find software, AI skills and practical guides by topic. Each guide explains what you can do with the tool, links to the original project and says what we checked. Demonstrations use sample data.

Каталог программ, навыков для ИИ и практических руководств. В карточке написано, для чего нужен инструмент, что мы проверили и где найти оригинал. В демонстрациях используются учебные данные.

## Build

Run the build with Node.js and Python 3. It generates the three editions and both copies of the discovery index from the public catalog.

```sh
node scripts/build.mjs
```

The original public product catalog and legacy guides are preserved. The eleven-category taxonomy is defined in `scripts/platinum-data.json`; `scripts/platinum.mjs` generates locale pages, collection routes and the E-Voice guide from the common body. CSS and runtime are maintained in `docs/assets/platinum/`.


## Guides added on 18 December 2026

- [Decepticon](https://moldset-mmc.github.io/EVECTUM-Hub/collections/security/audit/decepticon/): an agent for authorized security testing. Apache-2.0.
- [Context Mode](https://moldset-mmc.github.io/EVECTUM-Hub/collections/mcp/service-connectors/context-mode/): keeps full tool output locally and returns selected evidence to a coding assistant. Elastic License 2.0; source-available with service restrictions.
- [OpenUI](https://moldset-mmc.github.io/EVECTUM-Hub/collections/design-development/prototyping/openui/) remains available through its existing entry.

The new guides include English, Russian and Romanian editions, original conceptual artwork, setup instructions and illustrative walkthroughs. Documentation was reviewed; the two programs were not installed or run.

## Guide prepared on 23 December 2026

- Cinetic Studio v3 — a motion-design skill for coding agents. MIT; documentation reviewed, tool not installed or run.
