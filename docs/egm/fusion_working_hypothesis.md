# Working hypothesis — three-PRD fusion (pre-Goldfish)

* **Author:** Guilheeeeeeerme
* **Date:** 2026-12-15
* **Status:** Goldfish complete. Synthesized into docs/egm/concepts_brief.md (and concepts_brief.md).
* **Authority:** Author directed: respect PRD A + B + C; infer the combination; existing shipped product may be discarded if required.

Companion intake: `docs/egm/prd_intake_comparison.md`.

---

## What “respect all three” cannot mean

It cannot mean shipping **every** rule, camera, UI, and fail state from A, B, and C at once. Those documents contradict on:

- side-view dollhouse drag vs top-down tool/hotbar farm RPG
- zero fail / textless play vs energy, gold loss on pass-out, priced menus
- restore semantics (trophies vs keep-decor vs year/season save cards)

Inference rule used here: **keep every major fantasy and content family named in the three PRDs; pick one interaction spine so the result is one game.** Where two PRDs specify the same fantasy differently, merge by inclusion of the richer *play verb* and the broader *cast/map*, then stage delivery. Where C’s meters would erase A/B’s zero-fail rule (shared by both dollhouse PRDs and by S’s design intent), keep the **C systems as toys and long-arc unlocks** that use the same drag grammar — not a second economy that punishes sleep.

If Goldfish or the author rejects that transform, the alternative is farm-spine (C) with A/B as decorate/dress skins — that **does** nuke the dollhouse contract and most of the current repo’s value. That alternative is listed under Alternatives; it is not the default inference because A and B agree with each other on zero-fail tactile play, while only C introduces fail meters.

---

## Anchored product identity (2–3 sentences for the gate)

The game is a **persistent side-view 2.5D dollhouse world** with **three districts on one continuous map** — City (A+B urban), Coast (B tropical), Countryside (C farm / town / mine as dollhouse stages) — where every free-looking object can be dragged, pocketed, worn, cooked, or discovered, with **no score and no permanent fail**. Long-arc play from C (seasons, crops, community restoration, mine descent, tool tiers, hearts/marriage fantasy) appears as **visual state machines, pedestal deliveries, and unlockable rooms/props**, never as gold-loss pass-out or mandatory energy gating. Soft collectibles (post gifts, secret mural / discovery board, community pedestals) give week-scale reasons to return without replacing pretend play as the session goal.

---

## Spine (inferred)

| Decision | Choice | Drawn from |
| --- | --- | --- |
| Camera / space | Side-view 2.5D rooms + horizontal scroll; farm plots and mine floors are rooms/lanes in the same grammar | A, B, S; C content remapped |
| Primary verbs | Drag, open container, equip, eat, tap-to-toggle, radial expression/action | A, B |
| Fail / economy | No game over, no gold drain on sleep; optional *play money* and shipping box as toys that feed pedestals/mural | A+B win; C nouns kept |
| Time | Day/night + optional season stamp that changes coast/farm props, festivals, and crop stages | B windows; C seasons |
| Text | Icon-first play; written UI only behind parental lock | B; A zero mandatory text |
| Multitouch | Target up to 5 simultaneous drags | B |
| Nuke S | Allowed: new map, new buildings, schema break OK if fixtures/tests rebuilt | Author |

---

## Map — combination of the three footprints

### District 1 — City (merge A + B urban)

1. **Home (decorable)** — A’s 6-room two-floor mansion + elevator **or** B’s 4-room apartment + elevator: take **A’s room count and garden**, keep elevator from both.
2. **Market & café** — shelves, bakery, checkout, food court / café (A+B).
3. **Salon & boutique** — chairs, dyes, spa/makeup (A), VIP dressing + costumes (B).
4. **School & science** — drawable board, lockers, potion/foam lab (A+B).
5. **Care hub** — **human clinic + pet wing** (A) and **vet / pet shop / spa / adoption** (B) as **connected wings of one building** (not two separate hospitals).
6. **Post & discovery gallery** — package machine + packing toys (B) + **secret trophy mural** (A).

### District 2 — Coast (from B)

7. **Beach house (decorable empty shell + deck)** — B.
8. **Water park & pier** — slides, waves, ice cream, stage — B.

### District 3 — Countryside (from C, dollhouse verbs)

9. **Player farm** — hoe/water/plant as **drag tools and plot props**; seasonal crop tables from C become growth stages; scarecrows, sprinklers, animals, artisan machines as placeable/interactive props (C §§5–6), no forced daily energy budget.
10. **Village / community center** — shops + **six restoration rooms / pedestals** (C §7); delivering dragged items fills bundles; rewards unlock map links (mine cart, greenhouse, bridge, bus-to-desert toy, etc.) as **new rooms or props**.
11. **Mine / cave lane** — multi-floor horizontal dungeon (C §8): breakable rocks, ladders, toy combat (knockback / poof, no permadeath); skull/volcano as later unlock wings.
12. **Festival / fair strip** (seasonal overlay on village or farm) — C festivals as scheduled dress-up / minigame stages.

Creator button + gift balloon live on the hub map (A+B). Countryside farm-type picker (C’s 8 farm layouts) becomes **map skin / starting clutter presets**, not a second game mode.

