# Corrections prompt for opencode (round 1)

Paste everything between the lines into opencode.

---

Read AGENTS.md and docs/HERO-SPEC.md first. The hero is built, but it needs the corrections below. Make all of them, then run the dev server, check the page in the browser at 1440x900 and 1366x768, and send me a screenshot of each before you finish. Keep all copy in `content/hero.json`, not hard-coded.

## 1. Headline

- Remove "Hello". Line 1 is now exactly: `I'm Owoidoho.`
- Line 2 is exactly: `I turn ideas into products.` It must sit on **one line** (`white-space: nowrap`, no wrapping on desktop).
- **Remove the underline** under "products". Delete the underline styling and the `underlinedWord` usage completely.
- **Reduce the headline size.** It is too big and takes over the page. Make it about 25% smaller (target around `clamp(28px, 2.6vw, 38px)`), keep it bold and tight, and keep the subtitle in proportion (about 14px). The headline block should feel compact, not dominant.
- Remove the word "Portfolio" that appears above the headline (any label, eyebrow or tag). Nothing should sit above the headline.

## 2. One font everywhere

The folder names (TripMate AI Agent, PM Talks, and so on) use a different font from the subtitle text. Fix this so the whole hero is consistent:

- Use **one UI font, DM Sans,** for everything except the headline. The headline uses Space Grotesk.
- Folder labels, subtitle, menu bar, widget text, dock tooltips and the status bar must all use DM Sans.
- Set the font in one place (Tailwind `fontFamily` config plus the `body` style). Make sure `button`, `input`, `a` and any SVG `<text>` use `font-family: inherit`, because those fall back to the system font by default and are the usual cause of this problem.
- Load both fonts properly (Google Fonts or local files) with `font-display: swap`. No other font families anywhere.

## 3. Icons: replace them all with good-looking ones

The current icons look poor. Use real brand logos for the app widget and a consistent, polished style for the rest.

**App widget: exactly 10 logos** (it only shows 9 right now). Final list, in this order:

1. Notion
2. VS Code
3. opencode
4. Figma
5. Claude
6. GitHub (replaces ChatGPT)
7. LinkedIn
8. Gmail
9. Google Calendar
10. Google Analytics (new, fills the empty slot)

The real full-colour logos are already in `assets/app-icons/` as both `.svg` and `.png`: `notion`, `vs-code`, `opencode`, `figma`, `claude`, `github`, `linkedin`, `gmail`, `google-calendar`, `google-analytics`. **Use these files.** Do not redraw logos, do not use emoji, and do not use generic icon-font substitutes.

- Render them in a clean 5 x 2 grid, same visual size (about 36px, `object-fit: contain`), even gaps, and keep each logo's original aspect ratio.
- Prefer the `.svg` files for sharpness, and use the `.png` as a fallback.
- Update `appCluster` in `content/hero.json` to this list, each with its icon filename.

**Dock icons:** make them macOS-style rounded squares (squircle, about 40px) with a soft gradient and a white Tabler icon inside, so they look intentional and consistent. Icons: Home, Work (folder), Experience (briefcase), About (user), Book a call (calendar), Resume (file-text). Keep the hover magnify and tooltip.

**Folder icons:** replace the folder graphic with a cleaner macOS-style blue folder (SVG with a subtle top-to-bottom gradient, a tab, and a soft shadow). Same size for all five folders.

## 4. Glass effect (see GLASS-PROMPT.md, which applies glass to ALL widgets and replaces this section)

Give the app-logo widget a glassmorphism look:

- `background: rgba(255,255,255,0.45)`
- `backdrop-filter: blur(20px) saturate(180%)` (add the `-webkit-` prefix too)
- `border: 1px solid rgba(255,255,255,0.65)` plus a subtle inner highlight (`inset 0 1px 0 rgba(255,255,255,0.8)`)
- soft shadow `0 10px 30px rgba(0,0,0,0.08)`, radius about 20px

The hero background is almost white, so glass will not be visible on its own. Add a very faint colour wash behind the desktop (two or three large blurred blobs at 6 to 10% opacity, soft blue and soft peach, no more) so the glass reads, and so items passing over each other show the blur.

## 5. Layering: nothing hides behind the folders

The app-logo widget is currently rendering **behind** a folder. Fix it:

- Widgets must never be covered by folders at rest. Adjust the default positions so **no two objects overlap** in the resting layout.
- Stacking rule: whichever object is being dragged, or was dropped last, goes to the front. Implement this with a shared `zIndex` counter that increases on every pointer down. Do not hard-code z-index values per component.
- The headline text stays readable, and objects dropped over it are allowed.

## 6. Make the widgets smaller so the whole hero fits one screen

The clock and calendar are too large, and the hero should be fully visible **without scrolling**:

- Reduce the clock and calendar widgets by about 25 to 30% (roughly 100 to 110px wide). Scale the other widgets (weather, music, photo, app widget) down proportionally so the layout feels balanced.
- The hero container must be `height: 100dvh` with `overflow: hidden`. Menu bar at the top, dock at the bottom, everything else positioned inside the remaining space, with no page scroll at 1366x768, 1440x900 and 1920x1080.
- Use responsive units or a scale factor tied to viewport height, so objects do not run off the bottom on short screens.
- Keep the mobile layout from the spec (below 640px stacks instead of free drag).

## Check before you finish

- [ ] Headline reads `I'm Owoidoho.` then `I turn ideas into products.` on one line, no underline, nothing above it.
- [ ] Headline is visibly smaller and the page feels uncluttered.
- [ ] Folder labels, subtitle and widgets all share DM Sans (inspect in dev tools).
- [ ] 10 logos in the app widget, with GitHub and Google Analytics present and ChatGPT gone.
- [ ] Glass effect is visible on the app widget.
- [ ] No object overlaps another at rest. The last-touched object is always on top.
- [ ] No scrollbar at 1366x768, 1440x900 or 1920x1080.
- [ ] Screenshots attached for each size.

---
