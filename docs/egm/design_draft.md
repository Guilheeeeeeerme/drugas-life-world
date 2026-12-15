# Three-PRD fusion — dollhouse packs (City → Coast → Countryside)

* **Author:** Guilheeeeeeerme
* **Status:** Proposed — published to `docs/designs/dollhouse-pack-fusion.md`
* **Date:** 2026-12-15

--------------------------------------------------------------------------------

## Overview

This design covers the product direction for Drugas Life World after aligning three white-label product specs: two side-view dollhouse / life-play documents and one farm–craft–mine community document. The outcome is **one dollhouse operating system** — side-view 2.5D rooms, drag-first play, no score, no permanent fail — that can host **City**, **Coast**, and **Countryside** fantasies as **content packs** over time.

Wave 1 ships a City pack that proves the grammar (extend the current four-building lab; add care and school next). Coast and Countryside packs follow under the same contracts. Farm seasons, community deliveries, mine toys, and friendship hearts appear as stage changes, prop density, and keepsakes — not as energy bars or gold-loss pass-out.

The Phaser lab may stay as a disposable harness for grammar and fixtures. Unity ship work continues only after shared world-state contracts exist for the pack model.

## The Problem

Today the repo ships a playable four-building dollhouse subset. Separately, three “MVP” specs describe a much larger world and, in one case, a different genre (top-down farm RPG with meters). Treating any of those specs as a single greenfield MVP, or averaging all three rulebooks into one binary, produces an unshippable content mountain and a broken play contract (textless zero-fail drag versus day clock, energy, and gold fail).

Without a written cut, the team will either:

* rewrite toward a farm RPG and throw away the tactile dollhouse loop players already have, or
* expand City, Coast, and Countryside at once and never finish Unity parity or a coherent save model.

The proposed solution is pack staging under one spine: finish City as the proof of the dollhouse OS, then add Coast and Countryside as packs that densify props and optional long-arc shelves without locking map doors or introducing fail meters.

## Goals

* **G1 — Session pretend:** A child can dress a character, move the cast, cook or rearrange a room, and leave/resume later using icons only, with no fail screen.
* **G2 — One drag grammar:** Side-view rooms use the same verbs everywhere planned packs will land (drag, open container, equip, eat, tap-to-toggle, radial expression/action), including future farm plots and mine lanes as rooms.
* **G3 — Pack identity:** Product identity can host City, then Coast, then Countryside under that grammar; Wave 1 is shippable without Coast or Countryside content.
* **G4 — Soft long-arc without gates:** Post gifts and a small discovery mural exist in City; community delivery shelf arrives with Countryside. Progress densifies props / under-construction sets; it does not lock adjacency.
* **G5 — Restore contract:** Restore keeps player-placed decor, claimed gifts, and mural/shelf progress; resets native clutter.
* **G6 — Zero-fail economy:** No energy/health bars, gold-loss pass-out, or skill sheets as load-bearing play. Player-fired day/season stamps only.
* **G7 — Parental text boundary:** Written UI only behind parental lock; play surface stays icon-first.
* **G8 — Contract-first dual-track:** Numeric budgets and a versioned world-state model exist before full dual-track content authoring; Unity promotion waits on shared fixtures/contracts.
* **G9 — Debuggable saves:** COPPA-safe diagnostics for save outcomes, drop rejects, and unlock bitsets — not score SLIs.

## Non-Goals

* Shipping 100% of all three PRD rulebooks, cameras, and fail models in one release.
* Top-down grid + hotbar as the primary control scheme.
* Day-one full crop tables, 120 mine floors, full catalog unions, 20–28 NPCs, or multitouch-5 as Wave 1 requirements.
* Pedestal or secret progress that hard-gates map travel.
* Accounts, multiplayer, PvP, ad-driven live ops.
* Nuking the current City substrate as Wave 0 default (extend until schema proof forces a break).
* Parallel full-content authoring on Phaser and Unity before shared contracts exist.
* Optional “soft energy” meters for farm feel in Wave 1–2.

## Open Questions

