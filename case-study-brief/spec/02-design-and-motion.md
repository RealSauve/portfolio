# 02 · Design and motion

## What is verified and what is not
Verified from the owner's reference video (14 s screen recording of the "Superpowers" section on elenagonci.com):
- Folders stack on scroll using the sticky pattern. Earlier tabs stay visible at the top, spaced about 34px apart at 1440 px wide. The next folder's tab peeks in at the bottom before it slides up.
- Each folder: tab at the top-left with a small tracked uppercase label, a darker back strip behind the sheet, and a sheet with large rounded top corners, a soft top-to-bottom gradient (near-white to light grey) and a soft shadow.
- Inside: left column with a tiny tracked eyebrow, a bold grotesque headline, a grey paragraph and blue pill buttons. Right column with a white card that has a yellow top strip. **The owner's images replace that white-and-yellow card.** (In the video the card sits on the right of the folder.)

Not verified:
- Exact easing and durations of the stack.
- The hover behaviour of nibirimtiaz.me. Its page text does not describe any, and its stylesheet and scripts could not be read. The hover spec below is therefore a **default** built to read as retro: stepped, hard-edged, slightly mechanical. **OpenCode: if you can open nibirimtiaz.me, observe how its elements respond to hover, match it, and say what you changed.**

## Tokens (defaults; use the project's existing tokens first)
| Token | Value | Use |
|---|---|---|
| bg | `#C9CACC` in the prototype | page behind the stack. Use the site's own background |
| sheet-top / sheet-bottom | `#F7F8FA` / `#E8EAEE` | folder sheet gradient |
| tab | `#E3E5E9` | tab and back strip |
| ink | `#141414` | headline, retro frame, tag border |
| muted | `#6B7078` | body text |
| accent | `#4C9AF2` | pills, focus ring |
| tab-step | `34px` | vertical offset between stacked tabs |
| ease-retro | `steps(5, end)` | all hover motion |

Fonts: **Bricolage Grotesque for all big type** (folder headlines, and any large display text in this section and on the case study pages). Weight 700, tight tracking (about -0.02em), `clamp(26px, 3.1vw, 40px)`, line-height 1.08. Load it from Google Fonts (`family=Bricolage+Grotesque:opsz,wght@12..96,500..800`) or `@fontsource-variable/bricolage-grotesque`, with `font-optical-sizing: auto`. Fallback: the project's existing display font, then system sans. Body, buttons and tab labels keep the project's existing body font. Eyebrow in the project's mono at 10px, tracking 0.16em, uppercase. Tab label 11px bold, tracking 0.14em, uppercase.

## Folder anatomy (back to front)
1. **Back strip**: starts about 210px from the left, runs to the right edge, 30px tall, same colour as the tab, rounded top-right corner (18px).
2. **Tab**: 230×46 SVG. Rounded top-left corner, flat top, then a smooth S-curve descending to the right to meet the strip. Path used in the prototype: `M0 46V20Q0 0 20 0H128Q146 0 158 12Q170 24 192 24H230V46Z`. Label sits 26px from the left, 14px from the top.
3. **Sheet**: starts 40px below the folder top. Radius 26px 26px 0 0. Gradient `#F7F8FA → #E8EAEE`. Shadow `0 -10px 36px rgba(0,0,0,.10)` plus a 1px white inner highlight on top.

See `reference/stack-prototype.html` for working code and `stack-01-first.png`, `stack-02-transition.png` for the target look.

## Stack behaviour
- `position: sticky; top: calc(var(--i) * var(--tab-step) + 16px)` on each folder. `--i` is the folder's index.
- Folder height `min(86vh, 780px)`, `margin-bottom: 10vh`.
- Nothing else is needed. Do not hijack scroll.

## Image card and hover motion (default, retro style)
Resting: 5:4 image, 14px radius, soft shadow `0 18px 40px rgba(0,0,0,.18)`.

On pointer hover, all with `steps(5, end)` over 300 ms:
| Part | Change |
|---|---|
| Card | lifts `translateY(-8px)`; shadow grows to `0 30px 50px rgba(0,0,0,.22)` |
| Tilt | follows the pointer in 3D (perspective 1000px): up to ±10° on Y and ±8° on X. Computed from pointer position inside the card |
| Image | scales to 1.05 inside the card's overflow-hidden frame |
| Retro frame | a 2px ink outline the same size as the card appears and sits offset 10px right and 10px down behind it |
| Tag | a small white label with a 2px ink border appears at the bottom-right: `OPEN ↗` if published, `SOON` if not. Mono, 11px, bold |
On pointer leave: tilt returns to 0 and everything reverses in the same stepped easing.

Reduced motion: no tilt, no transitions. The retro frame and tag may still appear instantly on hover.

Optional polish (only if it looks right): hovering a stacked tab at the top lifts it 4px in the same stepped easing.

## Copy rules
- Copy lives in `folders.json`. Headline: one sentence. Body: one or two sentences. Do not lengthen them.
- Only state facts that appear in the owner's drafts. Do not add numbers, claims or dates.
- UK spelling, as in the owner's drafts.
