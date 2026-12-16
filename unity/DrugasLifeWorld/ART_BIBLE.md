# Unity PRD-proof slice — art bible

Three-line style: side-view dollhouse, flat code-drawn shapes, bold ink outlines on jewel-tone rooms; pre-adolescent read (12+ "mocinha"), no toddler stationery, no photoreal detail. Draw everything procedurally (URP 2D unlit sprites from `ProceduralRaster`), never PNG atlases. Play surface stays icon-first; words only behind the parental lock.

## Palette (from `shared/style-tokens.json`, `artStyleVersion 1.1.0-mocinha`)

| Role | Hex |
| --- | --- |
| Figure ink / stroke 2px | `#2a1f2e` |
| Prop ink / stroke 1.5px | `#2a1f2e` |
| Architecture ink / stroke 2px | `#1a1420` |
| Wall / trim / floor base | `#3d2a55` / `#1f1630` / `#5c3d2e` |
| Accent / plum / dusk | `#6b3fa0` / `#65356b` / `#4a3560` |
| Cream / highlight / map cream | `#f6efe6` / `#fff5e7` / `#f3e8d4` |
| Skin fallback | `#f2ad8b` |
| Wood / wood light | `#6b4428` / `#8f5e3c` |
| Window sky / glow | `#6b9aaa` / `#f0c878` |
| Mint / rose / emerald | `#7cb89a` / `#c97b8f` / `#2d5a4a` |

Room walls come from the `rooms` table (living, kitchen, garden, bedroom_main, bedroom_kids, bathroom, market); building facades from the `buildings` table (market, salon, post, school, care + default lavender `#c9a0dc` used by new stubs).

## Baseline (U0)

- Look score: **2 / 5** — correct palette direction and readable map, but home rooms read as sparse pink boxes; item art tiny and thin; map chrome plain.
- Feel score: **2 / 5** — drag has no accept/reject feedback, elevator cuts instantly, no SFX hook, no juice on discovery/gift.
- Baseline screenshot: `unity/DrugasLifeWorld/Screenshots/u0-baseline.png`.

## U1 feel pass

- Accept hop (180 ms scale pulse), drag ghost 1.12×, silent reject with ghost resync, elevator fade + procedural SFX (accept/elevator/discovery/gift cues), drawn elevator doors on both bands.
- Screenshots: `Screenshots/u1-home-band0.png`, `Screenshots/u1-home-band1.png` (mid-fade).
- Feel score: **4 / 5**.

## U2 look pass

- Densified home: living (2 windows, bookshelf, TV, rug, plants, cushions), kitchen (as before), garden (bench + birdhouse + 3 plants), bedroom_main (dresser, pillow, rug), bedroom_kids (shelf, wall sun, rug), bathroom (towel shelf, bath mat).
- Screenshot: `Screenshots/u2-home.png`.
- Look score: **3 / 5** — above baseline; next density pass can push toward "busy dollhouse" but the milestone bar (above U0 baseline) is met.

## Targets (U2+)

- Look ≥ 4/5: "busy dollhouse" density (surfaces, windows, rugs, key props per room), crisp ≥44px-equivalent touch targets, readable drawer portraits.
- Feel ≥ 4/5: accept hop + scale ghost while dragging, silent no-op on reject, short elevator band transition, SFX on accept/discovery/gift.
