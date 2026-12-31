# EVECTUM Hub public presentation repository

Read [PRODUCT.md](./PRODUCT.md), [DESIGN.md](./DESIGN.md), [MAINTENANCE-RU.md](./MAINTENANCE-RU.md) and `catalog.public.json` before changing the site. The owner accepted the R3 task flow published in [40aeb25f](https://github.com/moldset-mmc/EVECTUM-Hub/commit/40aeb25fedf97cb67a03cb9d267699598c8fbd21). Use that release as a visual and functional reference. Start work from the current branch and preserve newer approved additions.

## Apply R3 without waiting for a reminder

Keep the language selector closed on load, including in previews. Respect the owner’s choice of language and preserve the typed query. R3 is the standing requirement for every Hub change, including artwork and open menus. Changing the design standard requires explicit owner approval. Read [the visual acceptance criteria](./DESIGN.md#r3-visual-acceptance) and [project settings](./r3-art-policy.json) before importing content. Reuse verified facts from older drafts. Create each cover to match an approved Hub illustration. An old cover resized or converted to WebP still needs replacement.

Run [the artwork check](./scripts/check-r3-art.py) with `--preview`. Show every new card beside its approved reference in the interactive iPhone preview. Open both cards and test the expanded language menu in RU, RO and EN. Keep pending work under review. Before release, run the check again without the flag. Technical results cannot grant visual approval or permission to publish.

## Protect the user journey

1. The first screen offers task entry, a primary action and three examples. Keep the featured shelf and collections below it. Preserve English at the root, Russian at `ru/` and Romanian at `ro/`.
2. Keep direct EH lookup, name suggestions, task matching, filters, sorting, list and grid views. A stack has two to five distinct tools. Show a localized role and reason for each. Unmatched tasks must offer editing and catalog access.
3. Preserve the localized command generated from the exact task and actual results. Each entry needs its name, EH number, role, reason, localized guide URL and original source. The command asks the agent to verify the tools, explain substitutions and get approval before external actions. Preserve manual text selection when clipboard access fails. Keep the separate design prompt in `scripts/hub-redesign/prompt.txt` with exactly one `{{ЗАДАЧА}}` slot.
4. Keep every guide accessible from results, the catalog and bookmarks. Save a stable tool ID and the selected step. Preserve existing bookmarks under `evectum.hub.saved.v1` and step positions under `evectum.hub.saved.v1.steps.v2`. Explain the tab-only fallback when storage fails. Keep localized UTF-8 TXT downloads, in-page return, browser Back, keyboard focus and the previous query, filters and prompt disclosure.
5. Task matching and prompt creation run in the browser. A listing or demonstration does not certify installation or execution. Keep untrusted text inert. Do not send tasks to a remote agent automatically.

## Add a repository through the shared data

Work only on entries authorized for public release. Follow the current EVECTUM Visual Director instructions in the maintainer’s authorized workspace, including the required Impeccable design review. If those instructions or the necessary artwork are missing, identify the gap before releasing the entry. Keep private references and history out of this repository.

| Area | What to maintain |
| --- | --- |
| Identity and attribution | Check the author’s project, documentation, version, license and evidence. Confirm the approved EH number, stable internal ID, slug and guide paths. Preserve one guide per language even for tools in multiple collections. Never assign a number from a gap in the public list. |
| Catalog and artwork | Update the relevant records in `catalog.public.json` and `scripts/platinum-data.json`. Add the original cover, thumbnail, captions, aliases, category and subcollection membership. Keep all eleven collection IDs. Check `scripts/discovery-terms.json` and `scripts/mobile-actions.json`. |
| Reader copy | Maintain `scripts/plain-language.json`, `scripts/romanian-cards.json` and any affected group and message translations. Follow the field order used by `scripts/plain-language.mjs`. Check the resulting `firstUse` data in all three languages. |
| Task matching | Add the new tool’s profile in `scripts/hub-redesign/stack-profiles.json` keyed by its stable internal ID. Supply localized `role`, `why` and `queries` plus valid `partners` by internal ID. Use realistic user requests. Test the new tool as the lead result alongside complementary partners. Preserve earlier matches and direct EH access. |
| Public records | Reconcile the approved public records with `docs/registry/registry-index.json`. A mismatch blocks the release. Resolve it through the authorized public-data process. Never import the private archive, widen visibility or publish another Registry application as a side effect. |

Describe what the person provides, what they do, what result they can check and where human judgment is needed. Explain unfamiliar terms. For each language, supply prerequisites, a setup or reading path, three meaningful steps, a worked example, the expected outcome, readiness checks, troubleshooting, limits, advice and sources. Keep documented behavior, observed tests and publication approval separate. Mark prepared examples clearly.

## Required Humanizer review

Review every new entry and every change to reader-facing text before sharing a preview or publishing. Read the `humanizer-ru` SKILL.md and apply it to changed Russian text. Review Romanian with Romanian Humanizer. Edit English independently using the same plain-language principles. Cover cards, guides, collections, demo steps, prompts, labels, image descriptions and metadata. Retain names, source links, commands, quoted originals, versions, licenses, attribution and review status. Compare the rendered translations and links. Record the scope of review. If `humanizer-ru` is unavailable, report the missing review and hold the affected copy until reviewed.

## Build, verify and publish

- The R3 homepages share `docs/assets/hub-r2/app.js` and `style.css`. The folder name is historical. Collection pages and full guides retain their Platinum routes and shared assets. Maintain `scripts/platinum.mjs` and `docs/assets/platinum/` for those pages. Routine additions use shared components and content data. Treat a visual redesign as a separate change.
- Run `node scripts/build.mjs` in a clean checkout. Keep `scripts/hub-redesign/publish_site.py` as the last homepage renderer. Regenerate the root and Pages discovery files and inspect the changes. Do not hand-edit generated homepages or `catalog.js` to compensate for missing input data.
- Run `python3 -B scripts/hub-redesign/check-release.py` and the browser checks in [the maintenance guide](./MAINTENANCE-RU.md). Exercise each new task in all languages, exact EH, no results, both clipboard paths, guide steps, bookmark persistence, TXT, back navigation, language changes, long text and reduced motion. Compare existing and new entries on phones and desktop using [DESIGN.md](./DESIGN.md).
- Review an interactive candidate on mobile and desktop. Run the native Impeccable detector when available. Distinguish automated checks, manual review, emulation and physical device testing. Include the exact preview, public file list, base revision, verification results and any gaps in the proposal. Obtain owner approval for external changes before publishing.
- Before updating the branch, recheck its head, the approved diff and the rollback revision. If the base has changed, reconcile the new work and verify the resulting candidate again. After deployment check the three live homepages, changed guide and artwork URLs, indexes and user interactions. Report the commit and deployment outcome. A successful Pages build alone cannot establish visual quality.

## Find tools and their artwork

Start with [catalog-index.json](./catalog-index.json). One file covers every public tool and collection, with aliases, plain-language tasks, examples, source links and image captions in English, Russian and Romanian. Use the page URL for the reader’s language. Resolve requests for an illustration against its caption.

A local checkout can answer a task or picture query directly:

```sh
node scripts/find-tool.mjs --lang=ru "сделать короткий ролик из урока"
node scripts/find-tool.mjs --image --lang=ro "stilou de alamă"
```

The same [published JSON](https://moldset-mmc.github.io/EVECTUM-Hub/catalog-index.json) and [short directory](https://moldset-mmc.github.io/EVECTUM-Hub/llms.txt) are available without a checkout.
