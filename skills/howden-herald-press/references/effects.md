# Marks made by hand

## A clipping, start to finish

Add the two effects files beside the basic ones, with the same folder in front. The narrow sheet matters: without it a short story sits in a wide blank page.

```html
<link rel="stylesheet" href="howden-herald-press/css/howden-herald.css">
<link rel="stylesheet" href="howden-herald-press/css/howden-effects.css">
...
<body class="hh-desk hh-kraft">
<main class="hh-paper hh-aged" data-hh-ink="press" data-hh-cut="scissors" style="--hh-age:.5;max-width:440px">
<i class="hh-tape hh-tape-old" style="--x:20%;--y:0%;--turn:-7deg"></i>
<i class="hh-tape hh-tape-old" style="--x:82%;--y:0%;--turn:6deg"></i>
<article class="hh-article hh-single">
...<span data-hh-mark="circle">4-3</span>...
</article>
</main>
<script src="howden-herald-press/js/howden-herald.js"></script>
<script src="howden-herald-press/js/howden-marks.js"></script>
```

For an item under about 60 words use `max-width:340px`. The album or kraft page behind the sheet is the setting, not one of its effects.

Every mark, and every effect on the sheet:

### Marks on the text
Wrap the words in a span. The span changes nothing in the text; the mark is drawn in an SVG layer over it and recomputed on resize.

**Every effect is procedurally generated.** Each mark picks its own style (a circle may be an oval, an egg, a loose open loop or a double loop; an underline straight, sketched twice, wavy, sloped or hooked; a tick a check, swoosh, hooked tick or V), its own pressure (pen lines are variable-width outlines, thin where the pen lands and lifts), overshoot, wobble, size, angle and ink shade. The seed comes from the words and their position, so a page looks the same on every load. Set `data-hh-seed` on a span or sheet for a different hand, or call `HowdenMarks.reroll()` to draw everything again with a fresh seed.

```html
<span data-hh-mark="circle" data-hh-pen="ballpoint">“Mr. Fairley”</span>
```

| `data-hh-mark` | Looks like | Options |
| --- | --- | --- |
| `highlight` | Felt-tip highlighter | pen `marker` (yellow, default), `marker-pink`, `marker-green`, `marker-orange` |
| `underline`, `double-underline` | Pen line under words | |
| `circle` | Loop round a name or figure | |
| `box` | Rough rectangle | |
| `strike` | Line through words | |
| `cross` | X over a passage | |
| `bracket`, `sideline` | Bracket or strokes in the margin | `data-hh-side="left"` or `"right"` |
| `tick`, `star`, `asterisk` | Margin mark beside the first line | `data-hh-side` |
| `arrow` | Arrow from the margin to the words | `data-hh-from="left"`, `"right"` or `"top"` |

Several marks can share a span: `data-hh-mark="underline star"`. Pens (`data-hh-pen`): `ballpoint` (blue, the default for every mark and note), `ink` (black), `red`, `pencil`, `grease` (thick, waxy red editor's crayon) and the markers. Add `data-hh-animate` to `.hh-paper` to draw the marks in on first load (skipped when the reader prefers reduced motion). `data-hh-seed` on the sheet or span changes the hand-drawn variation.

**Margin notes**: `data-hh-note="text"` on a span writes handwriting next to it in pen (`data-hh-note-at`: `auto`, `left`, `right`, `above`, `below`; `data-hh-note-pen`). Each letter sits slightly off the line, the size and slant vary, and some notes get a leader line to the words or an underline. It is real, selectable text in the reader's script font (Segoe Print, Ink Free, Bradley Hand…), outside the article. The package bundles no handwriting font.

### The sheet
| Effect | How |
| --- | --- |
| Yellowed newsprint and foxing | `class="hh-aged"` on `.hh-paper`; strength `style="--hh-age:.5"` (0–1) |
| Folds and creases | `hh-fold-half`, `hh-fold-quarter` or `hh-fold-thirds` on `.hh-paper` |
| Clipped with scissors | `data-hh-cut="scissors"` on `.hh-paper`: 2–5 straight snips per side, a jag where snips meet, sometimes a corner snipped off |
| Torn out | `data-hh-cut="torn"`: a multi-scale torn edge with bites, a whiter fibrous margin and loose paper fibres past the edge; tears stay inside the page margin, clear of the words |
| Coffee ring | `<i class="hh-stain" style="--x:70%;--y:20%;--size:150px"></i>` inside `.hh-paper`; `hh-stain-drip` adds a drip |
| Water damage | `<i class="hh-water" style="--x:..;--y:..;--size:320px"></i>` |
| Thumbprint, pin hole, glue | `<i class="hh-smudge">`, `<i class="hh-hole">`, `<i class="hh-glue">` with `--x`, `--y`, `--size`, `--turn` |
| Sticky tape | `<i class="hh-tape" style="--x:20%;--y:0%;--turn:-8deg"></i>` (`--len` optional; `hh-tape-old` for yellowed tape), or `data-hh-tape="top"`, `"corners"`, `"sides"` or `"random"` on `.hh-paper` to place strips automatically. Each strip gets its own length, width, angle, torn, cut or serrated ends, wrinkles, bubbles and dust |
| Staple, paper clip | `<i class="hh-staple">`, `<i class="hh-clip">` with `--x`, `--y`, `--turn` |
| Dog-eared corner | `data-hh-dogear="random"` (or `tr`, `tl`, `br`, `bl`) on `.hh-paper`: a folded flap of random size and angle, sometimes standing a little off the page, with its shadow; kept inside the margin |
| Scrapbook | `class="hh-album"` (black page) or `hh-kraft` (brown page) on `<body>`, and `data-hh-corners` on `.hh-paper` for photo corners |
| Date stamp | `<span class="hh-stamp" style="--right:14px;--y:12px">Words</span>` inside `.hh-paper`, outside the article; `hh-stamp-blue`, `hh-stamp-red`. Each impression varies: border (double, single, rounded, oval), angle, patchy ink, uneven pressure, sometimes a doubled impression |

### Rules for effects
- Effects never change, hide or replace words. Marks sit over live text, which stays selectable and searchable; check that a highlight or stain does not make a line unreadable.
- **Notes and stamps are added words.** Write only words you were given. Never invent a reader's comment, a date or a "received" stamp, and never present a mark as being on the original clipping. If a page shows how a real clipping was marked, say so in the page's own notes.
- Use a few effects with intent: one or two marks per story, one or two sheet effects per page. Do not stack every effect.
- On a page with many sheets, turn the paper texture off (`data-hh-stock="off"`). Browsers allow only about 16 such canvases.
- Printing keeps marks, notes, stains and yellowing, and drops tape, clips, corners and fold shading.
- Effects are drawn by the package's own code. The hand-drawn strokes follow the approach of Rough Notation (MIT) but share no code with it.
