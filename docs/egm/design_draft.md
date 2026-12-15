# Procedural style refactor (characters, rooms, current map)

*   **Author:** Guilheeeeeeerme
*   **Status:** Proposed
*   **Date:** 2026-12-14

--------------------------------------------------------------------------------

## Overview

Drugas Life World is a browser life-play game whose characters, rooms, items, and neighborhood map are drawn in code (Vite + Phaser Graphics, plus HTML/CSS map tiles). This design covers one visual cutover: restyle those surfaces for girls and boys 12+ (“mocinhas” / young teens), chasing the locked bedroom mood mockup while keeping avatars inside an animatable procedural kit, and keeping the first-test gameplay loop working. No new image art pipeline for avatars; no spinning globe; outfit customization is future work.

## The Problem

Players meet a soft, muted “stationery card” look that reads preschool: bean bodies, dot eyes, nursery rooms. The intended player is 12+, and the approved north-star bedroom mood is jewel-tone teen life-play—but the engine only animates via Graphics redraw, expression swaps, and pose height. If art goes full webtoon fidelity, expressions/poses break; if only characters change, they clash with rooms, items, and the map; if geometry moves carelessly, drag/equip/eat breaks. The cutover must raise age-band read and coherence under those constraints.

## Goals

*   Ship one cutover where characters, apartment interiors, market interior, movable items, and the current HTML/CSS map (including title neighborhood tiles that share that art) share one stroke/palette language.
*   Raise the age-band read from toddler stationery to girls 12+ / “mocinha,” matching the locked north-star mockup `docs/designs/mockups/audience-12plus-after-bedroom.jpg` (original art—not a franchise copy).
*   Keep the first-test loop playable: map → market/apartment, character drawer, drag items, fridge/cabinet/sandwich flow, equip/eat where already supported.
*   Keep in-scene avatars and drawer portraits visually aligned through one shared face/body drawing contract.
*   Stay 100% code-drawn for characters and scenes (no PNG/SVG art assets for this refactor).

## Non-Goals

*   Spinning globe / planet navigation into a city.
*   Character customization UI or expanding appearance schema for a creator.
*   PNG/SVG atlases or external art downloads for characters/scenes.
*   Unlocking or building out salon/post gameplay beyond map-tile visual coherence.
*   A full Toca-density city or rewriting every decorative prop before kitchen + one other room + market + map prove the look.
*   A large observability platform (only lightweight style-version / redraw-budget / hit checks as needed for the cutover).

## Open Questions

*   **Hit overlay automation:** Debug overlay + manual checklist is the baseline; automated silhouette↔hit asserts in e2e remain optional follow-up (not required to ship the cutover).

## Reconciliation with `concepts_brief.md`

Author decided the draft wins on all brief contradictions (2026-12-14):

1. **Visual target:** North-star bedroom mockup + animatable girl/boy kit supersede Toca + Avatar World chibi as the primary cue set.
2. **Geometry:** New ~4.5–5 head silhouette with paired hit/equip updates (not freeze of the old bean envelope).
3. **Age band:** Girls and boys 12+ / “mocinha,” not a vague preschool-adjacent preteen read.

**Additions kept:** CSS variable injection at boot from TS tokens; mockup paths as acceptance references; `artStyleVersion` + lightweight redraw warn.

## Critical User Journeys (CUJs)

### CUJ 1: First-test sandwich loop still works

*   **Given**: Fresh or restored save; game loads title → map → market and apartment as today.
*   **When**: Player opens the character drawer, places Lia, takes bread and cheese from the market, cooks in the apartment kitchen, and serves as in the README first test.
*   **Then**: All drag, drop, open-furniture, and cook steps succeed; no interaction target is unreachable because of the new art.

### CUJ 2: Age-band and coherence on first glance

*   **Given**: Title screen, map, apartment kitchen, and market with at least one character visible (scene + drawer portrait).
*   **When**: A reviewer looks at those surfaces without playing deep mechanics.
*   **Then**: The set reads 12+ / “mocinha” in the same family as `docs/designs/mockups/audience-12plus-after-bedroom.jpg` (jewel tones, teen room, age-readable figure)—not toddler stationery; portrait and in-scene face match.

### CUJ 3: Restore and continue after restyle