* **City home footprint:** **Resolved by author (2026-12-15) — Option A:** six-room two-floor home with garden (living, kitchen/dining, garden/balcony, main bedroom, kids/gamer room, bath + elevator).
* **Mural size after dedupe:** **Resolved by author (2026-12-15) — Option A:** Wave 1 mural = current four discoveries (safe/key, market sequence, salon gala, controller+pizza). Larger board deferred to later packs.
* **Pack registry shape:** **Resolved by author (2026-12-15) — Option A:** `shared/packs/*.json` manifests + schema.
* **Multitouch:** Wave 1 requirement or later pack/perf gate? *(still open — Wave 1 keeps single-primary)*.
* **Existing saves:** Hard-cut wipe vs migrate when schema bumps for packs / restore keep-set? *(still open — block schema bump until decided)*.
* **Care hub topology:** Exact room graph for human clinic + vet/pet wings as one building (Wave 1 add) *(still open — block care hub layout until decided)*.

--------------------------------------------------------------------------------

## Critical User Journeys (CUJs)

### CUJ 1: First pretend session (City)

* **Given:** Fresh or restored City save; sound preference known; no parental panel open.
* **When:** Player opens map, enters apartment (or home), pulls a character from the drawer, drags food or clothes, cooks or equips, leaves to map and returns later.
* **Then:** Icons alone suffice; world positions and worn items persist; no fail screen; no text wall required to finish the loop.

### CUJ 2: Soft discovery without lockout

* **Given:** City pack with mural silhouettes and at least one discoverable secret wired like today’s safe/sequence/salon patterns.
* **When:** Player finds a secret through object play (not a text quest log).
* **Then:** Mural silhouette fills; reward props appear in-world; every City building remains enterable whether or not the secret is found.

### CUJ 3: Post gift claim

* **Given:** A gift is available (calendar or parental advance-day).
* **When:** Player uses the post lever/box flow and claims the item.
* **Then:** Gift is held in save as claimed; restore keeps claimed gifts; map gift cue clears for that gift.

### CUJ 4: Restore keeps creative work

* **Given:** Player-placed decor, custom characters, claimed gifts, and at least one mural unlock exist.
* **When:** Player confirms Restore.
* **Then:** Native clutter resets; custom characters, player decor, claimed gifts, and mural/shelf progress remain; confirmation is understandable with icons (text only if behind parental).

### CUJ 5: Parental settings only

* **Given:** Child play surface is icon-first.
* **When:** Adult opens parental lock (number-words challenge) and changes audio, advance-day, or factory wipe.
* **Then:** Play HUD never requires reading those screens; factory wipe is double-confirmed and distinct from Restore.

### CUJ 6: Pack boundary (Wave 1 ship)

* **Given:** City pack content only is enabled in the build under test.
* **When:** Player explores the hub map.
* **Then:** City buildings play; Coast/Countryside are absent or clearly not required; no broken deep links to unshipped packs.

### CUJ 7 (later pack): Countryside shelf densifies, does not lock

* **Given:** Countryside pack installed; community shelf incomplete.
* **When:** Player delivers items to shelf slots or ignores them.
* **Then:** Rooms stay reachable; completed slots only add props / finish under-construction sets; no bridge/mine hard-gate.

## Technical Plan (Architecture)

### Spine and packs

The runtime is a **dollhouse OS**: one world-state document, one drag/drop/container/equip/cook pipeline, side-view rooms. **Content packs** register buildings, rooms, catalogs, secrets, and gifts. Pack IDs for this design:

| Pack ID | Wave | Buildings / stages (intent) |
| --- | --- | --- |
| `city` | 1 | Home (six-room + garden + elevator, author-locked), market, salon, school, care hub, post + mural |
| `coast` | 2 | Beach house, water park / pier |
| `countryside` | 3 | Farm, village + community shelf, cave room (mine floors later) |

Wave 1 enables only `city`. Hub map lists only enabled packs’ buildings. Deep links from rewards never point at disabled packs.

### Extend current City substrate (Wave 0–1)

Keep today’s lab verbs and four buildings as the seed of `city`:

* Domain today: `src/world/*`, `src/characters/*`, `src/content/*`, Phaser scenes, HTML shell.
* Shared today: `shared/fixtures`, `shared/geometry.json`, `shared/style-tokens.json`.
* Gaps vs Goals: restore does not keep decor/mural; `BuildingId` is a closed four-value union; gesture is single primary pointer; almost no save/drop diagnostics.

Wave 0 work is contract work, not Coast art:

1. Freeze **verb inventory** (name → gesture → feedback → never-fail rule).
2. Versioned **world-state envelope** with explicit save outcomes (`ok`, `schema_reject`, `validation_fail`, …).
3. **Restore policy** matching G5 (keep decor, gifts, mural/shelf; reset native clutter).
4. **Pack registry (author-locked, 2026-12-15 — Option A):** `shared/packs/pack.schema.json` plus per-pack manifests (`city.json`, disabled `coast.json` / `countryside.json`) listing building IDs, room IDs, and fixture pack refs. Lab and Unity both consume these files.
5. Widen domain types so buildings are pack-scoped (validated against enabled manifests; not a permanent hard-coded four-only union).
6. City building/room **ID freeze:** home six-room ids are author-locked; **care hub graph still blocks** full City ID freeze until that Open Question closes.
7. Budgets: max interactive props per loaded room, max concurrent drags (Wave 1 may remain single-primary with a documented degrade path), save size cap, unload rule for off-screen buildings.

Nuke of schema is allowed when the widened model cannot migrate; default path is **extend then bump `schemaVersion`**, not delete the lab.

### Dual-track

```text
  [Author content / packs in lab]
           |
           v
  shared/  pack manifests + golden fixtures + tokens/geometry
           |
     +-----+------+
     v            v
  Phaser lab   Unity ship
  (prove CUJs) (consume contracts only after fixtures green)
```

* Lab first for grammar and City CUJs (`typecheck`, unit, e2e).
* Unity mirrors domain 1:1 from shared fixtures; do not author Countryside in Unity before `city` contracts and fixtures exist.
* Per AGENTS.md: do not delete the Phaser lab while Unity ship is incomplete.

### Progression modules (decoupled)

Two optional surfaces, one verb (drag-to-slot / discover-in-play):

* **Mural** — lateral secrets; Wave 1 = four existing discoveries (author-locked); more silhouettes in later packs.
* **Community shelf** — structured deliveries; Wave 3. Mutates room inventories / under-construction props only. **Never** removes map adjacency.

Post gifts remain a third soft cadence (already in City). No mastery/XP sheet.

### Time and social

* **Time:** Default session is non-consuming stage lighting (day/night look). Season/crop/NPC schedule changes fire only from toys (sleep, morning TV, parental advance-day, festival ticket).
* **Social:** In-play = reaction theater on gifts/proximity. Names and taste lists only behind parental lock.

### Data flow (session)

```mermaid
flowchart LR
  input[Pointer / touch] --> gesture[Gesture layer]
  gesture --> drop[Drop / equip / cook rules]
  drop --> world[WorldState]
  world --> persist[Versioned save envelope]
  world --> view[Phaser or Unity view]
  packs[Enabled pack manifests] --> world
  mural[Mural / shelf / gifts] --> world
```

### Explicit non-architecture

* No top-down farm grid as primary space.
* No energy/gold fail simulation loop.
* No remote live-ops requirement for Wave 1 (local calendar + parental advance is enough).
* Multitouch-5 is not assumed in Wave 1 architecture until the Open Question is closed; single-primary remains the baseline.

## Alternatives Considered

### Alternative A: Literal sum of all three PRD rulebooks (dual spines)

* **Pros:** Appears to “respect” every line of A, B, and C; one marketing sentence covers farm RPG and dollhouse.
* **Cons:** Two cameras and two fail models; textless play fights gold/skill HUD; content and QA unbounded.
* **Reason for Rejection:** Rejected by author-directed inference and Goldfish review: not one shippable game.

### Alternative B: Farm-RPG spine with dollhouse cosmetics

