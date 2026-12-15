# 01 · Build spec

## Goal
A **Case Studies** section made of 5 stacked paper folders that pile up on scroll. Each folder shows short copy on the left and one of the owner's images on the right, and has a ready slot for a full case study to be added later.

The owner's reference is a screen recording of the "Superpowers" section on elenagonci.com. The prototype in `reference/` reproduces it. Match it.

## Out of scope (do not do)
- Do not change the hero's look or layout.
- Do not write, summarise or invent case study copy. `content/source-drafts/` is reference only.
- Do not add a CMS, backend, database or analytics.
- Do not add sound.
- Do not add the floating dock from the reference video. The owner's site already has its own.

## Stack
Detect it first. Expected: Vite + React + Tailwind. Reuse existing colour tokens and body fonts. Add Bricolage Grotesque for big type (see 02). Allowed additions only if missing: `react-router-dom`, a small markdown renderer (e.g. `react-markdown`).

## Files to add (adapt paths to the project)
```
src/
  sections/CaseStudies/
    CaseStudies.tsx       section wrapper (id="case-studies"), maps folders.json
    StackFolder.tsx       one folder: tab, back strip, sheet, copy column, image card
    FolderTab.tsx         the tab SVG + label (focusable, scrolls to its folder)
    ImageCard.tsx         right-hand image with the hover motion
    CaseStudyPage.tsx     route for /case-studies/:slug
    ComingSoon.tsx        "coming soon" page for unpublished slugs
    useTilt.ts            pointer-follow tilt (disabled under reduced motion)
  data/folders.json       copied from case-study-brief/content/folders.json
public/assets/cards/      copied from case-study-brief/assets/cards/
content/case-studies/     empty, with .gitkeep, plus CASE_STUDY_TEMPLATE.md
```

## Data shape
`folders.json` is the single source of truth. Per folder: `order, slug, tab, headline, body, role, year, image{card,alt,objectPosition}, status ("coming-soon" | "published"), caseStudyFile, sourceDraft, externalLink{label,href}|null`. Section-level: `eyebrowPrefix` ("CASE STUDY N°"), `comingSoonLabel`, `publishedLabel`. Sort by `order`. The eyebrow is `eyebrowPrefix + order`.

## Layout and behaviour
1. **Section** `id="case-studies"`, background is the page's existing neutral. Max content width about 1240px, centred.
2. **Stack**: every folder is `position: sticky`. `top = index × 34px + 16px` (token `--tab-step: 34px`). Folder height `min(86vh, 780px)`. Bottom margin about `10vh` so there is scroll distance between folders. Later folders have higher stacking order (DOM order is enough). Result: as you scroll, a folder slides up over the previous one, earlier tabs stay stacked at the top, and the next folder's tab peeks in from the bottom before it arrives.
3. **Folder**: tab (top-left, about 230×46) + back strip behind the sheet + the sheet with rounded top corners (26px), soft vertical gradient and an upward shadow. Details in 02.
4. **Content row** inside the sheet: two columns (left copy, right image), vertically centred, max width about 1020px.
   - Left: eyebrow, `headline`, `body`, buttons.
   - Right: the `image.card` in `ImageCard`.
5. **Buttons** (pills, left column):
   - Primary: `status: "published"` → label `publishedLabel` ("Full case study →"), links to `/case-studies/:slug`. `status: "coming-soon"` → disabled, label `comingSoonLabel`.
   - Secondary: if `externalLink` exists, a ghost pill with `label ↗` that opens in a new tab with `rel="noopener noreferrer"`.
6. **Image card**: aspect 5:4, 14px radius, soft shadow. When the folder is published, the whole card links to the case study and shows an `OPEN ↗` tag on hover. When coming soon, the card is not a link and the tag reads `SOON`.
7. **Tabs** are real buttons. Clicking a tab smooth-scrolls to that folder's resting position. Hovering a stacked tab lifts it 4px (stepped).
8. **Route** `/case-studies/:slug`: published and file exists → render the markdown in a simple page (title, tagline, meta strip, body, images framed like the cards, previous/next links). Otherwise `ComingSoon` with a link back to `#case-studies`. Unknown slug → simple 404.
9. **Hero link-up**: if the hero has project folders, a single click scrolls to the matching folder here. Map by label: TripMate AI Agent → `tripmate-ai`, PM Talks → `pm-talks`, Tickets Mgmt → `fixly`, HESED V2 → `hesed-v2`, My Portfolio → `portfolio-os`. Do not change how the hero folders look.

## Responsive
- ≥ 1024px: as the prototype.
- 640–1023px: same stack, `--tab-step` 30px, columns at 1:1.
- < 640px: `--tab-step` 24px, tab width 170px, one column (copy first, image below), folder height `auto` with min-height 82vh, sheet padding 28px 20px.
- No horizontal scroll at any width.

## Accessibility
- Headlines are `h2`. Eyebrow is decorative text.
- Visible focus ring on tabs, buttons and the card link.
- Image `alt` text comes from `image.alt` in the JSON.
- `prefers-reduced-motion: reduce` → no tilt, no stepped transitions, no reveal. Sticky stacking still works (it is layout, not animation).
- Text on the sheet meets 4.5:1 contrast. The muted body colour is for body text only, never for buttons.

## Images
- `assets/cards/*.jpg` are 1600×1280 (5:4). Use `object-fit: cover` with `image.objectPosition`. `loading="lazy"` except the first folder. Set `width` and `height` to avoid layout shift.
- The four mockups are the owner's. `portfolio-os-card.jpg` is a stand-in generated from the earlier composite. Leave a TODO to replace it. Nothing else needs to change when it is replaced (same filename).

## Acceptance checklist (report each as pass/fail)
- [ ] Hero is visually unchanged
- [ ] 5 folders render from `folders.json`, in order, with the right copy and image
- [ ] Folders stack on scroll: earlier tabs pile up at the top, next tab peeks from below
- [ ] Layout matches `reference/stack-01-first.png` and `stack-02-transition.png` at 1440 px
- [ ] Image card hover matches the spec (tilt, lift, offset frame, tag, stepped easing) and matches `stack-03-hover.png`
- [ ] Hover motion was compared with nibirimtiaz.me, or the report says it could not be
- [ ] Every primary button is disabled and says "Case study — coming soon"
- [ ] Setting one folder to `published` and adding a markdown file from the template enables the button and the route
- [ ] Tabs are keyboard-focusable and scroll to their folder
- [ ] Works at 1440, 768 and 390 px with no horizontal scroll
- [ ] Reduced-motion mode removes tilt and stepped transitions
- [ ] Hero folder clicks scroll to the matching folder (if hero folders exist)
- [ ] No console errors; build passes
- [ ] No case study copy was invented
