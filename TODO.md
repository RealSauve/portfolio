# TODO

## Missing assets / placeholders to replace

- [ ] **Ask me anything (About section)**: built (`src/sections/AskMe/`, `api/ask.ts`, copy in `content/about.json`). To make it answer: add `ANTHROPIC_API_KEY` in Vercel → Project Settings → Environment Variables, and set a monthly spending limit in the Anthropic Console. Optional: write `content/about.md` (background, how you work, what you're looking for) so it can answer more. Model is `claude-haiku-5-5`; set `ASK_MODEL` to change it.
- [x] **Music**: 3 free Pixabay Music tracks (Pixabay Content License, no credit required) with covers, listed in `content/hero.json` (`music.tracks`). Audio in `public/assets/music/`, covers in `public/assets/music/covers/`. `track.mp3` is only played if a track's file is missing.
- [ ] **Dock icons**: no custom dock assets. The dock uses inline SVG glyphs and CSS squircle tiles.
- [ ] **Reference stills for the 1900 redesign**: `ref-1900-full.png`, `ref-1900-top-widgets.png`, `ref-folders-closeup.png`, `ref-dock-hover-states.png` and `ref-app-widget-hover.png` are not present. Only `reference/frames/*.png` (1500x760) exist, so the final pixel overlay against the requested 1900 references could not be run.
- [ ] **Uniform app tiles source**: `assets/app-icons/tiles/` was missing, so it was created from the existing square PNGs in `assets/app-icons/`. Replace with purpose-made 1:1 tiles if available.
- [ ] **Custom fonts (optional)**: no files in `assets/fonts/`. The build uses Google Fonts: Inter Tight 800 for the headline, DM Sans for UI.
- [ ] **Calendar row-end spec**: the brief asks for a 17.5px row pitch starting 18px under the header (top 102) and also for six rows ending near y179 with ~46px empty. Those numbers are mutually inconsistent; the build uses the explicit 102/17.5px values (six rows end at ~207, leaving ~18px). Confirm which is intended.

## Resolved in this pass

- [x] Fixed 1900x960 design stage, scaled with `clamp(0.55, min(innerWidth/1900, (innerHeight-42)/960), 1.2)` and centred under the 42px sticky menu bar.
- [x] Menu bar with exact x positions, DM Sans 16px, rgba white 92%, 20px blur, 1px bottom border, no shadow, live date/time with the required double space.
- [x] Headline `I'm Owoidoho.` / `I turn ideas into products.` at Inter Tight 800, 70px/76px, -0.03em, centred; subtitle DM Sans 26px/1.6.
- [x] Clock, calendar, music, weather, photo, five folders, app cluster and dock at the specified resting coordinates; overlap script passes.
- [x] Widget colours and palette locked (calendar red, clock second hand, music cover, weather sun/cloud); weather is solid `#FCFCFC`, not glass.
- [x] Shared `.glass` on clock/calendar/music and `.glass-clear` on app cluster/dock; no glass on weather/photo.
- [x] Five independently draggable folders using per-slug positions; >4px drag suppresses the click; plain click/Enter opens `/work/:slug`.
- [x] App cluster: 10 uniform 58px tiles, 5x2, 72px pitch, 23px visual inset, new-tab links, above folders at rest.
- [x] Dock: 489x86 resting bar, 62px icons, 15px gaps, divider, live calendar tile, 1.45x proximity magnify, tooltips 18px above the magnified icon.
- [x] Music play/pause, progress fill and elapsed/remaining times wired to `content/hero.json`.
- [x] Live weather from Open-Meteo with the exact WMO code mapping, °F for US / °C elsewhere, and sessionStorage cache.
- [x] Single shared visitor lookup (ipwho.is -> browser timezone -> Nigeria); no duplicate requests.
- [x] Keyboard movement for draggable widgets and folders; folders remain real links.
- [x] No page scroll or scrollbars at 1900x1035, 1440x900 and 1366x768.
- [x] `/font-test` route with Schibsted Grotesk, Hanken Grotesk, Inter Tight, Archivo and Bricolage Grotesque at 800, with measured capital-I stems.

## Product/content follow-ups

- [ ] **Case study pages**: `/work/:slug` routes exist but the page copy is still placeholder.
- [ ] **Dock destinations**: confirm final URLs for Work, Experience, About, Book a meeting and Contact.
- [ ] **Weather fallback polish**: show a graceful static forecast if Open-Meteo is unreachable (currently dashes + grey dots).

- [x] `public/assets/cards/portfolio-os-card.jpg` added (My Portfolio folder).
- [ ] **About me headline (optional)**: the reference has a short bold line between the "About me" label and the paragraphs. Add one in `content/about.json` → `aboutMe.headline` and it appears automatically. Photos live in `public/assets/about/`; change the crop with each photo's `position`.
- [x] **Footer contact links**: email and LinkedIn added in `content/footer.json`.
