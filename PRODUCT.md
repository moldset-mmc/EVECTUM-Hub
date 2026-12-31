# EVECTUM Hub

Business owners, developers and people using AI agents come to EVECTUM Hub with a job to do. On a phone, they should be able to describe that job, see a short list of complementary tools, take a ready-to-use prompt to their own agent and return to a guide at the step they saved.

## What visitors can rely on

| Visitor intent | Expected result |
| --- | --- |
| Start with a task | The first screen has a task field, a primary action and examples. A supported task returns two to five distinct tools with a role and a practical reason for each. |
| Look up a tool | Search by name, alias or EH identifier. An exact EH lookup opens the matching guide. Catalog filters, sorting, list and grid views remain available. |
| Ask an agent for help | The localized prompt contains the original task, ordered recommendations, EH numbers, local-language guide links, original sources and instructions to verify availability and obtain approval before external changes. The visitor can inspect, copy or manually select the text. |
| Learn and resume | Each entry opens a guide. It offers a three-step example, a bookmark, a localized TXT download, the full guide and the source. Return restores the previous selection and focus. Saved guides remember the selected step when storage is available. |
| Recover from a problem | Empty input invites a task. A query with no suitable stack offers editing and catalog access. Clipboard and storage failures explain the available fallback. |

## Visual continuity

R3 remains the product standard until the owner explicitly approves a change. A person switching between established and new tools should recognize one illustration style from thumbnail to full guide. Check each pair side by side on an iPhone layout. The language menu should be recognizable and easy to use both closed and open in English, Russian and Romanian.

Use the [R3 visual criteria](./DESIGN.md#r3-visual-acceptance), [project settings](./r3-art-policy.json) and [artwork check](./scripts/check-r3-art.py). Review the rendered preview with the owner. Publication requires a separate decision.

## Editorial standards

Use one public identity per product across English, Russian and Romanian. Every listing needs a real task, a clear description, requirements, setup or reading instructions, a specific example with an expected result, a way to check readiness, troubleshooting, limitations, verification status and original sources. Label illustrative demonstrations. Give the same practical advice across languages, with idiomatic examples in each.

The catalog is independent. Credit EVECTUM for publishing it and developing E-Voice. Preserve each upstream author’s identity. A listing does not establish that software is installed or tested. Record what was examined, the version when known and any limits of the evidence. Keep publication permissions, product maturity and test results distinct.

## Where the product lives

English opens at the site root. Russian and Romanian use `/ru/` and `/ro/` relative to that root. GitHub Pages serves the static site from the public presentation repository. The approved R3 task flow runs locally in the browser. The separate design-prompt template remains in Russian. Opening a source or full guide follows its link. The site does not send the task to an agent or execute the suggested software.

The public build accepts only approved public metadata. Keep the internal archive, private reports, infrastructure details and unpublished Registry or design-standard packages separate. A new listing must work through the same task, prompt, guide and save flow as existing entries. Follow [AGENTS.md](./AGENTS.md) and [DESIGN.md](./DESIGN.md) when extending the site.
