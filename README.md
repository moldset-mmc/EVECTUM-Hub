# EVECTUM Hub

[Open the Platinum library (EN)](https://moldset-mmc.github.io/EVECTUM-Hub/) · [Открыть русскую версию](https://moldset-mmc.github.io/EVECTUM-Hub/ru/) · [Catalog în română](https://moldset-mmc.github.io/EVECTUM-Hub/ro/)

Find software, AI skills and practical guides by topic. Each guide explains what you can do with the tool, links to the original project and says what we checked. Demonstrations use sample data.

Каталог программ, навыков для ИИ и практических руководств. В карточке написано, для чего нужен инструмент, что мы проверили и где найти оригинал. В демонстрациях используются учебные данные.

## Build

```sh
node scripts/build.mjs
```

The original public product catalog and legacy guides are preserved. The eleven-category taxonomy is defined in `scripts/platinum-data.json`; `scripts/platinum.mjs` generates locale pages, collection routes and the E-Voice guide from the common body. CSS and runtime are maintained in `docs/assets/platinum/`.
