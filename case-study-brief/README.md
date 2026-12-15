# Case Study Brief

A drop-in guide folder that tells OpenCode exactly what to build for the **Case Studies** section of Owoidoho Ukoh's portfolio: five paper folders that stack as you scroll, each with a short intro, an image and a ready slot for a full case study.

## How to use (3 steps)

1. Copy this whole `case-study-brief/` folder into the **root** of your existing portfolio project (next to `package.json`).
2. Open OpenCode in that project and paste the prompt from `OPENCODE_PROMPT.md`.
3. When it finishes, check its pass/fail report, then run the site.

## What is inside

| Path | What it is |
|---|---|
| `OPENCODE_PROMPT.md` | The prompt to paste into OpenCode (long and short versions) |
| `spec/01-build-spec.md` | What to build: structure, data, routing, case-study slot, acceptance checklist |
| `spec/02-design-and-motion.md` | Folder anatomy, stack behaviour, hover motion, tokens |
| `content/folders.json` | The 5 folders: tab, headline, short body, image path, status |
| `content/CASE_STUDY_TEMPLATE.md` | Empty template for each case study you add later |
| `content/source-drafts/` | Your existing drafts (HESED, TripMate, Fixly, PM Talks). Reference only; OpenCode must not render them |
| `assets/cards/` | The five images used in the folders (1600×1280) |
| `assets/source/` | Your untouched originals |
| `reference/` | Working prototype of the stacking folders and hover, screenshots of it, and three frames from your reference video |

## The images

| Folder | Tab | Image |
|---|---|---|
| `hesed-v2` | HESED V2 | Your school dashboard mockup |
| `tripmate-ai` | TRIPMATE AI | Your n8n workflow mockup |
| `fixly` | TICKETS MGMT | Your ticket dashboard mockup |
| `pm-talks` | PM TALKS | Your podcast landing page mockup |
| `portfolio-os` | MY PORTFOLIO | **Stand-in, see below** |

You sent four mockups for five folders. For **My Portfolio** I generated a stand-in in the same style from your earlier composite. To replace it, put a new 5:4 mockup at `assets/cards/portfolio-os-card.jpg` (1600×1280 or larger). Nothing else changes.

The text inside some of your mockups (the n8n node labels and parts of the school dashboard) is slightly garbled. It reads fine at card size. Regenerate those before publishing if you want them crisp.

## Adding a case study later

1. Copy `content/CASE_STUDY_TEMPLATE.md` to `content/case-studies/<slug>.md` and fill it in.
2. In `content/folders.json`, change that folder's `"status"` from `"coming-soon"` to `"published"`.
3. Done. The disabled "Case study — coming soon" button becomes "Full case study →" and the image card becomes a link.

## Adding a sixth folder later

Add one object to `folders.json` (copy an existing one) and add its image to `assets/cards/`. The stack, tab and route are generated.
