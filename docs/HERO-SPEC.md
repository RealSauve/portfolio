# Hero Spec: "Desktop OS" Portfolio Hero

Source: `reference/hero-reference.mp4` (19s screen recording) and the stills in `reference/frames/`.
The reference is someone else's site. We replicate the **concept and interaction model**, not their name, copy, photo, icons or music. Everything personal is swapped for Owoidoho's content.

## 1. Concept

The hero is a **fake macOS desktop** on a near-white wallpaper. A centered headline sits in the middle. Around it are "desktop objects" the visitor can pick up and move: widgets, a photo, a music player, an app-icon cluster and project folders. A menu bar runs across the top and a dock sits at the bottom.

The point is personality plus navigation. Folders are the project case studies. The dock is site navigation.

## 2. Anatomy (what is on screen)

| # | Element | Position at rest | What it does |
|---|---------|------------------|--------------|
| 1 | **Menu bar** | Full-width strip at top, ~28px, white, 1px bottom hairline | Left: monogram (bold), full name, role in light grey. Right: live date and time (`Wed, Sep 16  1:41 PM`). |
| 2 | **Analog clock widget** | Top-left, rounded-square white card | Live ticking clock with a city label above the centre. Black hour and minute hands, thin red second hand, small tick marks. |
| 3 | **Calendar widget** | Top-left, next to the clock | Red weekday label, big day number, mini month grid, today circled in a black filled dot. Uses real current date. |
| 4 | **Music player widget** | Top-centre-left, wide card | Square album art (flat colour), track title, "Artist - Album", prev / play-pause / next, progress bar, elapsed time left and remaining time right (`0:08` ... `-0:21`). Real audio plays. About a 30s clip. |
| 5 | **Weather widget** | Left, under the clock | City name plus 7 day columns: weekday initials, sun or cloud icon, temperature. |
| 6 | **Photo tile** | Left, under the weather | Rounded-square portrait photo with soft shadow. |
| 7 | **Headline block** | Dead centre | Two lines, very bold grotesque, about 44-48px: `I'm [Name].` / `I [do thing] at [Company].` The key word ("products") has a thin grey underline, like the reference. Below it is a 2-line grey subtitle, about 15px. |
| 8 | **Project folders (x5)** | Right edge, vertical column with uneven spacing | Blue macOS folder icon with a label under it (two-line wrap allowed). Each is a link to a case study. |
| 9 | **App icon cluster** | Bottom-right, white rounded card | 2 rows x 5 grid of tool logos (Notion, ChatGPT, LinkedIn, Gmail, X and so on). Looks like a macOS "stack". |
| 10 | **Dock** | Bottom-centre, small white pill | 6 coloured rounded-square icons (first one is a white "Home" tile). Hover shows a tooltip above the icon and the icon scales up. |
| 11 | **Link status bar** | Bottom-left corner of the window | Small dark pill that shows the destination URL, like a browser status bar. Appears on hover over a folder or dock icon. |

## 3. Interactions observed (in order of importance)

1. **Everything is draggable.** Across the clip, widgets, folders, photo, music player and app cluster all end up in different places. The recorded cursor is not visible, so the exact mechanic is inferred: free drag and drop, with the item staying where it was dropped. See open question Q3.
2. **Folder selected state.** On press or hover, the folder label turns into a **solid blue pill with white text**, exactly like Finder's selected-item state (`Customer Success` in `reference/frames/02-folder-selected.png`).
3. **Folder click opens the case study.** The URL pattern is `/work/<slug>`. The status bar at bottom-left shows the full URL while the pointer is on the folder.
4. **Dock hover.** The icon lifts and scales and a small dark tooltip label appears above it (`Achievements`, `Home` seen in the clip). The status bar shows the link target.
5. **Music is real.** Pressing play starts audio. The icon flips to pause, the progress bar fills, the remaining time counts down. Cover art is a flat colour tile.
6. **Live widgets.** Clock hands move, the menu-bar time updates, the calendar highlights today.
7. **Soft physics feel.** Items have a soft layered shadow. They look like they lift slightly while being dragged (higher shadow, slight scale). Dropping settles them.
8. **Z-order.** The last item touched comes to the front.
9. **Headline never gets hidden by default.** At rest nothing overlaps the text. Items can be dropped over it when dragged.

## 4. Visual language

- **Canvas:** off-white `#FAFAFA` to `#FCFCFC`. The recording shows the whole desktop as a window floating on a mid-grey backdrop with a big soft shadow. See open question Q1.
- **Cards:** white, radius about 14-18px, very soft diffuse shadow (about `0 8px 30px rgba(0,0,0,.06)` plus a 1px hairline).
- **Type:** the headline is a heavy, tight grotesque. UI text is a clean neutral sans at 10-13px. Grey scale for secondary text. Red accent only on the calendar weekday and the clock second hand.
- **Folders:** macOS light-blue folder (`~#6EC6FF`), label 12px, centred, white label backdrop is faint.
- **Selected state:** `#0A5FD8`-ish blue pill, white text.
- **Motion:** 150-250ms eases on hover, spring on drop. No heavy animation. It should feel like a calm, real OS.
- **Fonts:** Owoidoho's usual set is Sora, DM Sans, Space Grotesk, JetBrains Mono. Proposal: Space Grotesk or Sora for the headline, DM Sans for UI. Confirm in Q5.

## 5. Responsive behaviour (not shown in the clip, so this is a proposal)

- **Desktop (>=1024px):** full draggable desktop as above.
- **Tablet:** same, with touch drag via Pointer Events.
- **Mobile (<640px):** drop free dragging. Stack: menu bar, headline, then folders as a 2-column grid, then dock fixed at bottom. Widgets collapse to a horizontally scrollable row.

