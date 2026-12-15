# Three-PRD fusion — dollhouse packs (City → Coast → Countryside)

* **Author:** Guilheeeeeeerme
* **Status:** Approved (Goldfish resolve applied 2026-12-15)
* **Date:** 2026-12-15
* **Components:** `shared/packs`, `src/world`, Phaser lab scenes/shell, Unity Domain/Presentation, Playwright e2e

--------------------------------------------------------------------------------

## Overview

This design covers the product direction for Drugas Life World after aligning three white-label product specs: two side-view dollhouse / life-play documents and one farm–craft–mine community document. The outcome is one **shared dollhouse runtime** (also called the dollhouse OS below): side-view 2.5D rooms, drag-first play, no score, no permanent fail — that can host **City**, **Coast**, and **Countryside** fantasies as **content packs** over time.

**Wave 1 City pack buildings:** home (`apartment`), market, salon, post, school, and care hub. Coast and Countryside packs follow under the same contracts. Farm seasons, community deliveries, mine toys, and friendship hearts appear as stage changes, prop density, and keepsakes — not as energy bars or gold-loss pass-out.

The Phaser lab may stay as a disposable harness for grammar and fixtures. Unity ship work continues only after shared world-state contracts exist for the pack model. Waves 0–1c stay gated on the verb inventory acceptance path and the contracts in this document; they are not a license to invent alternate schemas mid-build.

## The Problem

Today the repo ships a playable four-building dollhouse subset. Separately, three “MVP” specs describe a much larger world and, in one case, a different genre (top-down farm RPG with meters). Treating any of those specs as a single greenfield MVP, or averaging all three rulebooks into one binary, requires conflicting cameras and failure models and has no bounded content or QA scope.

Without a written cut, the team will either:

* rewrite toward a farm RPG and discard the tactile dollhouse loop players already have, or
* expand City, Coast, and Countryside at once and defer Unity parity and a coherent save model indefinitely.

The proposed solution is pack staging under one interaction model: finish City as the proof of the shared dollhouse runtime, then add Coast and Countryside as packs that add props and optional long-arc shelves without locking map doors or introducing fail meters.

### Source PRD key

| Label | Spec family | Used in this document as |
| --- | --- | --- |
| PRD A | Dollhouse life-sim 2.5D | City secrets / dense life-play |
| PRD B | Kids dollhouse multi-neighborhood | Packs, parental gate, icon-first |
| PRD C | Farm / craft / mines / community | Countryside fantasies as packs/toys, not a second fail economy |

Full mapping: [`docs/egm/prd_intake_comparison.md`](../egm/prd_intake_comparison.md).

## Goals

* **G1 — Session pretend:** A child can dress a character, move the cast, cook or rearrange a room, and leave/resume later using icons only, with no fail screen.
* **G2 — One drag grammar:** Side-view rooms use the same verbs everywhere planned packs will land (drag, open container, equip, eat, tap-to-toggle, radial expression/action), including future farm plots and mine lanes as rooms. **Drag grammar** = that shared verb set.
* **G3 — Pack identity:** Product identity can host City, then Coast, then Countryside under that grammar; Wave 1 is shippable without Coast or Countryside content.
* **G4 — Soft long-arc without gates:** Post gifts and a small discovery mural exist in City; community delivery shelf arrives with Countryside. Progress adds props / under-construction sets; it does not lock adjacency.
* **G5 — Restore contract:** Restore keeps player-placed decor, custom characters, claimed gifts, audio preference, and discovery (`secrets`) / later shelf progress; resets **preplaced, non-player-created scene props** (and their default room inventories). See restore matrix below.
* **G6 — Zero-fail economy:** No energy/health bars, gold-loss pass-out, or skill sheets as load-bearing play. Player-fired day/season stamps only.
* **G7 — Parental text boundary:** Written UI on the play surface is forbidden. Adult-facing parental **entry** (number-words challenge) and panels behind that lock may use text. Ordinary pretend must complete without required visible instructional text.
* **G8 — Contract-first dual-track:** Numeric budgets and a versioned world-state model exist before full dual-track content authoring; Unity promotion waits on shared fixtures/contracts.
* **G9 — Debuggable saves:** Local-only diagnostics (no personal identifiers) for save outcomes, drop-reject reasons, and unlock projections from the single discovery authority — not score metrics. Off-device diagnostics require a later privacy review.

## Non-Goals

