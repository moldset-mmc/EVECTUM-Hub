# EVECTUM Hub — public presentation repository

## Find tools and their artwork

Start with [catalog-index.json](./catalog-index.json). One file covers every public tool and collection, with aliases, plain-language tasks, examples, source links and image captions in English, Russian and Romanian. Use the page URL for the reader’s language. Resolve requests for an illustration against its caption.

A local checkout can answer a task or picture query directly:

```sh
node scripts/find-tool.mjs --lang=ru "сделать короткий ролик из урока"
node scripts/find-tool.mjs --image --lang=ro "stilou de alamă"
```

The same [published JSON](https://moldset-mmc.github.io/EVECTUM-Hub/catalog-index.json) and [short directory](https://moldset-mmc.github.io/EVECTUM-Hub/llms.txt) are available without a checkout.

This repository publishes the English-first catalog with Russian and Romanian editions through GitHub Pages. Preserve routes, factual attribution, test status and the separation of public editorial data from non-public materials.

For an owner-authorized product addition, follow the current EVECTUM Visual Director instructions available to the maintainer through the authorized project workspace, including the mandatory Impeccable design quality gate. If those instructions or required visual assets are unavailable, report the blocker rather than inventing or lowering the standard. Do not copy private reference artifacts or history into this repository.

Read PRODUCT.md, DESIGN.md and catalog.public.json before changes. Use original high-quality artwork, honest practical guides and purposeful accessible interactive explanations. Preserve approved visual references and content. English is the default. Preserve the Russian guides and the Romanian descriptions, examples and recommendations. Edit Romanian copy with Romanian Humanizer and check the corresponding language links. Review an actual interactive desktop/mobile preview before publication; use native Impeccable detection if available, and distinguish native checks from manual visual review. Never publish unverified test claims or a simulated result as a real tool output.

Use node scripts/build.mjs and keep generated pages aligned with their source. Verify the live Pages deployment, changed URLs, images, interaction states and localization. Respect the owner's approval boundaries; never publish private material.

## Required Humanizer review

Use the Humanizer for every new repository or tool listing and whenever you update its text. Complete the review before sharing the preview or publishing.

- Read the `SKILL.md` for `humanizer-ru` and apply it to all new or changed Russian copy. Edit the English version separately using the same plain-language principles. Cover the catalog, cards, guides, collections, demo steps, interface labels, image descriptions and page metadata. Explain unfamiliar terms in plain words.
- Keep names, source links, commands, versions, licenses, attribution and review status accurate. Preserve quotes and third-party originals. Check that both versions say the same thing.
- Edit the source text used by the build, then read the affected pages in both languages. Record which texts were reviewed in the verification summary. If `humanizer-ru` is unavailable, report the missing check and hold the affected change until the review is complete.

## Write for the person choosing the tool

Open with one plain sentence explaining what the tool does. Follow it with a believable everyday situation. Name the person, what they give the tool, what they do and the result they can see or check. Let the example carry the explanation before introducing specialist terms. Say where the tool stops or where a person must verify the outcome. Identify illustrative scenarios as examples and reserve claims of observed results for documented tests. Apply this to English and Russian whenever a public tool guide is added or revised.

## Platinum Edition

Preserve the owner-selected light Platinum system, 11 stable collection IDs, expandable subcollections, shared product IDs and existing guide URLs. Maintain scripts/platinum-data.json and scripts/platinum.mjs, use the shared runtime and CSS. Never automatically publish private-only archive records. New public entries need a real source, truthful review status and localized practical guidance. Keep accessibility, mobile navigation and explanatory motion. Verify the actual release and do not substitute deployment status for visual QA.