* **Pros:** Matches PRD C’s meters, seasons, and community center power fantasy directly.
* **Cons:** Discards A/B zero-fail drag contract and most of the current Phaser/Unity dollhouse leverage.
* **Reason for Rejection:** Rejected as default spine. Reopen only if author overturns the dollhouse spine decision.

### Alternative C: Ignore the farm-RPG PRD

* **Pros:** Smaller scope; stay in pure dollhouse family.
* **Cons:** Violates author requirement to combine all three fantasy families.
* **Reason for Rejection:** Rejected by author: fusion must include Countryside fantasies (as packs/toys, not as a second OS).

### Alternative D: Keep the four-building map forever; only patch

* **Pros:** Least schema churn; fastest short-term shipping.
* **Cons:** No room for Coast/Countryside packs or care/school without a pack model.
* **Reason for Rejection:** Rejected by author: nuke/schema break allowed when needed; three fantasy families need pack room.

### Alternative E: Continuous three-district day-one ship

* **Pros:** Map looks “complete” in one release.
* **Cons:** Unbounded props, dual-track rewrite, undebuggable saves; City grammar never finishes.
* **Reason for Rejection:** Rejected by Goldfish; **Rejected by author (2026-12-15): pack staging** — City proves the OS; Coast and Countryside follow as packs.

### Alternative F: Optional soft energy / day-pressure meters on dollhouse

* **Pros:** May feel more “farm-like” to PRD C readers.
* **Cons:** Meter creep; fake-farm risk; fights G6 zero-fail.
* **Reason for Rejection:** Rejected for Wave 1–2. Prefer player-fired stamps and prop density. Reopen only with a hard “never gates drag” policy and a dedicated playtest.

### Alternative G: Two apps (dollhouse + farm)

* **Pros:** Honest genre split; no spine fight inside one binary.
* **Cons:** Splits the “one final game” goal; doubles live surface.
* **Reason for Rejection:** Rejected by author wording of one combined game. Remains a fallback if pack composition fails product-wise.

### Alternative H: Nuke current substrate as Wave 0 default

* **Pros:** Clean types for packs from day one.
* **Cons:** Throws away a working drag loop and e2e harness before City proof.
* **Reason for Rejection:** Rejected by zoom-out lens and brief: extend City until schema proof forces a break; nuke when required, not as the first move.

## Detailed Implementation

Ordered work. No production code in this document — schemas and file lists only. **Do not start care-hub room art or schema bump until the remaining Open Questions marked “block” are decided.** Wave 2–3 packs are listed as later file cohorts so contracts anticipate them; they are not Wave 1 build scope.

### Wave 0 — Contracts (lab first)

1. **Document verb inventory** in this design’s sibling note or `docs/designs/` appendix when published: each verb → gesture → feedback → never-fail rule. No new runtime file until inventory is accepted in review.
2. **Pack manifest schema** under `shared/packs/` (create):
   * `shared/packs/pack.schema.json` *(create)* — validates pack id, building ids, room ids, enabled flag.
   * `shared/packs/city.json` *(create)* — Wave 1 buildings/rooms including six home rooms + elevator linkage.
   * `shared/packs/coast.json` *(create, disabled)* — stub building ids only.
   * `shared/packs/countryside.json` *(create, disabled)* — stub building ids only.
3. **Widen world types** — `./src/world/types.ts`: replace closed four-building-only assumptions with pack-scoped building ids loaded from manifests (keep string union generated or validated against enabled packs). Add fields for mural progress, shelf progress (empty until Wave 3), restore keep-set version, optional season stamp.
4. **Persistence** — `./src/world/persistence.ts`: bump `schemaVersion` only after save-migration Open Question is closed; add save outcome enum; validate pack-enabled buildings.
5. **Restore** — `./src/world/restore.ts`: keep player decor, custom characters, claimed gifts, mural (and later shelf) progress; reset native clutter/items/props per G5.
6. **Store / fixtures bridge** — `./src/world/store.ts`, `./src/world/fixtures.ts`, `./src/world/initial.ts`: initial world built from `city` pack rooms; six-room home layout ids frozen.
7. **Diagnostics (minimal)** — `./src/main.ts` (and parental panel hooks in `./src/ui/shell.ts`): emit/log save outcome + screen + schemaVersion into a parental-locked diagnostic payload (no score metrics).
8. **Golden fixtures** — `./shared/fixtures/initial-world.json`, `./shared/fixtures/after-sandwich.json`: regenerate for six-room home + restore keep-set; add `./shared/fixtures/after-restore-keeps-decor.json` *(create)*.
9. **Geometry / tokens** — `./shared/geometry.json`, `./shared/style-tokens.json`, `./src/style/tokens.ts`: room widths/heights for six home rooms + elevator hit targets; no Coast/Countryside geometry required in Wave 0.
10. **Tests (Wave 0)** — `./tests/unit/persistence.test.ts`, `./tests/unit/fixtures.test.ts`, `./tests/unit/decor.test.ts` *(extend)*, `./tests/tools/dump-fixtures.test.ts`: schema outcomes, restore keep-set, pack-disabled buildings rejected.