*   **Given**: An existing `SCHEMA_VERSION = 1` save with characters and placements.
*   **When**: Player loads after the art cutover and optionally uses Restaurar.
*   **Then**: World loads without schema migration; appearance hex keys still tint; gameplay anchors still work; no wipe required for draw-only changes.

## Technical Plan (Architecture)

### Visual language card (locked by author)

**Mood / room north star:** `docs/designs/mockups/audience-12plus-after-bedroom.jpg`

**Animatable character ceiling (girls and boys):** `docs/designs/mockups/closest-animatable-girl-boy.jpg`

**Delivery (author-approved):** Procedural approximation — 100% code-drawn Phaser Graphics + shared Canvas portrait path. Same modular kit for girls and boys (head / torso / limb sausages / shoes) so expression swaps and pose rise keep working. Rooms chase jewel-tone dusk mood and teen furniture of the bedroom north star with flat fills + limited highlight ellipses—not cinematic multi-light. Characters stay ~4.5–5 heads (teen-readable, not preschool bean, not 7-head fashion render).

**Age read:** Girls and boys 12+ / young teens. Not toddlers.

**Must-have traits**

*   Almond eyes with iris + one highlight; expression mouths; hair as chunk shapes; connected short arms/legs; no floating hand-only discs as the default body language.
*   Rooms: emerald/plum/dark wood family, dusk or city window cues, age-appropriate beds/desks/vanity-as-set-dressing (wardrobe play = future).
*   Shared stroke/palette token roles across character, prop, architecture, items, map.
*   Girl/boy variants via appearance + hair/clothes colors on one skeleton recipe.

**Forbid traits**

*   Toddler/nursery default language.
*   Copying franchise IP (Harry Potter, Huntrix, Avatar World, Toca, etc.).
*   Outfit customization UI or full redecorating in this cutover.
*   Shipping non-animatable full webtoon fidelity as the in-game avatar.

**Earlier Toca + Avatar World chibi card:** superseded. Keep shared tokens + playable loop only where they serve this lock.

### Style token sheet

Add a small procedural style module (consumed by Phaser drawers and, via the chosen bridge, by map CSS):

| Role | Purpose |
| --- | --- |
| `figureInk` / `figureStroke` | Character (and portrait) outer edges; scale-aware width |
| `propInk` / `propStroke` | Furniture, held items, interactive props |
| `archInk` / `archStroke` | Walls, floor lines, window frames, map facade edges |
| Palette tokens | Wall, trim, floor, accent, cream/light fill, skin fallbacks |

`artStyleVersion` string constant ships with the token sheet for debug/bug reports.

Shared `rect` / `oval` / `line` helpers take stroke **role** (or explicit width/color from tokens), not a hard-coded width `2` + single `INK`.

Technique tier: flat fills + role outlines + limited alpha/highlight ellipses under budget. No new renderer.

### Draw path and dual surfaces

```text
styleTokens (version, palette, stroke roles)
        |
        +-- layout helpers (rect/oval/line + interior/windowArt/plant)
        |         |
        |         +-- apartment.ts / market.ts (backdrop + prop draw)
        |         +-- itemArt.ts
        |
        +-- character recipes (head/body shared)
                  |
                  +-- drawAvatar (Phaser Graphics)
                  +-- paintPortrait (Canvas 2D Brush)
```

Foreground redraw in `createGame` stays clear-and-rebuild for props/items/actors. Static room backdrop may stay on the existing backdrop Graphics layer; do not move heavy decoration into the per-frame props path without caching. Optional bake of room backdrops to texture is a later optimization, not required for first cutover.

### Geometry lock

Adopt a new ~4.5–5 head silhouette for the animatable teen kit. Update `avatarRise`, actor bounds, hand offsets, wear/consume radii **in the same change set** as character drawing. Prefer keeping apartment/market `zones` / prop `bounds` / `handle`s stable; if a prop silhouette must move, pair the hit update. Verification: first-test CUJ + optional debug overlay of hit bounds vs silhouette.

### Map / title CSS

`shell.ts` `buildingArt` + `.building--*` in `styles.css` consume `--dlw-*` CSS variables **injected at boot** from `styleTokens.cssVariableMap()`. Locked salon/post tiles get the same visual language even if gameplay stays “Em breve.”

### Primitive / performance budget

