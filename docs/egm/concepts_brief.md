# Procedural style refactor (characters, rooms, current map)

* **Author:** Guilheeeeeeerme
* **Date:** 2026-12-14

## Overview

Drugas Life World is a Vite + Phaser life-play toy whose art is drawn entirely in code. Today the look reads as toddler stationery: muted fills, flat opaque shapes, simple dot faces, and soft infantile rooms. The goal of this work is a full procedural restyle of **characters**, **interior rooms**, and the **current map**, so the same first-test gameplay still works, while the screen reads as an original mix of Toca Life World and Avatar World cues aimed at **pre-adolescents and adolescents**—more vivid color, clearer modern outlines, richer eyes/mouths/hair/bodies, and more defined interiors. Art stays **100% code-drawn** (no PNG/SVG character or scene assets). Spinning-globe navigation and character customization stay out of this pass.

## Analysis

Goldfish review status: design, codebase-details, zoom-out, comprehension, implementation-readiness, structural, inventive-catalyst — all completed.

The real job is a **visual-language cutover on the existing Phaser Graphics path**, not a new art pipeline. Shared helpers in `src/game/scenes/layout.ts` already unify ink and ~2px strokes for characters, items, and rooms. Changing only hex values without **stroke roles** (figure vs furniture vs architecture) either keeps the clash or forces one-off hacks in every file.

**Inventive contradiction:** clearer modern character outlines versus scene harmony. Resolution pattern: extract a small **role-based stroke/palette token sheet** consumed by drawers, instead of one global `INK` + hard-coded width 2.

**Second contradiction:** richer layered looks versus the same playable loop on one imperative redraw path. Resolution pattern: **segment style from interaction geometry** (keep foot anchors, zones, prop bounds stable unless explicitly paired with hit updates); optionally bake static room backdrops later; keep interactive props and avatars live. Cap density with a **technique tier** (flat+outline, or limited alpha/highlight ellipses under a primitive budget)—not unbounded oval stacking to fake Avatar World.

**Dual paint surfaces:** in-scene `drawAvatar` and drawer `paintPortrait` already share `head` via `Brush`. Richer faces must go through one face/body contract so portraits and world avatars cannot diverge.

**Scope traps:** “Current map” spans Phaser interiors (apartment, market) and HTML/CSS neighborhood tiles (`buildingArt`). Items (`itemArt`) were not named in the first hypothesis but share the playfield and ink; leaving them toddler-flat under modern characters recreates the clash. Locked buildings (salon/post) and globe stay deferred.

**Playability risk:** hitboxes and drop zones are silhouette-locked. Style work that changes visual mass without a **geometry lock** (or paired hit updates) breaks the first-test loop while looking like an “art-only” change. There is almost no draw-path telemetry today; without style version, redraw budget, and silhouette↔hit checks, regressions stay subjective.

**Ideal final result:** one style map decides outline weight and palette roles; rooms and the HTML map adopt the same tokens; characters gain richer facial/body recipes inside existing appearance fields; gameplay geometry stays byte-stable; first-test loop still passes.

## Goals vs. Non-Goals

* **In-Scope Goals:**
  * Define a short visual language card (age read, must/forbid traits, Toca vs Avatar cue priority when they conflict).
  * Introduce named palette + stroke-role tokens (at least character/figure, scene/prop, architecture/trim; items included for coherence).
  * Restyle procedural character drawing (eyes, mouths, hair, bodies, saturation) within existing cuts/expressions/appearance keys.
  * Restyle apartment rooms and market interiors toward clearer, more modern, less infantile furniture/walls/floors.
  * Restyle the current HTML/CSS map (and title neighborhood tiles that share that art) with the same tokens so the entry path matches interiors.
  * Keep first-test gameplay playable: drag, equip, eat, fridge/cabinet/market loops; geometry lock or paired hit updates.
  * Keep scene avatar and drawer portrait on one shared face/body style path.
  * Remain 100% code-drawn.

* **Out-of-Scope Non-Goals:**
  * Spinning globe / planet navigation into a city.
  * Character customization UI or new appearance schema for creator features.
  * PNG/SVG art pipeline, atlases, or external asset downloads for characters/scenes.
  * Salon/post unlock content beyond whatever map tile restyle is needed for visual coherence.
  * Formal observability platform; only lightweight style-version / redraw-budget / hit-overlay checks as needed for this cutover.
  * Boiling every prop density into a full Toca city; prove look on kitchen + one other room + market + map before rewriting every draw block.

## Alternatives Weighed

* **Spinning Toca-style globe as part of this pass** — Rejected by author for this leva; focus characters + rooms + current map.
* **Allow PNG/SVG original art** — Rejected by author; must stay 100% code-drawn.
* **Characters-only restyle** — Rejected by author intent (rooms/map must move too so strokes do not clash).
* **New renderer / shader / multi-pass lighting system** — Rejected by zoom-out / inventive lenses as premature; prefer tokens + existing Graphics helpers (+ optional later bake of static backdrops).
* **Separate character stroke system as a second API unrelated to `layout.ts`** — Rejected; extend the shared hub with roles/constants, do not fork pipelines.
* **Leave items on old muted style** — Rejected by author; light item pass on the same tokens is in scope for this cutover.
* **Ship Phaser interiors without HTML map/title tile restyle** — Rejected by author; map and title neighborhood tiles that share `buildingArt` ship in the same cutover.
* **Skip geometry lock / rely on visual-only edits** — Rejected by author; silhouette/hit contract is mandatory.
* **Mutate global `INK`/2px only** — Rejected as insufficient for “character must not clash with scene.”
* **Expand appearance schema / body types now** — Out of scope; richer look via drawing recipes on existing fields.

## Key Decisions & Staging for Next Steps

1. **Cutover unit (author-accepted):** Ship together — character art + Phaser interiors (apartment, market) + HTML map/title building art + light item token pass. No intentional mismatch window.
2. **Style system (author-accepted):** Small token sheet (palette + stroke roles for figure / prop / architecture + scale-aware stroke widths). Ban new magic hexes as the primary style API for this work.
3. **Geometry lock (author-accepted):** Prefer restyle inside current silhouette/anchors; any mass change must update hit/equip/drop geometry in the same change and pass a playable checklist.
4. **Technique tier:** Limited layered fills / highlight ellipses under a primitive budget (not flat-only stationery, not unbounded oval stacking).
5. **Dual path:** One face/body recipe for Phaser and portrait canvas.
6. **Age band wording:** Pre-adolescent and adolescent read (not toddler); visual language card will state must/forbid traits and Toca vs Avatar cue priority.
7. **Success exam:** First-test loop still completable; visual read matches the age band and Toca+Avatar mix; character outlines readable on light walls and dark furniture; scene/portrait parity; items and map tiles use the same token language.
8. **Staging suggestion:** (A) tokens + visual language card, (B) character + portrait recipes, (C) kitchen prove, (D) other apartment rooms + market, (E) items light pass, (F) HTML map/title tiles, (G) playable + style checklist.

## Reviewer status

| Lens | Status |
| --- | --- |
| egm-design | completed |
| egm-codebase-details | completed |
| egm-zoom-out | completed |
| egm-comprehension | completed |
| egm-implementation-readiness | completed |
| egm-structural | completed |
| egm-inventive-catalyst | completed |
