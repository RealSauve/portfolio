# Glass pass for opencode (supersedes section 4 of CORRECTIONS-PROMPT.md)

Paste everything between the lines into opencode.

---

Give every widget on the hero an Apple "Liquid Glass" look: translucent, softly blurred, with a bright edge and a gentle highlight. It should feel like macOS Tahoe, not like a generic frosted-white card. Do the rest of CORRECTIONS-PROMPT.md as well. Where this file and section 4 of that one differ, this file wins.

## Which objects get glass

- **Glass:** clock, calendar, weather, music player, the 10-logo app widget, the dock, the menu bar, and the status-bar pill.
- **Not glass:** the photo tile (keep it a photo, but add a 1px white edge and the same shadow), and the folder icons. Folder **labels** stay plain text, and the selected-state blue pill stays solid blue.

## One shared glass style

Build it once as a `.glass` class or Tailwind component, and reuse it everywhere. Do not copy values into each widget.

```css
.glass {
  position: relative;
  border-radius: 22px;
  background: linear-gradient(135deg, rgba(255,255,255,.58), rgba(255,255,255,.28));
  -webkit-backdrop-filter: blur(22px) saturate(180%);
  backdrop-filter: blur(22px) saturate(180%);
  border: 1px solid rgba(255,255,255,.55);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.95),      /* bright top edge */
    inset 0 -1px 0 rgba(255,255,255,.25),     /* faint bottom edge */
    0 1px 2px rgba(0,0,0,.05),                /* contact shadow */
    0 14px 36px rgba(20,30,60,.12);           /* soft lift */
}
/* specular highlight that follows the pointer */
.glass::before {
  content: "";
  position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  background: radial-gradient(160px circle at var(--mx, 25%) var(--my, 0%),
              rgba(255,255,255,.55), rgba(255,255,255,0) 60%);
  opacity: .7;
  transition: opacity .2s ease;
}
.glass:hover::before { opacity: 1; }
```

- Update `--mx` and `--my` on `pointermove` over each glass object so the highlight tracks the cursor (percentages of the element). Skip this when `prefers-reduced-motion` is set.
- Dock: same style, fully rounded pill (radius 999px).
- Menu bar: same recipe but flatter. Use `blur(20px)`, `rgba(255,255,255,.5)` and only a bottom hairline, no big shadow.
- While an object is being dragged, lift it: scale 1.02 and a larger shadow (`0 22px 50px rgba(20,30,60,.18)`).

## The glass needs something behind it

The page is almost white, and glass on white looks like a plain white card. Fix that in the background, not by making the glass more opaque:

- Add 3 large, blurred colour blobs behind the desktop (soft blue `#8EB8FF`, soft lilac `#C9B6FF`, soft peach `#FFC9A8`), each 420 to 560px, `filter: blur(80px)`, opacity 0.35 to 0.5, placed so some of them sit behind the widgets. Keep the page still reading as light and clean.
- Optionally let the blobs drift very slowly (60s+ loop). Disable that for `prefers-reduced-motion`.
- Check that the app-logo widget and the music player have a visible colour shift behind them. When an object is dragged over another one, the blur should be visible.

## Readability rules (Apple had to fix this too)

- Text on glass is near-black (`#111`) or dark grey, never light grey. Secondary text must still pass **4.5:1** contrast against the blurred background. Check it over the colour blobs, not just on white.
- Keep the logos at full colour with no opacity change.
- Fallbacks: `@supports not (backdrop-filter: blur(1px))` uses `background: rgba(255,255,255,.92)`. `@media (prefers-reduced-transparency: reduce)` does the same.

## Performance

- Keep blur at 22px or less, and do not nest glass inside glass.
- Add `will-change: transform` only while an object is being dragged.
- Test dragging with all 8 glass objects. It should hold 60fps in Chrome and not stutter in Safari. If it stutters, lower the blur to 16px.

## Before you finish

- [ ] Every widget in the "Glass" list uses the one shared `.glass` style.
- [ ] Highlight follows the cursor, and the dragged object lifts.
- [ ] Colour is visible through the app-logo widget and the music player.
- [ ] Text contrast passes on top of the blobs.
- [ ] Fallback works with `backdrop-filter` disabled in dev tools.
- [ ] Screenshots at 1440x900 and 1366x768.

---
