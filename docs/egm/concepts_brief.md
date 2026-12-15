# Three-PRD fusion — dollhouse world with City, Coast, and Countryside fantasies

* **Author:** Guilheeeeeeerme
* **Date:** 2026-12-15

## Overview

The product is one persistent side-view 2.5D dollhouse game. The player invents stories by dragging free objects, characters, and pets across rooms: open containers, wear clothes, cook, decorate, and find surprises. There is no score and no permanent fail.

The combination of three white-label specs is compositional **packs** (author-locked): **City** first (urban home, market, salon, school, care hub, post), then **Coast** (beach house, water park), then **Countryside** (farm, village community shelf, mine lane) — all under the same drag grammar. Farm seasons, community deliveries, mine depth, tool toys, and friendship hearts appear as stage changes, prop density, and keepsakes — not as energy bars, gold-loss pass-out, or locked “you may not enter” doors.

Shipped Drugas Life World (four buildings) may be discarded as map/schema; the Phaser lab remains useful only as a disposable grammar harness until new shared contracts exist. Dual-track Unity continues only after those contracts exist.

## Analysis

Goldfish status: design, codebase-details, zoom-out, comprehension, implementation-readiness, structural, inventive-catalyst — all completed.

**Inventive contradiction (resolved in principle):** dollhouse zero-fail play versus farm-RPG meters. Resolution: one interaction spine (drag / contain / equip / cook / tap / radial). Countryside systems are visual state machines, delivery shelves, and memory/keepsake loops. Time advances through player-fired toys (sleep, morning TV, festival ticket), not a wall-clock that punishes the session.

**Second contradiction (still sharp):** “respect all three fantasies” versus shippable scope. Zoom-out and design treat a continuous three-district identity as premature if City grammar is unfinished. Inventive resolution: **one spine + content packs** — City pack proves the OS; Coast and Countryside packs add fantasies without expanding core rules. Combination means compositional coverage over time, not simultaneous day-one completeness of every catalog, floor, and NPC.

**Third contradiction:** community long-arc power versus free play. Pedestals that open map links reintroduce soft locks. Inventive resolution: every district stays reachable; deliveries only densify props and “under construction” rooms, never adjacency gates.

**Observability / ops:** the current codebase has almost no product telemetry, single-pointer drag, schema v1 hard-reject, and restore rules that do not match keep-decor + mural trophies. A nuke without save-outcome codes, unlock registry, and dual-track fixture parity will be undebuggable.

**Ideal final result:** a dollhouse OS whose only core job is multi-object pretend. A/B/C fantasies arrive as packs and room state machines. Progression densifies props and records memories; it does not spend the child’s session or wall them out of geography.

## Goals vs. Non-Goals

* **In-Scope Goals:**
  * One side-view 2.5D drag grammar everywhere (including farm plots and mine lanes as rooms).
  * Icon-first play; written UI only behind parental lock.
  * Product identity that can host City, Coast, and Countryside fantasies under that grammar.
  * Soft long-arc: post gifts, secret mural (lateral discovery), community delivery shelf (structured collection) — neither blocks free play.
  * Seasons/crops/animals/artisan toys as player-fired visual stages; mine as toy knockback / breakables; friendship as reaction theater + optional parental dossiers.
  * Restore keeps player-placed decor, claimed gifts, and mural/shelf progress; resets native clutter.
  * Explicit first-wave contract smaller than full north star (see Staging) without rewriting identity.
  * Numeric content/perf budgets and a single versioned world-state model before dual-track full authoring.
  * COPPA-safe diagnostics (save outcomes, drop-reject reasons, unlock bitset) — not score SLIs.