## 6. Suggested build (for opencode)

- **Stack:** Vite + React + TypeScript + Tailwind, or plain Next.js. Routing is needed for `/work/<slug>` case-study pages. See open question Q6.
- **Drag:** Framer Motion `drag` with `dragMomentum={false}` and `dragConstrained` to the hero bounds, or `@dnd-kit`. Persist positions in `sessionStorage` if desired.
- **Audio:** a single `<audio>` element wrapped in a `useAudioPlayer` hook (play state, currentTime, duration).
- **Clock and calendar:** one `useNow()` hook ticking every second.
- **Weather:** start with static data. Optionally wire Open-Meteo later (free, no key).
- **Dock:** CSS `transform: scale()` driven by pointer proximity for the magnify effect.
- **Folders:** data-driven from `content/projects.json`.
- **Accessibility:** every draggable must also be keyboard focusable. Folders are real `<a>` elements. Respect `prefers-reduced-motion`.

## 7. Acceptance checklist

- [ ] Resting layout matches `01-initial-layout.png` in structure (not content).
- [ ] Every object can be dragged and stays where dropped.
- [ ] Folder label turns blue on press/hover. Click goes to its case study. The URL shows in the status bar.
- [ ] Music plays and pauses. Progress and remaining time are correct.
- [ ] Clock, calendar and menu-bar time are live.
- [ ] Dock tooltips and magnify work.
- [ ] Mobile layout is usable without dragging.
- [ ] No copied branding, photo, icons or audio from the reference.

## 8. Open questions (answers get written back here)

- **Q1.** Is the grey backdrop with a floating window part of the site, or just how the reference was recorded? **Answer: no framing. Full-bleed hero, menu bar at the very top of the browser.**
- **Q2.** What happens on folder click: single click or double click (like a real desktop)? **Answer: single click opens the case study.**
- **Q3.** Should items be freely draggable, or only shuffle to new spots on a trigger? **Answer: free drag, items stay where dropped.**
- **Q4.** Which widgets to keep: clock, calendar, music, weather, photo, app cluster. **Answer: keep all six. Dock item "Achievements" becomes "Experience". App cluster swaps the reference's cmux icon for VS Code and its Terminal icon for Figma.**
- **Q5.** Font for the headline. **Answer: not specified, default to Space Grotesk (headline) + DM Sans (UI). Easy to change.**
- **Q6.** Framework: Vite + React or Next.js. **Answer: Vite + React + Tailwind.**

## 9. Owoidoho-specific decisions (Dec 10)

- **Headline:** `Hello, I'm Owoidoho.` / `I turn ideas into products.` ("products" underlined). Subtitle: `Product Manager with a designer's eye and a builder's mindset.`
- **Folders (5):** TripMate AI Agent, PM Talks, Tickets Mgmt, HESED V2, My Portfolio. Slugs are in `content/projects.json`.
- **Photo:** `assets/photo/me.jpg` (square crop; original kept as `me-original.jpg`).
- **Music:** calm electronic. `assets/music/track.mp3` is a **generated placeholder** (32s ambient loop). Owoidoho will replace it. Keep the player reading from `content/hero.json` so swapping is a file drop.
- **Visitor-based clock and weather:** the clock label and the weather city follow the **reader's location**, not Owoidoho's.
  - Label shows the visitor's **country** (USA visitor sees "USA", Nigeria visitor sees "NIGERIA").
  - Clock uses the visitor's time zone. Weather uses Open-Meteo (no key) with the visitor's coordinates.
  - Lookup order: (1) IP geolocation (`ipwho.is`, free, HTTPS, returns country, lat/long, time zone), (2) if blocked or slow (>2s), fall back to `Intl.DateTimeFormat().resolvedOptions().timeZone` for the clock and a country from a small time-zone-to-country map, with a default coordinate for that country's main city, (3) final fallback Nigeria / Lagos.
  - Do **not** ask for the browser's precise GPS permission; country-level is enough and avoids a permission popup.
  - Cache the result in `sessionStorage` so it only looks up once per visit. Show the weather skeleton until data arrives. Temperatures follow the visitor's region (Fahrenheit for USA, Celsius elsewhere).
- **Dock:** Home, Work, Experience, About, Book a call, Resume (tooltip text on hover; "Experience" replaces the reference's "Achievements").
- **App cluster (9):** Notion, VS Code, opencode (the green spiral icon position in the reference), Figma, Claude, ChatGPT, LinkedIn, Gmail, Google Calendar. X is removed. With 9 icons, use a 2-row grid (5 + 4) or drop to a 3x3 grid, whichever looks balanced.

## 10. Round 1 corrections (Dec 11), these override earlier sections

- Headline is `I'm Owoidoho.` / `I turn ideas into products.` Line 2 on a single line. **No underline.** Nothing above the headline. Smaller type (about 25% down).
- One UI font (DM Sans) everywhere except the headline (Space Grotesk).
- App cluster is **10** logos: Notion, VS Code, opencode, Figma, Claude, GitHub, LinkedIn, Gmail, Google Calendar, Google Analytics. ChatGPT and X are out. Real logo files are in `assets/app-icons/`. The cluster has a glass effect.
- Widgets are about 25 to 30% smaller. The hero fits one screen with no scroll.
- No overlaps at rest. Last-touched object is on top. Full instructions are in `CORRECTIONS-PROMPT.md`.
- **Glass (Dec 11):** all widgets, the dock, menu bar and status pill use one shared Apple Liquid Glass style. Spec in `GLASS-PROMPT.md`. Photo tile and folder icons are not glass.