*   Target: playable drag on mid/low mobile without thermal meltdown; treat sustained &lt; 16 ms frame as ideal, warn in dev if a dirty foreground redraw sample exceeds ~8 ms.
*   Soft cap: avoid growing a single avatar draw beyond roughly 2× today’s command count without profiling; prefer recipe reuse over per-frame oval soup.
*   No formal metrics platform—dev warning / debug flag only.

### Staging (implementation order)

Follow the Detailed Implementation Plan order: tokens + layout → CSS inject + map vars → characterArt + sceneCharacters together → kitchen prove → other rooms + market → items → defaults → docs → full verification.

### Non-functional notes (cutover)

*   **Rollout:** Single deploy cutover; rollback = revert deploy. No save wipe for draw-only changes (`SCHEMA_VERSION` stays 1 if appearance keys unchanged).  
*   **Compat:** Keep tint fallbacks for invalid hex; do not require new appearance fields.  
*   **Phaser↔CSS bridge:** Locked — inject CSS variables at boot from the TS token sheet.
*   **North-star delivery:** Locked — procedural approximation (option 1); mood from bedroom JPG; avatar fidelity capped by animatable girl/boy kit.

## Alternatives Considered

### Alternative A: Spinning globe / planet map this pass

*   **Pros**: Matches Toca-style world fantasy; strong marketing beat.
*   **Cons**: New navigation system unrelated to the style cutover; large scope.
*   **Reason for Rejection**: Rejected by author: this leva is characters + rooms + current map only.

### Alternative B: PNG/SVG or hybrid baked art for north-star fidelity

*   **Pros**: Closer match to `audience-12plus-after-bedroom.jpg`; richer lighting.
*   **Cons**: Breaks 100% code-drawn constraint; dual pipeline; expression/pose kit harder unless faces stay procedural.
*   **Reason for Rejection**: Rejected by author earlier (code-drawn only); later author approved procedural approximation over hybrid / exact-fidelity paths so girl/boy expression and pose animation stay on the current Graphics kit.

### Alternative C: Characters-only restyle

*   **Pros**: Smaller diff; faster face upgrade.
*   **Cons**: Toddler rooms/items/map clash with 12+ avatars.
*   **Reason for Rejection**: Rejected by author: rooms, map, and light item pass ship in the same cutover.

### Alternative D: Full webtoon / 7-head fashion avatars in-game

*   **Pros**: Closest to Korean teen fashion stills.
*   **Cons**: Not animatable with expression/pose Graphics redraw; cloth and light detail explode primitive cost.
*   **Reason for Rejection**: Rejected by author after animation constraint: lock animatable ceiling at `closest-animatable-girl-boy.jpg` (~4.5–5 heads, modular kit).

### Alternative E: Outfit customization in this MVP

*   **Pros**: Matches 12+ “trocar roupa” desire; wardrobe in north-star mockup.
*   **Cons**: New UI/data; not required to prove style cutover.
*   **Reason for Rejection**: Rejected by author: customization is a future step; MVP keeps basic appearance keys.

### Alternative F: New renderer / shaders / multi-pass lighting

*   **Pros**: Atmosphere closer to the bedroom JPG.
*   **Cons**: Premature for a first-test Vite+Phaser toy; high maintenance.
*   **Reason for Rejection**: Rejected during Goldfish zoom-out: tokens + existing Graphics helpers (+ optional later backdrop bake) instead.

### Alternative G: Separate character stroke API apart from `layout.ts`

*   **Pros**: Easy to thicken figure outlines in isolation.
*   **Cons**: Forks the shared draw path; drift between scene and figure.
*   **Reason for Rejection**: Rejected: extend shared helpers with stroke **roles**, do not fork pipelines.

### Alternative H: Leave items on old muted style

*   **Pros**: Less work in `itemArt.ts`.
*   **Cons**: Bread/cheese/hands fight the new 12+ language.
*   **Reason for Rejection**: Rejected by author: light item pass on the same tokens is in scope.

### Alternative I: Phaser interiors without HTML map/title restyle

*   **Pros**: Skip CSS `buildingArt` work.
*   **Cons**: Entry path stays toddler while apartments look 12+.
*   **Reason for Rejection**: Rejected by author: map and title neighborhood tiles ship in the same cutover.

### Alternative J: Skip geometry lock

*   **Pros**: Freer silhouette redesign.
*   **Cons**: Breaks first-test drag/equip/eat under an “art-only” label.
*   **Reason for Rejection**: Rejected by author: silhouette/hit contract is mandatory.