* Shipping 100% of all three PRD rulebooks, cameras, and fail models in one release.
* Top-down grid + hotbar as the primary control scheme.
* Day-one full crop tables, 120 mine floors, full catalog unions, 20–28 NPCs, or five-simultaneous-touch input as Wave 1 requirements.
* Pedestal or secret progress that hard-gates map travel.
* Accounts, multiplayer, PvP, ad-driven live ops.
* Replacing the current City substrate as Wave 0 default (extend until a migration spike proves a break is required; author review after that spike).
* Parallel full-content authoring on Phaser and Unity before shared contracts exist.
* Optional “soft energy” meters for farm feel in Wave 1–2.

## Decisions (resolved)

| Topic | Decision (2026-12-15) |
| --- | --- |
| City home footprint | Six rooms on two floors: `living`, `kitchen`, `garden`, `bedroom_main`, `bedroom_kids`, `bathroom`. Elevator is a navigation prop, not a seventh room. |
| Home building id | Canonical runtime/save id remains `apartment`. Display copy is “Home”. No alias. |
| Wave 1 mural | Four existing discoveries only (`safe`, `market`, `salon`, `combo`). Garden plant is **out** of Wave 1 mural. |
| Pack registry | `shared/packs/*.json` manifests + schema as **shared ID + fixture metadata**; scene behavior stays code-owned. |
| Multitouch | Deferred past Wave 1–2. Wave 1 baseline = single-primary pointer. Reopen only after a named pack/perf review. |
| Existing saves | **Migrate:** extend schema then bump `schemaVersion`. Preserve creative work across bumps. Hard-cut wipe only if a migration spike fails and author re-approves. |
| Care hub topology | Building `care`, one floor, three rooms: `lobby` → `clinic` (human) and `vet` (pet wing). |
| Parental challenge vs G7 | Number-words challenge is adult gate text (exempt). Play HUD stays icon-first. |
| Mural UI owner | Shell chrome (`./src/ui/shell.ts`); silhouette state is a **projection of `WorldState.secrets`**, not a parallel registry. |
| Verb inventory path | Publish as `docs/designs/dollhouse-verb-inventory.md` before new runtime verbs. |

## Open Questions

*None blocking Wave 0 contract work or care/school layout.* Reopen multitouch or hard-cut only via the decision criteria above.

--------------------------------------------------------------------------------

## Critical User Journeys (CUJs)

### CUJ 1: First pretend session (City)

* **Given:** Fresh or restored City save; sound preference known; no parental panel open.
* **When:** Player opens map, enters home (`apartment`), pulls a character from the drawer, drags food or clothes, cooks or equips, leaves to map and returns later.
* **Then:** The pretend loop is completable without required visible instructional text; world positions and worn items persist; no fail screen; any written UI is confined to the parental area.

### CUJ 2: Soft discovery without lockout

* **Given:** City pack with mural silhouettes bound to the four `DISCOVERIES` keys.
* **When:** Player finds a secret through object play (not a text quest log).
* **Then:** Corresponding mural silhouette fills from `secrets`; reward props appear in-world; every City building remains enterable whether or not the secret is found.

### CUJ 3: Post gift claim

* **Given:** A gift is available (local calendar or parental advance-day offset).
* **When:** Player uses the post lever/box flow and claims the item.
* **Then:** Gift is held in save as claimed; restore keeps claimed gifts; map gift cue clears for that gift.

### CUJ 4: Restore keeps creative work

* **Given:** Player-placed decor, custom characters, claimed gifts, audio preference, and at least one discovery unlock exist.
* **When:** Player confirms Restore.
* **Then:** Preplaced non-player scene props reset; custom characters, player decor, claimed gifts, audio preference, and discovery/shelf progress remain; confirmation is completable with icons (supporting text only behind parental if needed).

### CUJ 5: Parental settings only

* **Given:** Child play surface is icon-first.
* **When:** Adult completes the number-words challenge and changes audio, advance-day, or factory wipe.
* **Then:** Play HUD never requires reading those screens; factory wipe is double-confirmed and distinct from Restore.

### CUJ 6: Pack boundary (Wave 1 ship)

* **Given:** Only the `city` pack is enabled in the build under test.
* **When:** Player explores the hub map.
* **Then:** Only City buildings appear and are playable; Coast/Countryside buildings are absent (not shown as disabled deep links); no broken deep links to unshipped packs.

### CUJ 7 (later pack): Countryside shelf densifies, does not lock

* **Given:** Countryside pack installed; community shelf incomplete.
* **When:** Player delivers items to shelf slots or ignores them.
* **Then:** Rooms stay reachable; completed slots only add props / finish under-construction sets; no bridge/mine hard-gate.