---

## Systems merge (by topic)

### Characters

- Custom slots: **10** (B, higher of A/B).
- Preset residents: **union toward ~20–28** — dollhouse NPCs (A/B) plus village cast hearts fantasy (C); schedule-based presence where useful, still drag-summon via drawer.
- Creator: B’s inclusion set (ages incl. elder, wheelchair, vitiligo, prosthetics) + A’s modular hair layers + C’s farm pet preference at create.
- Expressions: A’s **14** radial (10 faces + 4 actions) as superset of B’s 8.
- Body sockets: A’s **7** (incl. back) plus B’s sit/lie/water postures; mouth feed zone from both.

### Pets

- B’s resident pet shop roster + A’s five species care toys + C’s barn/coop animals as **farm props that produce items** (eggs, milk) via drag, not friendship XP grind as the only loop.

### Cooking / crafting

- Instant and staged: B’s **24 food recipes** + A’s burn/staged bites/potions/plant + C’s artisan machines (mayo, cheese, preserves) and craft menu for farm gear — all triggered by **put-in-appliance + cook**, not hotbar.

### Secrets & long arc

- **Discovery mural** (A’s 10) + **B’s 12** + C-style **hand fusions** and pedestal rewards reconciled into **one board** with silhouettes (dedupe overlaps; target ~16–20 entries, not 10+12+30 raw).
- Community center bundles (C) are the **structured long arc**; mural secrets are **lateral discovery**; neither blocks free play.

### Gifts / post

- B’s **21 sequential daily gifts** + A’s recurring rare machine; parental “advance day” (B); C’s TV luck/weather as **optional morning TV prop** in home (info as icons/animation, not mandatory text wall).

### Decor

- A’s 100+ and B’s 90+ catalogs → **one catalog**, home + beach + farm shed placement; restore **keeps player-placed decor** (B) and **keeps mural trophies + claimed gifts** (A+B merge); resets native clutter and unbundled world props.

### Farm RPG meters (C) — kept / transformed / cut

| C system | Treatment |
| --- | --- |
| Day clock 06:00–02:00 | Soft clock for season/crop/NPC schedules; sleep = save + settle shipping toy; **no gold penalty pass-out** (or pass-out only plays a sleepy cutscene) |
| Energy / health bars | Cut as hard gates; mine “tired” is optional visual after long play, not 50% next-day tax |
| Gold + shipping box | Toy currency / jar fill for bundles and shop dress-up; not fail state |
| Tool tiers | Upgradeable drag tools at blacksmith prop (C table), wider dig/water footprints as A-like state |
| Skills 0–10 | Optional mastery badges on mural; do not gate basic drag |
| Combat | Toy knockback in mine; no hard game over |
| Marriage / 28 villagers | Hearts via gifts/drag visits; ring/house upgrade as unlock props |
| Top-down grid / hotbar | Cut — replaced by dollhouse grammar |
| Corporate vs community route | Keep community pedestals; corporate as alternate pedestal skin if needed later |

---

## Relationship to shipped Drugas Life World

**May be nuked.** Current 4-building Phaser lab and partial Unity client are a **subset** of the City district only. Fusion north star does not treat S’s cut as sacred. Practical path (for later draft, not this gate): keep lab as disposable prototype for drag grammar / persistence tests while the map and content schema reset — or hard-cut and rebuild. Dual-track Unity only continues if domain contracts are rewritten for the three-district world.

---

## Goals vs non-goals (hypothesis)

**In scope (north star):** three-district map; dollhouse verbs everywhere; creator + drawer; decor on home/beach/farm; recipe union; pets + farm animals; post gifts; discovery mural; community pedestals; seasonal farm; mine lane; parental gate; multitouch target; icon-first play.

**Out of scope (for the fusion identity):** literal Stardew fail economy; mandatory text HUD for gold/skills; top-down rewrite as the only camera; PvP; accounts/multiplayer; claiming “MVP = full C crop table + full 120 floors + full A+B catalogs on day one” without staging.

**Staging hint (not locked):** City four playable buildings first (prove grammar) → Care + School → Coast → Farm + Community → Mine. Staging is delivery, not a smaller product identity.

---

## Alternatives weighed (pre-author)

* **Literal 100% A + 100% B + 100% C including dual spines** — Rejected by inference: two cameras, two fail models, unshippable “MVP.”
* **Farm spine (C) with A/B as cosmetics** — Not default; discards shared A+B zero-fail tactile contract; available if author overturns spine at the gate.
* **Dollhouse only, ignore C** — Rejected by author: must combine three.
* **Keep S map forever and only patch** — Rejected by author: nuke allowed; three-district map required for combination.

---

## Open risks for Goldfish (if gate proceeds)

1. Soft C systems may feel like a fake farm RPG to players who wanted meters.
2. Three districts + catalogs + mine + bundles may still explode scope even with staging.
3. Deduping A/B secret lists + C bundles into one progression UX is unresolved detail.
4. Multitouch-5 + large prop counts vs mobile perf / Unity parity.
5. Parental text vs C’s name-heavy social/gift taste lists.

---

## Readiness

Hypothesis above is the proposal to stress-test with Goldfish lenses, or to amend in chat if the author rejects the spine transform.

