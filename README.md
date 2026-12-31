# EVECTUM Hub

[English](https://moldset-mmc.github.io/EVECTUM-Hub/) · [Русский](https://moldset-mmc.github.io/EVECTUM-Hub/ru/) · [Română](https://moldset-mmc.github.io/EVECTUM-Hub/ro/)

**English** · Describe a task and choose **Build my stack**. See which tools you can use together, what each one does and where to start. Review the prompt, copy it into your agent’s chat, then save a guide at the step you reached or download a text copy.

**Русский** · Опишите задачу и нажмите **«Подобрать стек»**. Вы увидите, какие программы можно использовать вместе и для чего нужна каждая. Скопируйте промпт в чат с агентом. Откройте инструкцию и сохраните её в закладках на нужном шаге или скачайте файл TXT.

**Română** · Descrie ce vrei să faci și apasă **„Alege instrumentele”**. Vei vedea ce programe poți folosi împreună și la ce te ajută fiecare. Copiază promptul în conversația cu agentul tău. Salvează ghidul la pasul la care ai ajuns sau descarcă-l în format TXT.

## Try the task flow

1. Choose **iPhone site** or enter “Redesign a website for iPhone”. A matched task returns two to five distinct tools. An unknown task offers a way to refine the request or browse the [full catalog](https://moldset-mmc.github.io/EVECTUM-Hub/tools/).
2. Open **Agent instructions**. Check the task, roles, EH numbers, guide links and original sources. Use **Copy prompt**. If clipboard access fails, the site selects the text for manual copying.
3. Open a guide, select step two and choose **Save guide**. Go back to the same stack. Open **Saved** to resume the guide, or use **Download TXT** for a separate copy.
4. For a known tool, enter its exact EH number. For example, `EH-000075` opens [Impeccable](https://moldset-mmc.github.io/EVECTUM-Hub/collections/design-development/design-to-code/impeccable/) directly.

Matching runs in the browser using the public catalog and curated rules. EVECTUM Hub does not submit the task to an agent, install programs or check your device for them. The visitor chooses where to paste the prompt. Guides distinguish documented capabilities from verified tests. Demonstrations use sample data.

Your current task may reset on reload. Bookmarks and reading steps use local browser storage when available. If storage is blocked, bookmarks last for the current tab. Catalog filters can appear in the URL. Keep sensitive information out of searches and shared links.

## Find tools and their artwork

Start with [catalog-index.json](./catalog-index.json). One file covers every public tool and collection, with aliases, plain-language tasks, examples, source links and image captions in English, Russian and Romanian. Use the page URL for the reader’s language. Resolve requests for an illustration against its caption.

A local checkout can answer a task or picture query directly:

```sh
node scripts/find-tool.mjs --lang=ru "сделать короткий ролик из урока"
node scripts/find-tool.mjs --image --lang=ro "stilou de alamă"
```

The same [published JSON](https://moldset-mmc.github.io/EVECTUM-Hub/catalog-index.json) and [short directory](https://moldset-mmc.github.io/EVECTUM-Hub/llms.txt) are available without a checkout.

## Maintain the website

**R3 applies to every new card, illustration and menu state by default.** Use the [visual acceptance criteria](./DESIGN.md#r3-visual-acceptance) and [project settings](./r3-art-policy.json). In the interactive iPhone preview, compare each new card with an approved card side by side and inspect the open language menu in RU, RO and EN. Publication requires separate owner approval.

The approved R3 homepages for English, Russian and Romanian share `docs/assets/hub-r2/`. The directory retains its historical name. The Platinum templates still serve the directory, collections and full guides. Keep their stable links and all eleven collection IDs.

Start with the [product brief](./PRODUCT.md), [design rules](./DESIGN.md), [contributor instructions](./AGENTS.md) and [maintenance guide in Russian](./MAINTENANCE-RU.md). A new repository needs an original illustration, three localized guides, matching public records and a [task profile](./scripts/hub-redesign/stack-profiles.json). Check the whole path from a real task to the saved guide in every language.

Run the build and validation from a clean checkout using Node.js and Python 3. For preview, run `python3 scripts/check-r3-art.py --preview`. The [artwork check](./scripts/check-r3-art.py) also requires approved status for release. See the maintenance guide for browser prerequisites, the reusable repository request and approval steps.

```sh
node scripts/build.mjs
python3 scripts/check-r3-art.py
python3 -B scripts/hub-redesign/check-release.py --full
```

The build uses the public catalog and the collection model in `scripts/platinum-data.json`. It produces the localized pages and both copies of the discovery index. The final renderer writes the three R3 homepages and their shared catalog data. Keep the generated files aligned with their sources. Review the candidate before publishing.

## Guides added on 18 December 2026

- [Decepticon](https://moldset-mmc.github.io/EVECTUM-Hub/collections/security/audit/decepticon/) is an agent for authorized security testing. Apache-2.0.
- [Context Mode](https://moldset-mmc.github.io/EVECTUM-Hub/collections/mcp/service-connectors/context-mode/) keeps full tool output locally and returns selected evidence to a coding assistant. Elastic License 2.0 makes the source available with service restrictions.
- [OpenUI](https://moldset-mmc.github.io/EVECTUM-Hub/collections/design-development/prototyping/openui/) remains available through its existing entry.

The new guides include English, Russian and Romanian editions, original conceptual artwork, setup instructions and illustrative walkthroughs. The review covered documentation only. Neither program was installed or run.

## Guide prepared on 23 December 2026

- [Cinetic Studio v3](https://moldset-mmc.github.io/EVECTUM-Hub/collections/creative-ai/video-storytelling/cinetic/) — a motion-design skill for coding agents. MIT. The review covered documentation only. The tool was not installed or run.
