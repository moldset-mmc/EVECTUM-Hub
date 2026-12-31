# EVECTUM Hub design

The accepted [R3 release](https://github.com/moldset-mmc/EVECTUM-Hub/commit/40aeb25fedf97cb67a03cb9d267699598c8fbd21) defines the homepages and their in-page views. Platinum defines the existing directory, collection pages and full guides. Keep the same product IDs, artwork and attribution across both. All three languages share the layouts.

## R3 visual acceptance

R3 is mandatory for additions and imports unless the owner explicitly changes the standard. It covers the artwork, the surrounding interface and controls in use. Preserve existing approved covers. Apply these checks to every new or replaced illustration.

1. **Choose a reference first.** Look at a related approved card in the current Hub. [E-Voice](./docs/assets/platinum/e-voice-768.webp) and [Impeccable](./docs/assets/platinum/impeccable-768.webp) show the material and lighting range. Keep the subject specific to the new tool's task.
2. **Compose the cover.** Use a tangible object or small still life on a pale neutral surface, soft directional light, believable contact shadows, brushed metal, glass or matte white material and a restrained color accent. Keep the focal point clear at all four crops below. Exclude flat legacy diagrams, interface screenshots and embedded titles. Reformatting an earlier illustration cannot establish visual continuity.
3. **Compare in context.** Show each approved card and its new counterpart together at equal size in a clickable iPhone preview. Open both, check thumbnails and guides, and match descriptions to the artwork in RU, RO and EN. Check all new entries, even when the same template renders them.
4. **Language menu.** Keep it closed at startup and on reload. Expand only when the user activates the language control. The proposed R3 tray shows the three full language names in one row, below the header and clear of the page title. Stack options if larger text needs more space. Check the closed control, open panel, current language, keyboard focus, selection and dismissal. Use R3 type, surfaces, spacing and focus colors. Keep all choices on screen with 44 × 44 CSS pixel targets. Support touch, Escape and keyboard navigation. Retain a native fallback.
5. **Record the decision.** Keep reference pairs, file hashes and review status in [project settings](./r3-art-policy.json). Run [the artwork check](./scripts/check-r3-art.py) with `--preview` while work is under review and without it before release. Have the owner judge the rendered result. Recheck changed artwork before marking it approved. Obtain separate permission to publish.

## R3 homepages and in-page views

The site root, `ru/` and `ro/` use the shared [stylesheet](./docs/assets/hub-r2/style.css) and [application](./docs/assets/hub-r2/app.js). The folder name predates R3. A catalog addition uses the existing card, stack row and guide templates. It should need no new colors, page-specific CSS, navigation or motion.

### Layout and reading order

1. **Task.** Keep the EVECTUM mark and language control visible. Lead with the question, a brief explanation using the current catalog count, one input, one blue action and three examples. Keep the blue glass artwork decorative and clear of the text. The featured shelf and collection list follow the task controls.
2. **Stack.** Show the original request and a primary copy button. The visitor can expand the instructions for their agent. Each row shows an original thumbnail, ordered role, tool name, short reason, guide link and a separate bookmark button. Make the row easy to tap without toggling the bookmark.
3. **Guide.** Opening an instruction from a stack or bookmark should bring the reader to the guide header. Keep Back, the EH number, title, Save and TXT download together. The reader can move through three steps, check the outcome, read troubleshooting advice and open the full guide or original source.
4. **Return.** Preserve the task, result order, selected filters, expanded prompt, focus and scroll position where applicable. Saved guides resume at the selected step. Empty results and clipboard or storage failures must offer a useful next action.

### Visual reference

| Element | R3 values |
| --- | --- |
| Background and text | White paper `#fff`, ink `#101b32`, secondary text `#4d5c73`, hero background `#edf3fe` |
| Controls | Action `#174dd2`, subtle surface `#f3f6fb`, divider `#d8e1ef`, task-field border `#7284a1` |
| Type | Locally served Manrope 400 and 700 with system fallbacks. Body 16px at 1.52 line height. Guide paragraphs 17px on desktop and 16px on mobile. |
| Width | Main wrapper up to 1240px, stack up to 1090px, reading column up to 820px. Phone side gutters are 20px, reducing to 15px at 385px and below. |
| Artwork | Preserve the shared cover and its responsive thumbnail. Check focal points at the shelf crop (1.56), stack crop (1.32), guide crop (1.49) and narrow mobile grid crop (1.2). |

Keep the translucent web treatment on navigation and controls. Use opaque reading surfaces. Honor reduced transparency and increased contrast with opaque controls. Keep the focus outline visible against the adjacent surface, including over cover art. Check normal text at 4.5:1 or better and necessary control boundaries and focus indicators at 3:1 or better. Compare before rounding.

### Responsive behavior and interaction

- At 1130 CSS pixels and below, the primary task action sits below the input. The stack becomes a single column at 880px. At 760px the bottom dock replaces the desktop navigation and the catalog defaults to a list. Keep the grid toggle available. At 520px guide actions use the available width.
- Allow at least 44 × 44 CSS pixels per tap target. Keep the task input at 16px or larger on phones. Respect the top and bottom safe areas. Keep focused controls clear of the dock and keyboard. Preserve vertical scrolling and pinch zoom.
- Only intentional areas such as the shelf and filter strip should scroll sideways. Test width during the first frame of transitions. Account for the filter strip’s negative margin when calculating motion distance. Never mask an overflow bug by clipping the entire page.
- Keep the short cover-to-guide transition and immediate save feedback. Respect reduced motion on page transitions, saved states and demonstrations. Keep manual step selection and all text usable without animation. Preserve native controls, a skip link, visible keyboard focus, arrow navigation in suggestions, Enter, Escape and the `/` search shortcut.
- Review EN, RU and RO at 320, 390, 430, 768 and 1440 CSS pixels. Check long input, long translated labels, enlarged text, empty results, missing clipboard permission and storage failure. Compare the complete path with [PRODUCT.md](./PRODUCT.md). Record browser, dimensions, observed behavior and any untested physical devices.

## Platinum directory and collection pages

Keep the light platinum canvas, white reading surfaces, graphite type and controlled local color. The owner selected the circular 3D carousel for catalog browsing on 7 December 2026. Apply its rules only to pages that use that carousel. The R3 task form stays first on the three homepages.

Where a large-screen carousel is used, eleven photographic collection covers lead to subcollection filters and product browsing. A large card faces the reader while adjacent cards follow a circular arc with real perspective. The full directory supports search and collection filters.

Preserve all eleven stable collection IDs, shared product IDs and canonical practical guide URLs. Products may belong to several collections without duplicate detail pages. Every published tool has its own original cover. Empty sections state that no tools have been published there. Public catalog data must remain separate from the private archive.

The carousel supports drag, horizontal swipe, horizontal wheel or Shift+wheel, previous/next buttons and focused keyboard navigation from first load. An inactive card moves to the front before it can open. Per the owner’s update on 2026-12-07, autoplay is enabled by default for a visible carousel. It pauses outside the viewport and in hidden tabs, and stops on manual interaction until explicitly resumed. Vertical page scrolling and pinch zoom remain available on touch screens. With reduced motion, the catalog opens paused. A visitor can enable timed card changes without animated movement. Hide playback controls for a single card. On phones and tablets, start with ordinary tasks and a search box. Open a folder on tap. Keep its covers on a native horizontal scroll-snap track. Use one row of 44 by 44 CSS pixel touch targets. The autoplay icon is 10 pixels across and the navigation icons are 16 pixels. Start the first turn as soon as the carousel is visible. Let the browser track the finger and preserve vertical scrolling. Allow one or two columns according to the available width. Exclude back-facing cards from keyboard navigation and keep the static fallback readable. Search and filtering preserve the selected product when possible.

Shared headers, imagery, typography and page spacing connect the catalog to all practical guides. Use the signature from https://evectum.online/ in the footer. Credit EVECTUM as publisher of the catalog and developer of E-Voice, and preserve the authorship of other tools. English, Russian and Romanian share the mobile and desktop layouts. English opens by default. Keep source links, license details and practical test status unchanged by visual work.

E-Voice demonstrates the optional enabled Windows triple-click, floating microphone, local recording, recognition and text insertion in one continuous scene, with play/pause/seek and reduced-motion behavior. Make the three-click gesture prominent in the product lead and guide. Show three visible click counts, then a large circular recording button and a smaller menu button. Calling the panel must not start recording. Provide a hands-on example with separate start and stop actions, and keep the panel visible afterward to match the default behavior. The Windows gesture needs only “Вызывать тройным щелчком”. Enabling the persistent floating button separately is not required. Other products retain source-backed explanatory workflows rather than live runtimes. Apply the Visual Director, Humanizer and Impeccable methodology. Distinguish source checks from desktop and mobile browser verification. Review the interactive deliverable before release.

## Full practical guides

On full guide pages, the Platinum reading surface includes the product's original cover, a shared header, an on-page contents rail and a white reading column. The contents rail highlights the current section and becomes a native disclosure on narrow screens. Keep paragraphs within a comfortable reading measure, commands horizontally scrollable, source links explicit and practical verification separate from the description of a tool. Preserve the original EN/RU/RO routes and older section anchors.

Every guide explains when to use the tool, its workflow, prerequisites, setup or reading path, a concrete example, troubleshooting, limitations and official sources. A book such as FDE has a reading path rather than invented installation steps. E-Voice has static guidance alongside its existing interactive scene. Review Russian and Romanian text with their respective Humanizer tools. The English version must describe the same actions and limitations.

Motion belongs to the explanatory scene and control feedback. Demonstrations begin only after an explicit action, allow direct step selection, stop after one traversal and pause offscreen or in a hidden tab. Reduced motion keeps the explanatory states without a moving cursor or spatial entrance. The three basic scenes illustrate a measurable Pencil button, a five-shot Drama Skills plan and source checking in two Zotero papers. Clearly identify prepared examples and never present them as live tool output.

Shared guide modules own contents navigation, truthful clipboard feedback and reading-position feedback. Keep specialized demonstrations, source attribution and review status intact when extending the common layout.

## Platinum runtime performance

Batch carousel pointer movement into one animation-frame update, and ignore capture-loss events from child elements when touch capture moves to the viewport. Apply the horizontal gesture policy to card hit targets as well as the viewport. Cache E-Voice scene geometry until layout changes. Update text, SVG and accessibility attributes only when their state changes. Serve existing responsive collection covers and avoid mounting the hidden home hero. Report source-operation counts separately from measured browser or device performance.
