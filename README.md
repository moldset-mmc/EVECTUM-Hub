# EVECTUM Hub

[Open the Platinum library (EN)](https://moldset-mmc.github.io/EVECTUM-Hub/) · [Открыть русскую версию](https://moldset-mmc.github.io/EVECTUM-Hub/ru/)

A curated public library of software, agent skills and practical guides. Eleven thematic collections, stable product identities, EN/RU pages and interactive explanations. Empty sections explicitly await publication. Third-party products remain the property of their authors. Interactive demonstrations illustrate workflows, not live execution.

## Build

```sh
node scripts/build.mjs
```

The original public product catalog and legacy guides are preserved. The eleven-category taxonomy is defined in `scripts/platinum-data.json`; `scripts/platinum.mjs` generates locale pages, collection routes and the E-Voice guide from the common body. CSS and runtime are maintained in `docs/assets/platinum/`.