## Technical Plan (Architecture)

### Spine and packs

The runtime is a **shared dollhouse runtime** (dollhouse OS): one world-state document, one drag/drop/container/equip/cook pipeline, side-view rooms. **Content packs** contribute building/room IDs and fixture references via manifests. Catalogs, secrets, gifts, and scene behavior remain registered in domain/content code for Wave 1; a generalized pack plugin loader is deferred until Coast demonstrates need.

| Pack ID | Wave | Buildings / stages (intent) |
| --- | --- | --- |
| `city` | 1 | Home (`apartment`: six rooms + elevator prop), market, salon, school, care (`lobby`/`clinic`/`vet`), post + mural |
| `coast` | 2 | Beach house, water park / pier |
| `countryside` | 3 | Farm, village + community shelf, cave room (mine floors later) |

Wave 1 enables only `city`. Hub map lists only enabled packs’ buildings. Deep links from rewards never point at disabled packs.

**Pack / save boundary:** Persistence validates structural integrity and known IDs independently of presentation enablement. Disabling a pack hides navigation, rewards, and deep links but **preserves** that pack’s saved data for re-enablement or rollback. Do not reject an entire save solely because a building’s pack flag is currently off.

### City Wave 1 budget table (provisional)

| Budget | Wave 1 limit | Measurement / degrade |
| --- | --- | --- |
| Interactive props per loaded room | 48 | Unit fixture + room load assertion |
| Concurrent drags | 1 | Single-primary; ignore additional pointers (existing gesture behavior) |
| Catalog SKUs (decor + avatar + props, City) | ≤ current catalog + school/care cohort only | Count in content modules; no Coast/Countryside SKUs |
| Save envelope size | 512 KiB compressed JSON warning; 1 MiB hard fail | Persistence outcome `validation_fail` |
| Install / download (lab web) | No new large asset packs in Wave 1 beyond City art | Bundle size check in release notes |
| Loaded buildings | Active building + map hub; unload off-screen building scenes | Scene dispose when leaving building |

### Extend current City substrate (Wave 0–1)

Keep today’s lab verbs and four buildings as the seed of `city`:

* Domain today: `src/world/*`, `src/characters/*`, `src/content/*`, Phaser scenes, HTML shell.
* Shared today: `shared/fixtures`, `shared/geometry.json`, `shared/style-tokens.json`.
* Gaps vs Goals: restore does not keep decor/discoveries; `BuildingId` is a closed four-value union; gesture is single primary pointer; save path returns boolean / silent fallback without parental diagnostics; drop-reject reasons are not surfaced.

Wave 0 work is contract work, not Coast art:

1. Freeze **verb inventory** at `docs/designs/dollhouse-verb-inventory.md` (name → gesture → feedback → never-fail rule). No new runtime verb until that note is accepted.
2. Versioned **world-state envelope** with explicit save/load outcomes: `ok`, `recovered_backup`, `migrated`, `schema_reject`, `validation_fail`, `write_failed`, `reset_initial`.
3. **Restore policy** matching G5 and the restore matrix below.
4. **Pack manifests:** `shared/packs/pack.schema.json` plus `city.json` (enabled). Coast/Countryside stubs live as **test fixtures** for disabled-pack behavior; shipping empty production stubs in Wave 0 is optional and not required for City.
5. Widen domain types so buildings are pack-scoped (validated against manifests for known IDs; enablement filters presentation only). Decor keys become `(buildingId, roomId)` (or building-nested maps) to avoid cross-building room-id collisions.
6. City building/room **ID freeze:** `apartment` + six home rooms + `care`/`lobby`/`clinic`/`vet` + existing market/salon/post ids + school room ids when school cohort lands.
7. Budgets per table above.

Default path is **migrate then bump `schemaVersion`**. Schema replacement (hard-cut) only after a failed migration spike and author re-approval.

### Home floor navigation

Smallest shared model:

* An **active floor band** contains a horizontal room sequence.
* **Elevator** switches the active band; room IDs stay stable across bands and persistence.
* Room focus and current-room navigation apply only within the active band.
* Characters, items, and drop zones resolve in the active band’s coordinates.
* Geometry authority: `shared/geometry.json` lists room order, band index, width/height, elevator hit targets and destination band/room.

Floor bands for home: **band 0** = `living`, `kitchen`, `garden`; **band 1** = `bedroom_main`, `bedroom_kids`, `bathroom`.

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
  (prove CUJs) (headless fixture consumer early;
                full presentation after lab gates pass)
