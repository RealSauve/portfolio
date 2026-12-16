# AGENTS.md

You are building the hero section of Owoidoho Ukoh's portfolio: a fake macOS desktop that visitors can interact with.

## Read first, in this order

1. `docs/HERO-SPEC.md` for what to build and how it must behave.
2. `../Reference/` (kept outside this repo) for the visual target.
3. `docs/ASSET-CHECKLIST.md` to see which assets exist and which are still TODO.
4. `content/hero.json` and `content/projects.json` for all copy and project data.

## Rules

- Replicate the **interaction model and structure** of the reference. Never reuse its name, photo, copy, logos or audio.
- All text and project data come from `content/*.json`. Do not hard-code copy in components.
- If an asset is missing, render a tasteful placeholder and list it in a `TODO.md`. Do not invent files.
- Every draggable object must be keyboard accessible. Folders are real links. Respect `prefers-reduced-motion`.
- Mobile (<640px) drops free drag and uses a stacked layout (see spec section 5).
- Design taste: clean, minimal, premium. Fonts: Space Grotesk or Sora for the headline, DM Sans for UI, loaded from Google Fonts in `index.html`.
- Build in small steps and run the dev server after each one. Order: layout, menu bar, headline, folders, drag, music, clock and calendar, weather, dock, status bar, responsive polish.

- Clock label and weather follow the **visitor's** location, not the owner's. Follow `docs/HERO-SPEC.md` section 9 exactly (IP lookup, then time-zone fallback, then Nigeria). Never ask for GPS permission.
- `public/assets/music/track.mp3` is a generated placeholder. Read the track from `content/hero.json` so it can be swapped by replacing the file.

- Round 1 corrections live in `docs/CORRECTIONS-PROMPT.md`. Where they conflict with earlier docs, the corrections win.

- Glass styling lives in `docs/GLASS-PROMPT.md`. Use one shared `.glass` class.

## Stack (default unless the owner says otherwise)

Vite + React + TypeScript + Tailwind + Framer Motion + react-router (`/work/:slug` for case studies).