### Alternative K: Only retune global `INK` / 2px

*   **Pros**: Tiny change.
*   **Cons**: Cannot separate figure vs furniture edges; fails clash and age-band goals.
*   **Reason for Rejection**: Rejected: insufficient without role-based stroke/palette tokens.

### Alternative L: Primary target stays Toca + Avatar World chibi

*   **Pros**: Closer to original brief language.
*   **Cons**: Still reads too young vs author 12+ / mocinha direction.
*   **Reason for Rejection**: Rejected by author: superseded by bedroom north star + animatable teen kit.

### Alternative M: Duplicate CSS by hand or keep CSS fully independent

*   **Pros**: No boot coupling (duplicate) or less code (independent).
*   **Cons**: Drift risk vs single source of truth.
*   **Reason for Rejection**: Rejected by author: inject CSS variables at boot from the TS token sheet.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

Implement the locked procedural approximation: tokens + stroke roles, animatable girl/boy teen kit, jewel-tone rooms/map/items, geometry lock updates, CSS var injection at boot. No outfit UI. No PNGs for characters/scenes. No code blocks below—APIs and file duties only.

### Target Files to Create/Modify

#### 1. `src/game/styleTokens.ts` (Create)

*   **Type / Scope**: TypeScript style module
*   **Proposed Changes**: Export `artStyleVersion` string; palette tokens (wall, trim, floor, accent, cream, skin fallbacks, jewel room colors aligned to bedroom north star); stroke roles `figure` | `prop` | `arch` with ink color + base width; helpers `strokeFor(role, scale?)` and `cssVariableMap()` returning `--dlw-*` names to hex/rgb strings for boot injection. This is the only place new brand hexes are introduced.

#### 2. `src/game/scenes/layout.ts` (Modify)

*   **Type / Scope**: Shared Phaser draw primitives
*   **Proposed Changes**: Keep `INK`/`CREAM` as deprecated aliases re-exported from tokens for one migration pass, or replace call sites. Change `rect` / `oval` / `line` to accept stroke role or explicit width/color from tokens (scale-aware width). Restyle `interior`, `windowArt`, `plant` to jewel/dusk-friendly fills using tokens—no nursery default.

#### 3. `src/characters/characterArt.ts` (Modify)

*   **Type / Scope**: Avatar + portrait drawing
*   **Proposed Changes**: Rebuild `head` / `drawAvatar` toward `closest-animatable-girl-boy.jpg`: ~4.5–5 heads, almond eyes + iris + highlight, chunk hair, connected limb sausages, figure stroke role. Keep `Brush` so `paintPortrait` shares face recipes. Keep existing `appearance` keys (`skin`, `hair`, `shirt`, `accent`, `cut`) and expression set. Adjust `avatarRise` if standing height changes; document new silhouette numbers next to rise helpers.

#### 4. `src/characters/sceneCharacters.ts` (Modify)

*   **Type / Scope**: Hit targets / equipment anchors
*   **Proposed Changes**: Update bounds, hand offsets, wear/consume radii to match new silhouette **in the same change** as characterArt. Keep one kit for all characters (girl/boy via appearance only). Optional debug draw of bounds behind a flag if cheap.

#### 5. `src/game/itemArt.ts` (Modify)

*   **Type / Scope**: Movable item drawing
*   **Proposed Changes**: Light pass—prop stroke role + more vivid fills; keep item footprints so drop/grab radii stay valid unless paired with drop hit tweaks.

#### 6. `src/game/scenes/apartment.ts` (Modify)

*   **Type / Scope**: Apartment backdrop + props
*   **Proposed Changes**: Restyle kitchen/bedroom/bathroom toward 12+ jewel/dusk mood (north star). Prefer changing fills/outlines inside existing prop `bounds` / `zones` / `handle`s. Prove kitchen first, then bedroom/bathroom. Vanity/wardrobe shapes may appear as set dressing only—no new customization interactions.

#### 7. `src/game/scenes/market.ts` (Modify)

*   **Type / Scope**: Market scene layout
*   **Proposed Changes**: Same token language as apartment; keep interaction geometry stable or pair updates.

#### 8. `src/game/createGame.ts` (Modify)

*   **Type / Scope**: Scene runtime
*   **Proposed Changes**: Optional: sample redraw duration when `dirty`/`bounce` and `console.warn` if over ~8 ms in dev. Do not move static room art into per-frame props path. Expose or log `artStyleVersion` once at boot if useful for bugs.

