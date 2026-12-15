# Paste this into OpenCode

Copy everything inside the box into OpenCode, from the root of your portfolio project.

```
You are working inside my existing portfolio project (Vite + React + Tailwind). Do NOT rebuild or restyle anything that already exists, especially the hero.

I added a folder called `case-study-brief/` to the project root. It is your complete brief. Read these in this order before writing any code:

1. case-study-brief/README.md
2. case-study-brief/spec/01-build-spec.md        (what to build, structure, data, routing, acceptance checks)
3. case-study-brief/spec/02-design-and-motion.md (look, folder anatomy, scroll-stack behaviour, hover motion)
4. case-study-brief/content/folders.json          (the five folders, their short copy and image paths)
5. case-study-brief/reference/stack-prototype.html plus stack-01-first.png, stack-02-transition.png, stack-03-hover.png (a working visual prototype of exactly what I want. Port the ideas. Do not ship the file.)

THE TASK
Add a "Case Studies" section to my portfolio. It is a stack of 5 paper folders that pile up as you scroll, like the "Superpowers" section on https://elenagonci.com: each folder has a tab at its top-left, slides up over the previous one, and leaves the earlier tabs stacked at the top. Inside each folder, on the left: a small eyebrow ("CASE STUDY N°1"), a bold headline, one short paragraph and pill buttons. On the right: one of MY images (assets/cards/*.jpg) in place of the white-and-yellow card used on that site.

Hover motion on the image card follows the retro motion style of https://www.nibirimtiaz.me/ (stepped, hard-edged, slightly mechanical). Defaults are in 02-design-and-motion.md.

Each folder has a ready slot for a full case study that I will write later. Until a case study is published, its main button is disabled and reads "Case study — coming soon". Do NOT write any case study content.

BEFORE YOU CODE
1. Inspect my project: framework, router, fonts, colour tokens, how the hero is built. Reuse my fonts and tokens. Summarise what you found in 5 lines.
2. If you can open a browser, look at the Superpowers section on elenagonci.com (scroll through it) and the hover behaviour on nibirimtiaz.me. Match the real timing and easing. Where it differs from the spec, tell me and follow the live reference. If you cannot open them, follow the spec as written and say so.
3. Post a short plan (files to add or change). Wait for my OK only if it touches the hero or existing routes.

BUILD RULES
- Data-driven from `content/folders.json`. Keep the JSON shape. Copy `assets/cards/` into the project's public or assets folder and fix the paths.
- Stacking uses CSS `position: sticky` with an increasing `top` per folder. No scroll-jacking and no scroll listeners for the stack itself.
- Folder 5's image (portfolio-os-card.jpg) is a stand-in. Use it, and leave a TODO comment saying to replace it.
- Case study slot: route `/case-studies/:slug` renders `content/case-studies/<slug>.md` when the folder's status is "published". Otherwise show a "coming soon" page. `content/CASE_STUDY_TEMPLATE.md` is the template. Do not invent copy.
- If the hero already has project folders, a single click on one scrolls to the matching folder in this section (match by slug, see 01-build-spec.md). Do not change how the hero looks.
- Keyboard and accessibility: visible focus, buttons are real buttons or links, tabs are focusable and scroll to their folder.
- Respect prefers-reduced-motion: no tilt, no stepped transitions, no reveal animation.
- Responsive: the stack works at 1440, 768 and 390 px. On mobile the image drops below the text.
- No new heavy dependencies. `react-router-dom` and a markdown renderer are allowed only if missing.
- Big type (folder headlines and any large display text here) must use Bricolage Grotesque, weight 700. Install it via Google Fonts or @fontsource-variable/bricolage-grotesque. Body and buttons keep my existing font.
- No sound.

WHEN DONE
Run the dev server and check at 1440, 768 and 390 px. Walk through the acceptance checklist at the bottom of 01-build-spec.md and report each item pass or fail. List anything you could not verify.
```

## Shorter version (if OpenCode's context is tight)

```
Read case-study-brief/README.md, then spec/01-build-spec.md and spec/02-design-and-motion.md, then build exactly that. Copy and data come from content/folders.json, images from assets/cards/. Match reference/stack-prototype.html. Do not touch the hero's look. Do not write case study copy. Report the acceptance checklist as pass/fail when finished.
```