* **Out-of-Scope Non-Goals:**
  * Literal 100% of all three PRD rulebooks, cameras, and fail models in one binary.
  * Top-down grid + hotbar as the primary control scheme.
  * Energy/health bars, gold-loss pass-out, skill sheets, or priced menus as load-bearing play.
  * Pedestal or secret progress that hard-gates map adjacency.
  * Day-one full crop tables, 120 mine floors, full A∪B catalogs, 20–28 NPCs, multitouch-5 as a launch requirement.
  * Accounts, multiplayer, PvP, ad-driven live ops.
  * Treating current four-building map layout as sacred (nuke allowed); treating dual full-content authoring on Phaser and Unity before shared contracts as acceptable.
  * Using “farm feel” meters “just for ops” that contradict zero-fail identity.

## Alternatives Weighed

* **Literal sum of A + B + C systems and dual spines** — Rejected by author-directed inference and all lenses: two cameras, two fail models, unshippable.
* **Farm spine (C) with A/B as cosmetics** — Rejected as default: discards shared A+B zero-fail tactile contract and most current repo leverage. Reopen only if author overturns spine.
* **Ignore C entirely** — Rejected by author: must combine three.
* **Keep S map forever and only patch** — Rejected by author: nuke allowed; three fantasy families need room to land.
* **Continuous three-district map as day-one identity with full content** — Rejected by zoom-out / design / readiness; **author accepted pack staging (2026-12-15):** City proves the OS first; Coast and Countryside ship as later packs under the same contracts.
* **Soft Stardew-lite meters (optional energy) on dollhouse** — Rejected for v1: high risk of fake farm plus meter creep; prefer memory/diary and prop density (inventive). Reopen only with hard “never gates drag” policy and separate playtest.
* **Two apps / two modes (dollhouse app + farm app)** — Rejected by author “one final game” wording; remains available if pack composition fails politically.
* **Nuke S as the default first action** — Rejected by zoom-out: extend City from S substrate until City design cannot land on current contracts; nuke when schema proof demands it, not because permission exists.

## Key Decisions & Staging for Next Steps

1. **Spine (author-accepted at gate):** Dollhouse drag / zero-fail / icon-first. C fantasies remapped to stages, shelves, and keepsakes.
2. **Combination meaning (author-accepted pack staging, 2026-12-15):** One grammar + City/Coast/Countryside as compositional **content packs** — not simultaneous full PRD completion or a continuous three-district day-one ship. Fusion = one OS that can host all three fantasies over waves.
3. **Progression (author-accepted with pack staging):** Split surfaces, same verb — secret mural (lateral) vs community shelf (deliveries). Densify props / under-construction rooms; do not lock map adjacency.
4. **Time:** Player-fired day/season stamps; no wall-clock fail.
5. **Social text:** Reactions in play; names/tastes behind parental lock.
6. **Substrate:** Prefer extend-S for City until contracts force schema break; lab disposable; Unity only after `shared/` world-state rewrite. Nuke is allowed when schema proof demands it — not as Wave 0 default.
7. **Budgets required in draft:** max props/room, concurrent drags (degrade path), catalog SKUs per wave, install size, save size, unload rules, single unlock registry.
8. **Pack waves (author-locked, 2026-12-15):**
   * **Wave 0:** Verb inventory, persistence envelope, restore policy, COPPA-safe diagnostics, City building/room ID freeze.
   * **Wave 1 — City pack (shippable proof):** Playable City buildings under drag grammar (extend S four; care/school next); post gifts + small mural; parental settings. Coast/Countryside **not** required to ship.
   * **Wave 2 — Coast pack:** Beach + water park under same contracts.
   * **Wave 3 — Countryside pack:** Farm toys + community shelf + single cave room; expand mine floors later.
9. **Success criteria:**
   * **Session:** Child can complete a pretend loop (dress, cook or rearrange, move cast) with icons only; no fail screen.
   * **Week-scale (optional):** Soft collectibles / shelf / mural progress visible; never required for session play.
10. **Open for iteration after this brief:** Exact City home footprint (6-room vs 4-room default), mural entry count after dedupe, whether multitouch-5 is Wave 1 or later, hard-cut vs migrate existing saves.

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

**Harness note:** Cursor EGM adapter isolation remains unverified per `docs/cursor.md`; reviewers were fresh Task dispatches with explicit Goldfish context only.