### Wave 1a — Six-room home (extend apartment → home)

11. **Rename/map building id** — Prefer keep runtime id `apartment` as City home **or** alias `home` in pack manifest pointing at same building; pick one id string in `city.json` and use it everywhere (mechanical: keep `apartment` to reduce churn unless author prefers `home` at schema bump).
12. **Home rooms** — `./src/decor/editor.ts` (`apartmentRooms`): replace three rooms with `living`, `kitchen`, `garden`, `bedroom_main`, `bedroom_kids`, `bathroom` + elevator as navigation prop between floor bands.
13. **Home scene** — `./src/game/scenes/apartment.ts`: paint six rooms, elevator zones, garden plant props; update surfaces/drop zones.
14. **Home activities / secrets** — `./src/content/activities.ts`, `./src/world/secrets.ts`, `./src/world/initial.ts`: relocate safe/key/pot to new room ids; garden plant secret hooks only if in Wave 1 mural set.
15. **Decor** — `./src/decor/panel.ts`, `./src/content/decorCatalog.ts`, `./src/game/scenes/decorArt.ts`: room picker lists six rooms; catalog can stay sized near current until later inflation.
16. **Art helpers** — `./src/game/scenes/layout.ts`, `./src/game/scenes/activityArt.ts`, `./src/game/itemArt.ts`: elevator, garden, multi-floor scroll bounds.
17. **Camera** — `./src/game/camera.ts`, `./src/game/createGame.ts`: horizontal scroll across six rooms / two floor bands per elevator state.
18. **Map / shell chrome** — `./src/ui/shell.ts`, `./src/ui/styles.css`: map tile still City home; title neighborhood art for home building.
19. **E2E / unit** — `./tests/e2e/apartment.spec.ts`, `./tests/e2e/drag.spec.ts`, `./tests/e2e/first-playable.spec.ts`, `./tests/e2e/discovery.spec.ts`, `./tests/unit/secrets.test.ts`, `./tests/unit/drop.test.ts`: update selectors/room ids; sandwich loop still passes via kitchen.

### Wave 1b — City pack completion (existing buildings + school + care)

20. **Market / salon / post** — `./src/game/scenes/market.ts`, `./src/game/scenes/salon.ts`, `./src/game/scenes/post.ts`, `./src/content/recipes.ts`, `./src/world/recipes.ts`, `./src/content/gifts.ts`, `./src/world/gifts.ts`, `./src/content/avatarCatalog.ts`: keep playable; wire mural fill on existing discoveries; no Coast content.
21. **School** *(create cohort)*:
   * `./src/game/scenes/school.ts` *(create)*
   * `./src/content/schoolActivities.ts` *(create)* — board draw surface, lockers, lab foam mixes as recipes/props
   * Register in `./src/game/createGame.ts`, `./src/world/types.ts` / pack manifest, `./src/ui/shell.ts`, `./src/main.ts`
   * Tests: `./tests/e2e/school.spec.ts` *(create)*, unit hooks in recipes/secrets as needed
22. **Care hub** *(create cohort — layout blocked on Open Question)*:
   * `./src/game/scenes/care.ts` *(create)*
   * `./src/content/careActivities.ts` *(create)* — clinic + pet wing props once topology decided
   * Same registration path as school
   * Tests: `./tests/e2e/care.spec.ts` *(create)*