```

* Lab first for grammar and City CUJs (`typecheck`, unit, e2e, `build`).
* As each Wave 0 contract stabilizes, run the **same golden fixtures** in a thin headless Unity domain/fixture consumer (no City scene duplication yet).
* Full Unity presentation consumes `shared/` only after lab gates pass.
* Per AGENTS.md: do not delete the Phaser lab while Unity ship is incomplete.

### Progression modules

Two optional surfaces with different gestures:

* **Mural** — discovery through object play; Wave 1 = four existing discoveries. UI projects `WorldState.secrets` / `DISCOVERIES`. No parallel mural-progress fields.
* **Community shelf** — drag-to-slot deliveries; Wave 3 only. State fields added in Wave 3. Mutates room inventories / under-construction props only. **Never** removes map adjacency.

#### Wave 1 mural contract

| Key | Stable id (`DISCOVERIES`) | Trigger (summary) | In Wave 1 mural |
| --- | --- | --- | --- |
| `safe` | `apartment-secret-safe` | Safe/key object play in home | yes |
| `market` | `market-secret-compartment` | Market sequence / compartment | yes |
| `salon` | `salon-secret-gala` | Salon gala outfit play | yes |
| `combo` | `secret-controller-pizza` | Controller + pizza combo | yes |

Garden plant hooks are **not** Wave 1 mural members.

Post gifts remain a third optional recurring gift cadence (already in City). No mastery/XP sheet.

### Time and social

* **Time:** Default session uses automatic day/night stage lighting that does not consume resources. Season/crop/NPC schedule changes fire only from player props (sleep, morning TV, festival ticket) or the adult advance-day control.
* **Social:** In-play = character reactions on gifts/proximity. Names and taste lists only behind parental lock.

### Restore matrix (Wave 1)

| Category | Restore | Factory wipe |
| --- | --- | --- |
| Preplaced non-player scene props / default inventories | Reset to pack fixtures | Cleared → initial |
| Player-placed decor | Keep | Wipe |
| Interactive decor that also writes props | Keep decor + linked player props; reset native-only props | Wipe |
| Container / surface contents | Keep player-moved; reset native contents | Wipe |
| Equipped / held items | Keep | Wipe |
| Claimed gifts (including placed) | Keep; reconcile missing gift items | Wipe |
| Custom characters | Keep | Wipe |
| `secrets` / mural projection | Keep | Wipe |
| Shelf progress | n/a until Wave 3 | Wipe when present |
| Audio preference | Keep | Keep (settings) unless wipe includes settings — Wave 1: **keep** |
| Pack-disabled building data | Preserve inert | Wipe |

Restore ≠ recovery from corrupt save (see data flow).

### Data flow (session + boot)

```mermaid
flowchart LR
  boot[Startup] --> load[Load primary]
  load --> validate[Validate / migrate candidate]
  validate -->|ok or migrated| promote[Atomic promote]
  validate -->|fail| backup[Try backup last-good]
  backup -->|fail| quarantine[Quarantine + icon recovery UI]
  input[Pointer / touch] --> gesture[Gesture layer]
  gesture --> drop[Drop / equip / cook rules]
  drop --> world[WorldState]
  world --> persist[Versioned save envelope]
  persist --> lastGood[Never overwrite last-good with reject]
  world --> view[Phaser or Unity view]
  packs[Pack manifests] --> world
  secrets[secrets / gifts] --> world
  restoreBtn[Restore confirm] --> world