#### 9. `src/main.ts` (Modify)

*   **Type / Scope**: App bootstrap
*   **Proposed Changes**: After DOM ready, call token `cssVariableMap()` and set properties on `document.documentElement` (or `#app`) before/with shell mount so title/map tiles see vars.

#### 10. `src/ui/styles.css` (Modify)

*   **Type / Scope**: Shell / map / title CSS
*   **Proposed Changes**: Replace hard-coded `.building--*` facade/roof/door (and related neighborhood) colors with `var(--dlw-...)`. Tune typography/chrome only if it fights 12+ read; do not redesign whole UI system.

#### 11. `src/ui/shell.ts` (Modify)

*   **Type / Scope**: HTML shell
*   **Proposed Changes**: Keep `buildingArt` structure; ensure classes remain the hooks for CSS vars. No gameplay changes.

#### 12. `src/world/initial.ts` (Modify)

*   **Type / Scope**: Default characters/items
*   **Proposed Changes**: Retune default appearance hexes toward teen palette if needed so first load matches 12+ without schema bump. Do not add wardrobe fields.

#### 13. `ASSETS.md` (Modify)

*   **Type / Scope**: Art docs
*   **Proposed Changes**: Document artStyleVersion, token roles, north-star mockup paths, animatable girl/boy ceiling, and “customization later.”

#### 14. `README.md` (Modify)

*   **Type / Scope**: Player-facing overview
*   **Proposed Changes**: Age-band wording 12+; keep first-test steps accurate after visual changes.

#### 15. `tests/unit/styleTokens.test.ts` (Create)

*   **Type / Scope**: Unit tests
*   **Proposed Changes**: Assert version string present; each stroke role has positive width; `cssVariableMap` keys use `--dlw-` prefix and values are usable color strings.

#### 16. `tests/unit/characters.test.ts` (Modify)

*   **Type / Scope**: Unit tests
*   **Proposed Changes**: Update any assertions tied to old rise/bounds/offsets after silhouette change.

#### 17. `tests/e2e/first-playable.spec.ts` (Modify if needed)

*   **Type / Scope**: E2E
*   **Proposed Changes**: Keep sandwich loop green; adjust selectors/coords only if UI copy/layout shifts.

#### 18. `tests/e2e/drag.spec.ts` / `tests/e2e/characters.spec.ts` / `tests/e2e/navigation.spec.ts` (Modify if needed)

*   **Type / Scope**: E2E
*   **Proposed Changes**: Fix breakages from hitbox or map tile color-only changes; no new product flows.

#### 19. Files explicitly unchanged this pass

*   `src/world/persistence.ts` / schema version — no bump unless appearance keys added (they must not be).
*   Outfit/wardrobe UI — none.
*   Salon/post gameplay unlock — map tile restyle only.
*   `vite.config.ts` / `playwright.config.ts` — unchanged unless a test path requires it.

### Verification Plan

*   **Compilation/Build**: `npm run typecheck` and `npm run build`
*   **Unit Tests**: `npm run test:unit` (include new styleTokens tests; characters tests updated)
*   **E2E**: `npm run test:e2e` — first-playable sandwich loop mandatory; drag/characters/navigation must pass
*   **Manual checklist**: Title + map tiles use injected vars; apartment kitchen/bedroom/bathroom + market read 12+ jewel mood; drawer portrait matches in-scene face; girl and boy (or two appearance variants) share kit; first-test loop completable; compare mood to `audience-12plus-after-bedroom.jpg` and avatar ceiling to `closest-animatable-girl-boy.jpg` without claiming pixel match
*   **Performance**: Spot-check drag on a phone or throttled CPU; address if redraw warnings fire continuously

### Implementation order (must follow)

1. `styleTokens.ts` + layout helper API + unit test  
2. CSS var injection in `main.ts` + `styles.css` building tokens  
3. `characterArt` + `sceneCharacters` silhouette together  
4. Kitchen prove in `apartment.ts`  
5. Other apartment rooms + `market.ts`  
6. `itemArt` light pass  
7. Defaults in `initial.ts` if needed  
8. Docs (`ASSETS.md`, `README.md`)  
9. Full typecheck / unit / e2e / manual checklist  

*Drafted with EGM*
