# Unity art bible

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

## Feel / look targets

- Accept hop (180 ms scale pulse), drag ghost 1.12×, silent reject with ghost resync, elevator fade + procedural SFX (accept/elevator/discovery/gift cues), drawn elevator doors on both bands.
- Densified home rooms: living, kitchen, garden, bedroom_main, bedroom_kids, bathroom with windows, rugs, and key props.
- Look ≥ 4/5: "busy dollhouse" density, crisp ≥44px-equivalent touch targets, readable drawer portraits.
- Feel ≥ 4/5: accept hop + scale ghost while dragging, silent no-op on reject, short elevator band transition, SFX on accept/discovery/gift.