```

Primary + backup paths already exist in lab persistence; Wave 0 must expose outcomes and never replace last-good with a rejected candidate.

### Pack manifest sketch (City)

```json
{
  "packId": "city",
  "schemaVersion": 1,
  "enabled": true,
  "buildings": [
    { "id": "apartment", "rooms": ["living", "kitchen", "garden", "bedroom_main", "bedroom_kids", "bathroom"] },
    { "id": "market", "rooms": ["shop"] },
    { "id": "salon", "rooms": ["style"] },
    { "id": "post", "rooms": ["counter"] },
    { "id": "school", "rooms": ["classroom", "lockers", "lab"] },
    { "id": "care", "rooms": ["lobby", "clinic", "vet"] }
  ],
  "fixtures": ["initial-world", "after-sandwich", "after-restore-keeps-decor"]
}
```

Exact room lists for market/salon/post remain those already in the lab; table above is illustrative where current ids differ — freeze from existing code during Wave 0.

### Diagnostics (local-only)

Payload fields (parental-gated view): `saveOutcome`, `screen`, `schemaVersion`, `dropRejectReason` (nullable), `unlockProjection` (booleans for the four discovery keys). Emission from domain/persistence paths; shell only displays. No transport off-device in Wave 1.

### Day clock / wipe APIs (domain)

* Replace wall-clock gift gating with a **player-fired day offset** (parental advance-day mutates offset; toys may also advance).
* Factory wipe = explicit domain operation clearing per restore matrix “Factory wipe” column, distinct from Restore and from load recovery.

### Explicit non-architecture

* No top-down farm grid as primary space.
* No energy/gold fail simulation loop.
* No remote live-ops requirement for Wave 1 (local calendar + parental advance covers scheduling).
* Five-simultaneous-touch input is not in Wave 1–2 architecture; single-primary remains the baseline.

## Risks & Mitigations

| Risk | Trigger | Impact | Mitigation | Validation |
| --- | --- | --- | --- | --- |
| Save corruption / quota | Interrupted write, full storage | Loss of creative world | Primary + backup; never overwrite last-good; quarantine rejects; icon recovery | Fault fixtures; outcomes asserted |
| Pack disable / rollback | Enablement flag flipped after play | Accidental wipe if validity tied to flags | Validate independently of enablement; preserve inert slices | Unit: disabled pack with saved content still loads |
| Destructive Restore confusion | Player expects factory wipe | Creative loss or leftover clutter | Matrix + distinct CUJs + double-confirm wipe | E2E restore vs wipe |
| Content growth unbounded | Catalog/prop sprawl | Perf / dual-track blowout | Wave 1 budget table; unload off-screen buildings | Budget assertions before Wave 1c |
| Dual-track drift | Late Unity-only port | Large parity backlog | Headless Unity fixture consumer from Wave 0 | Same golden fixtures TS + C# |
| Children’s data exposure | Diagnostics leave device | Privacy incident | Local-only Wave 1; no PII fields; parental gate on view | Privacy assertions in unit/parental tests |
| Two-floor navigation bugs | Elevator without shared model | Unreachable drops / broken focus | Home floor navigation contract + geometry table first | E2E elevator + drop on both bands |
| Schema migration failure | Incompatible envelope | Forced wipe pressure | Migrate-first policy; spike before hard-cut | Migration fixtures; author gate for wipe |

## Alternatives Considered

### Alternative: Literal sum of all three PRD rulebooks (dual spines)

* **Pros:** Appears to cover every line of the three specs; one marketing sentence covers farm RPG and dollhouse.
* **Cons:** Two cameras and two fail models; textless play fights gold/skill HUD; content and QA unbounded.
* **Reason for Rejection:** Not one shippable game under a single interaction model. See Goldfish review and [`docs/egm/fusion_working_hypothesis.md`](../egm/fusion_working_hypothesis.md).

### Alternative: Farm-RPG spine with dollhouse cosmetics

* **Pros:** Matches PRD C’s meters, seasons, and community center fantasy directly.
* **Cons:** Discards zero-fail drag contract and most reusable Phaser/Unity dollhouse domain, scenes, and fixtures.
* **Reason for Rejection:** Rejected as default spine. Reopen only if the dollhouse-spine decision is overturned.

### Alternative: Ignore the farm-RPG PRD

* **Pros:** Smaller scope; stay in pure dollhouse family.
* **Cons:** Violates fusion requirement to include Countryside fantasies.
* **Reason for Rejection:** Fusion must include Countryside fantasies as packs/toys, not as a second OS.

### Alternative: Keep the four-building map forever; only patch

* **Pros:** Least schema churn; shortest near-term ship path.
* **Cons:** No room for Coast/Countryside packs or care/school without a pack model.
* **Reason for Rejection:** Three fantasy families need pack room; schema break allowed when migration cannot extend.

### Alternative: Continuous three-district day-one ship

* **Pros:** Map looks complete in one release.
* **Cons:** Unbounded props, dual-track rewrite, weak save diagnostics; City grammar unfinished.
* **Reason for Rejection:** Pack staging — City proves the runtime; Coast and Countryside follow as packs.

### Alternative: Optional soft energy / day-pressure meters on dollhouse

* **Pros:** May feel more “farm-like” to PRD C readers.
* **Cons:** Meter creep; fights G6 zero-fail.
* **Reason for Rejection:** Rejected for Wave 1–2. Prefer player-fired stamps and prop density. Reopen only with a written “never gates drag” policy and a defined playtest artifact.

### Alternative: Two apps (dollhouse + farm)

* **Pros:** Clear genre split; no spine fight inside one binary.
* **Cons:** Splits the one-combined-game goal; doubles live surface area.
* **Reason for Rejection:** One combined game is required. Remains a fallback if pack composition fails a named product review.

### Alternative: Replace current substrate as Wave 0 default

* **Pros:** Avoids compatibility constraints from the current schema.
* **Cons:** Discards a working drag loop and e2e harness before City proof.
* **Reason for Rejection:** Extend City until a migration spike proves a break; replace schema only when required, not as the first move.

## Detailed Implementation

Ordered work. No production code in this document — schemas and file lists only. **Wave 0 may start.** Verb inventory note must be accepted before new runtime verbs. School/care **activity mini-specs** (recipes, capacities, rejection cases) are required before those create-cohorts land; topology for care is decided above. Waves 2–3 below are **unapproved roadmap placeholders**, not readiness-reviewed plans.

### Wave 0 — Contracts (lab first)

Wave 0 must leave typecheck, unit, and existing e2e green: either keep a three-room runtime adapter until Wave 1a, or land an atomic six-room vertical slice with matching scenes in the same checkpoint.

1. **Document verb inventory** — create `docs/designs/dollhouse-verb-inventory.md`: each verb → gesture → feedback → never-fail rule. No new runtime verb file until accepted.
2. **Pack manifest schema** under `shared/packs/` (create):
   * `shared/packs/pack.schema.json` *(create)* — pack id, building ids, room ids, enabled flag, fixture refs; uniqueness/reference rules.
   * `shared/packs/city.json` *(create)* — Wave 1 buildings/rooms including six home rooms + elevator linkage metadata.
   * Disabled-pack behavior covered by **test fixtures** (Coast/Countryside stubs optional).
3. **Widen world types** — `./src/world/types.ts`: pack-scoped building ids from manifests; composite decor keys; **do not** add parallel mural-progress, shelf, season, or restore-policy-version fields in Wave 0. Shelf/season land with their waves.
4. **Persistence** — `./src/world/persistence.ts`: migrate then bump `schemaVersion`; expose save/load outcome enum; validate structure independently of enablement; preserve last-good; quarantine rejects.
5. **Restore** — `./src/world/restore.ts`: implement restore matrix; keep `secrets` (mural projection); reconcile claimed gifts.
6. **Store / fixtures bridge** — `./src/world/store.ts`, `./src/world/fixtures.ts`, `./src/world/initial.ts`: initial world from `city` pack; six-room home ids frozen (`apartment`).
7. **Diagnostics** — domain emission of diagnostic payload fields; parental **view** hooks in `./src/ui/shell.ts` (panel may land in 1b).
8. **Golden fixtures** — regenerate `./shared/fixtures/initial-world.json`, `./shared/fixtures/after-sandwich.json`; add `./shared/fixtures/after-restore-keeps-decor.json` *(create)*. Run `npm run dump-fixtures`.
9. **Geometry / tokens** — `./shared/geometry.json`, `./shared/style-tokens.json`, `./src/style/tokens.ts`: room widths/heights, floor bands, elevator hit targets.
10. **Headless Unity fixture consumer (thin)** — EditMode or equivalent reads shared fixtures for domain parity as contracts stabilize (no full City presentation yet).
11. **Tests (Wave 0)** — `./tests/unit/persistence.test.ts`, `./tests/unit/fixtures.test.ts`, `./tests/unit/decor.test.ts` *(extend)*, `./tests/tools/dump-fixtures.test.ts`: outcomes, restore matrix cases, disabled-pack data preserved, drop-reject + unlock projection fields.

### Wave 1a — Six-room home (`apartment` display Home)

12. **Building id** — Keep `apartment` everywhere in manifest, save, scenes, Unity. Display label “Home” in shell/map only.
13. **Home rooms** — `./src/decor/editor.ts` (`apartmentRooms`): `living`, `kitchen`, `garden`, `bedroom_main`, `bedroom_kids`, `bathroom` + elevator navigation prop between floor bands.
14. **Home scene** — `./src/game/scenes/apartment.ts`: paint six rooms, elevator zones, garden props; update surfaces/drop zones per geometry table.
15. **Home activities / secrets** — `./src/content/activities.ts`, `./src/world/secrets.ts`, `./src/world/initial.ts`: relocate safe/key/pot to new room ids; **no** garden plant mural hooks in Wave 1.
16. **Decor** — `./src/decor/panel.ts`, `./src/content/decorCatalog.ts`, `./src/game/scenes/decorArt.ts`: room picker lists six rooms; **keep existing decor catalog unchanged in Wave 1a**; defer expansion to later packs.
17. **Art helpers** — `./src/game/scenes/layout.ts`, `./src/game/scenes/activityArt.ts`, `./src/game/itemArt.ts`: elevator, garden, multi-floor scroll bounds; layout gains floor/band.
18. **Camera** — `./src/game/camera.ts`, `./src/game/createGame.ts`: horizontal scroll within active band; elevator switches band.
19. **Map / shell chrome** — `./src/ui/shell.ts`, `./src/ui/styles.css`: map tile for City home; neighborhood title art for the home building.
20. **Icon-first audit (start)** — Remove or relocate required visible instructional/status text on play surface (`main.ts`, room-name nav chrome, shell play strings); keep assistive names.
21. **E2E / unit** — `./tests/e2e/apartment.spec.ts`, `./tests/e2e/drag.spec.ts`, `./tests/e2e/first-playable.spec.ts`, `./tests/e2e/discovery.spec.ts`, `./tests/unit/secrets.test.ts`, `./tests/unit/drop.test.ts`: update selectors/room ids; sandwich loop via kitchen; elevator band coverage.

### Wave 1b — City pack completion (existing buildings + school + care)

22. **Market / salon / post** — `./src/game/scenes/market.ts`, `./src/game/scenes/salon.ts`, `./src/game/scenes/post.ts`, `./src/content/recipes.ts`, `./src/world/recipes.ts`, `./src/content/gifts.ts`, `./src/world/gifts.ts`, `./src/content/avatarCatalog.ts`: keep playable; mural fill from `secrets`; wire gifts to day-offset API; no Coast content.
23. **School** *(create cohort — requires school activity mini-spec first)*:
   * `./src/game/scenes/school.ts` *(create)*
   * `./src/content/schoolActivities.ts` *(create)* — board draw, lockers, lab foam mixes
   * Register in `./src/game/createGame.ts`, types/manifest, `./src/ui/shell.ts`, `./src/main.ts`
   * Tests: `./tests/e2e/school.spec.ts` *(create)*
24. **Care hub** *(create cohort — topology decided: lobby/clinic/vet)*:
   * `./src/game/scenes/care.ts` *(create)*
   * `./src/content/careActivities.ts` *(create)* — after care activity mini-spec
   * Same registration path as school
   * Tests: `./tests/e2e/care.spec.ts` *(create)*
25. **Characters / drawer / creator** — `./src/characters/characters.ts`, `./src/characters/creator.ts`, `./src/characters/drawer.ts`, `./src/characters/characterArt.ts`, `./src/characters/sceneCharacters.ts`, `./src/game/drop.ts`, `./src/game/gesture.ts`, `./src/world/interactions.ts`: drawer travel across new buildings; **single-primary gesture** (no multitouch rewrite).
26. **Parental** — `./src/ui/shell.ts`, `./src/ui/styles.css`, `./src/ui/touchAction.ts`: number-words lock; advance-day → day-offset API; factory wipe ≠ restore; diagnostic payload view.
27. **Mural UI** — `./src/ui/shell.ts` projects silhouettes from `WorldState.secrets`; tests in `./tests/unit/secrets.test.ts` / e2e discovery (no parallel `mural.ts` registry).
28. **Icon-first audit (finish)** — CUJ 1/4/5 playable without instructional play-surface text.
29. **Docs** — `./README.md`, `./ASSETS.md`, `./AGENTS.md` (pack wave note only), `./docs/superpowers/specs/2026-12-14-drugas-life-world-design.md` *(supersede or point here)*: player-facing City pack description.
30. **Release E2E** — `./tests/e2e/navigation.spec.ts`, `./tests/e2e/release.spec.ts`, `./tests/e2e/post.spec.ts`, `./tests/e2e/creator.spec.ts`, `./tests/e2e/characters.spec.ts`: map includes school/care; Coast absent.

### Wave 1c — Unity consume City contracts (after lab gates pass)

Gates: `npm run typecheck`, `npm run test:unit`, `npm run test:e2e`, `npm run build`, fixture compare, Wave 1 CUJs.

31. **Domain mirror** — `WorldState.cs`, `Placement.cs`, `Persistence.cs`, `Interactions.cs`, `DropRules.cs`, `Recipes.cs`, `Characters.cs`, `WorldJson.cs`, `WorldFixtures.cs`, `WorldStore.cs`, plus every manual With*/parse/serialize/validate/test helper that copies fields. Close PropState `mode`/`until` and Character `furnitureId` drift. Restore reconciles claimed gifts like TypeScript.
32. **Fixtures resources** — copy from `shared/` after lab gates.
33. **Presentation** — `ApartmentSceneBuilder.cs` (six rooms + elevator), `MarketSceneBuilder.cs`, `SalonSceneBuilder` / Post builders as required for City parity, `ShellController.cs`, `ShellUi.cs`, `MapView.cs`, `PlayableSceneController.cs`, `BuildingSceneView.cs`, `GestureController.cs`, `DropController.cs`, `Screen.cs`, `GeometryConfig.cs`, `GeometryData.cs`, `SceneCoordinates.cs`, `ItemPlacementGeometry.cs`, `CharacterDrawerView.cs`, `ProceduralRoomDrawer.cs`, plus `SchoolSceneBuilder.cs` / `CareSceneBuilder.cs` *(create)* when lab scenes exist.
34. **EditMode tests** — extend `./unity/DrugasLifeWorld/Assets/Tests/`; restore/secrets fixture cases; fixture round-trip.
35. **Scaffold note** — `./unity/DrugasLifeWorld/SCAFFOLD.md`: City pack only until Wave 2.

### Wave 2 — Coast pack (roadmap placeholder — not readiness-reviewed)

36. Separate design + readiness review before enablement. Expected cohort: enable `coast` manifest; beach/waterpark scenes; content modules; shell tiles; Unity builders; fixtures; E2E — **after** Wave 1 CUJs pass.

### Wave 3 — Countryside pack (roadmap placeholder — not readiness-reviewed)

37. Separate design + readiness review. Expected cohort: enable `countryside`; farm/village/cave; `./src/world/shelf.ts` community shelf (add shelf state here); Unity mirrors; **no adjacency gates**.

### Explicitly untouched in Wave 0–1

* Coast/Countryside full catalogs, mine floors beyond stub ids, five-touch rewrite (`gesture.ts` / `GestureController.cs`).
* Farm energy/gold systems (non-goals).
* Deleting the Phaser lab.

### Implementation order gate

| Step | Depends on |
| --- | --- |
| Schema bump + fixture regen | Migrate policy (decided); migration fixtures |
| New runtime verbs | `docs/designs/dollhouse-verb-inventory.md` accepted |
| Care hub scene | Care activity mini-spec (topology decided) |
| School scene | School activity mini-spec |
| Gesture multitouch | Explicit reopen after Wave 1–2 (default: do not) |
| Wave 1c presentation | Lab gates listed above |

## Non-Functional Requirements

* **Privacy:** Wave 1 diagnostics remain on device. No personal identifiers. Parental-gated view. Before any off-device diagnostics, define permitted fields and require a privacy review. Do not treat event naming alone as compliance.
* **Performance:** Enforce Wave 1 budget table before Coast/Countryside and before Wave 1c Unity City authoring. Baseline input = single-primary pointer.
* **Rollout / rollback:** Enable packs via manifest flags; preserve disabled-pack save data; migrate-first schema bumps; keep Phaser lab until Unity City parity exists.
* **Dual-track:** Lab proves CUJs and fixtures; headless Unity fixture parity early; Unity presentation consumes `shared/` only after lab gates pass.

## Verification Plan

* **Commands:** `npm run typecheck`, `npm run test:unit`, `npm run test:e2e`, `npm run build`, `npm run dump-fixtures`
* **Wave 0 cases:** migrate/load outcomes; last-good preservation; disabled pack with saved content loads; restore matrix fixture `after-restore-keeps-decor`; diagnostic fields present; budget assertions where unit-testable
* **Wave 1 E2E:** pretend loop without instructional text; all four mural discoveries; post gift; restore keep-set; elevator both bands; pack boundary (Coast absent); school/care happy paths once mini-specs land
* **Unity:** EditMode domain + fixture round-trips; City scenes only until Wave 2

## Additional Resources

* [`docs/egm/concepts_brief.md`](../egm/concepts_brief.md)
* [`docs/egm/prd_intake_comparison.md`](../egm/prd_intake_comparison.md)
* [`docs/egm/fusion_working_hypothesis.md`](../egm/fusion_working_hypothesis.md)
* [`AGENTS.md`](../../AGENTS.md)
* [`docs/superpowers/specs/2026-12-14-drugas-life-world-design.md`](../superpowers/specs/2026-12-14-drugas-life-world-design.md)
* [`Dollhouse verb inventory`](dollhouse-verb-inventory.md)
* [`City activity mini-specs`](city-activity-mini-specs.md)

---

*Drafted with EGM · Resolve applied 2026-12-15*