23. **Characters / drawer / creator** — `./src/characters/characters.ts`, `./src/characters/creator.ts`, `./src/characters/drawer.ts`, `./src/characters/characterArt.ts`, `./src/characters/sceneCharacters.ts`, `./src/game/drop.ts`, `./src/game/gesture.ts`, `./src/world/interactions.ts`: ensure drawer travel across new buildings; single-primary gesture unless multitouch Open Question flips.
24. **Parental** — `./src/ui/shell.ts`, `./src/ui/styles.css`, `./src/ui/touchAction.ts`: number-words lock; advance-day; factory wipe ≠ restore; diagnostic payload entry.
25. **Mural UI** — extend `./src/game/scenes/post.ts` or `./src/ui/shell.ts` + small module `./src/world/mural.ts` *(create)* for silhouette state; tests `./tests/unit/mural.test.ts` *(create)*, e2e discovery updated.
26. **Docs** — `./README.md`, `./ASSETS.md`, `./AGENTS.md` (pack wave note only), `./docs/superpowers/specs/2026-12-14-drugas-life-world-design.md` *(supersede or point to published design when finalized)*: player-facing City pack description.
27. **Release e2e** — `./tests/e2e/navigation.spec.ts`, `./tests/e2e/release.spec.ts`, `./tests/e2e/post.spec.ts`, `./tests/e2e/creator.spec.ts`, `./tests/e2e/characters.spec.ts`: map includes school/care when enabled; Coast absent.

### Wave 1c — Unity consume City contracts (after lab green)

28. **Domain mirror** — `./unity/DrugasLifeWorld/Assets/Scripts/Domain/WorldState.cs`, `Placement.cs`, `Persistence.cs`, `Interactions.cs`, `DropRules.cs`, `Recipes.cs`, `Characters.cs`, `WorldJson.cs`, `WorldFixtures.cs`, `WorldStore.cs`: pack-aware building ids; restore keep-set; mural flags.
29. **Fixtures resources** — `./unity/DrugasLifeWorld/Assets/Resources/Fixtures/*.json`, `Geometry.json`, `StyleTokens.json`: copy from `shared/` after lab gates.
30. **Presentation** — `ApartmentSceneBuilder.cs` (six rooms), `MarketSceneBuilder.cs`, `ShellController.cs`, `ShellUi.cs`, `MapView.cs`, `PlayableSceneController.cs`, `BuildingSceneView.cs`, `GestureController.cs`, `DropController.cs`, plus new `SchoolSceneBuilder.cs` / `CareSceneBuilder.cs` *(create)* when lab scenes exist.
31. **EditMode tests** — extend existing EditMode domain tests under `./unity/DrugasLifeWorld/Assets/Tests/`; add restore/mural fixture cases.
32. **Scaffold note** — `./unity/DrugasLifeWorld/SCAFFOLD.md`: City pack only until Wave 2.

### Wave 2 — Coast pack (later; contract stubs only in Wave 0)

33. Enable `shared/packs/coast.json`; create `./src/game/scenes/beach.ts`, `./src/game/scenes/waterpark.ts`, content modules, shell map tiles, Unity builders, fixtures, e2e — **after** Wave 1 CUJs green.

### Wave 3 — Countryside pack (later)

34. Enable `shared/packs/countryside.json`; farm/village/cave scenes; `./src/world/shelf.ts` *(create)* community shelf densify-only; Unity mirrors; **no adjacency gates**.

### Explicitly untouched in Wave 0–1

* Coast/Countryside full catalogs, mine floors beyond stub ids, multitouch-5 rewrite (`gesture.ts` / `GestureController.cs`) until Open Question says so.
* Farm energy/gold systems (non-goals).
* Deleting the Phaser lab.

### Implementation order gate

| Step | Depends on author decision |
| --- | --- |
| Schema bump + fixture regen | Existing saves: hard-cut vs migrate |
| Care hub scene | Care hub topology |
| Gesture multitouch | Multitouch wave |
