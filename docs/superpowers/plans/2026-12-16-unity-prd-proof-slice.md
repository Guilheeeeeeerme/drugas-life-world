# Unity PRD-proof playable slice — Implementation Plan

> **Status: DONE (2026-12-16).** All waves U0–U6 shipped and verified; handoff summary in the implementer report.

**Goal:** Ship a filmable ~15-minute Unity Play Mode session that proves PRD A/B/C under the dollhouse spine (dense City loop + Coast/Countryside stubs), fixing look + feel + pretend loop.

**Architecture:** Keep `Drugas.Domain` and `shared/` contracts from `dollhouse-pack-fusion.md`. Elevate Unity presentation (gesture juice, room density, camera/elevator, shell/map, SFX, stub scenes). Phaser lab only mirrors contract deltas in wave U6.

**Tech Stack:** Unity 6000.7 URP 2D, Input System UI, existing Presentation builders, `com.unity.pipeline` CLI, craft-game-floors craft bar.

**Spec:** [`docs/superpowers/specs/2026-12-16-unity-prd-proof-slice-design.md`](../specs/2026-12-16-unity-prd-proof-slice-design.md)

## Global Constraints

- Dollhouse spine only — no energy/gold fail meters, no top-down farm RPG camera.
- Unity-first; do not delete Phaser lab.
- Single-primary pointer through this milestone.
- Play surface icon-first; parental text only behind lock.
- Market/salon stay “good enough”; prioritize home + one of school/care + stubs.
- Commit only when the user explicitly asks.
- Always pass `--project-path` to `unity` commands for `unity/DrugasLifeWorld`.

## File map (primary)

| Area | Paths |
| --- | --- |
| Boot / shell | `Assets/Scenes/SampleScene.unity`, `Assets/Scripts/Presentation/ShellController.cs`, `ShellUi.cs`, `MapView.cs` |
| Feel | `GestureController.cs`, `DropController.cs`, `PlayableSceneController.cs`, `ScenePointerInput.cs` |
| Home | `ApartmentSceneBuilder.cs`, geometry consumers, drawer/character views |
| City loop | Post/mural shell hooks, school or care builders + content |
| Stubs | New Coast/Countryside builders + pack enablement + map tiles |
| Audio / parental | Shell parental panel, mixer/SFX hooks |
| Contracts | `shared/packs/*`, fixtures only if schema/content IDs change; lab mirror in U6 |
| Craft docs | `docs/superpowers/specs/…` (this slice), optional art bible note under `unity/DrugasLifeWorld/` or `docs/designs/` |

---

### Task 1: U0 — Baseline, art bible, reliable boot

**Files:**
- Modify: `Assets/Scenes/SampleScene.unity` (ensure `AppShell` + `ShellController` present)
- Create: `unity/DrugasLifeWorld/ART_BIBLE.md` (3-line style + palette hexes from `shared/style-tokens.json`)
- Test: `unity command editor.playmode start` then hierarchy has `AppShell` + `ShellCanvas`

**Interfaces:**
- Consumes: existing `ShellController.Awake` → `Initialize`
- Produces: documented baseline score notes in ART_BIBLE.md “Baseline” section

- [x] **Step 1:** Confirm clean git status or note dirty files; do not commit unless asked.
- [x] **Step 2:** Open `SampleScene`; verify hierarchy includes `AppShell` with `ShellController`; fix scene if Play Mode drops it.
- [x] **Step 3:** Write `ART_BIBLE.md` from current tokens (figure ink, prop ink, wall/floor hues, “side-view dollhouse / flat shapes / bold outlines”).
- [x] **Step 4:** Capture Game view baseline PNG under `Screenshots/u0-baseline.png`; note look/feel score 1–5 in ART_BIBLE.
- [x] **Step 5:** `unity command console status` — zero errors on Play enter/exit.

---

### Task 2: U1 — Gesture / drop juice + elevator camera

**Files:**
- Modify: `GestureController.cs`, `DropController.cs`, `PlayableSceneController.cs`, `ApartmentSceneBuilder.cs` (elevator zones), camera/band focus helpers
- Test: EditMode if present; Play Mode manual: drag accept hop, reject no-op, elevator switches band

**Interfaces:**
- Consumes: domain `resolveDrop` / placement rules
- Produces: visible accept/reject feedback; active floor band API used by home focus

- [x] **Step 1:** List current feedback gaps (no hop, no SFX hook, elevator instant cut).
- [x] **Step 2:** Add accept hop + scale ghost during drag; reject keeps prior world (no toast wall of text).
- [x] **Step 3:** Elevator: short transition; room focus only within active band (band0 living/kitchen/garden; band1 bedrooms/bath).
- [x] **Step 4:** Verify with `unity command capture game_view` before/after on home.
- [x] **Step 5:** Console zero errors.

---

### Task 3: U2 — Densify home look

**Files:**
- Modify: `ApartmentSceneBuilder.cs`, procedural drawers (`ProceduralRoomDrawer`, item/character drawers), `shared/geometry.json` only if hit targets must move
- Test: visual density vs U0 baseline; drawer portraits readable

**Interfaces:**
- Consumes: ART_BIBLE palette; geometry room bands
- Produces: home scenes that no longer read as empty pink boxes

- [x] **Step 1:** Inventory props per home room; target “busy dollhouse” not empty stage.
- [x] **Step 2:** Add/place surfaces, windows, rugs, key props per ART_BIBLE.
- [x] **Step 3:** Ensure drawer + at least one character silhouette is crisp at Game view size.
- [x] **Step 4:** Capture `Screenshots/u2-home.png`; update ART_BIBLE look score.

---

### Task 4: U3 — City loop (discovery, gift, school or care)

**Files:**
- Modify: shell mural projection from `secrets`, post gift flow, **either** `SchoolSceneBuilder` **or** `CareSceneBuilder` (+ content wiring)
- Modify: domain only if day-offset / gift APIs missing in Unity
- Test: Play checklist steps 5–6; one extra building fully usable

**Interfaces:**
- Consumes: `WorldState.secrets` / DISCOVERIES; gifts + day offset
- Produces: mural fill on discovery; claimable gift; playable school **or** care

- [x] **Step 1:** Pick school **or** care for depth (other can stay map stub if needed).
- [x] **Step 2:** Wire one discovery end-to-end → mural silhouette.
- [x] **Step 3:** Wire post gift claim with day-offset advance from parental later (temp cheat OK only behind parental).
- [x] **Step 4:** Implement chosen building activities enough for one clear toy loop.
- [x] **Step 5:** Manual Play pass of City loop steps 1–6.

---

### Task 5: U4 — Coast + Countryside stubs

**Files:**
- Create: Coast scene builder (1 room + 1 toy), Countryside/farm builder (plot toy + 1 shelf slot)
- Modify: `shared/packs/city.json` **or** enable stub packs carefully — prefer City-adjacent stub building IDs documented in pack manifest without claiming full Wave 2/3
- Modify: `MapView.cs` / shell registration
- Test: enter stub → interact once → exit; no broken deep links

**Interfaces:**
- Consumes: pack enablement + navigation
- Produces: two map entries that are real scenes, not grey “coming soon” only

- [x] **Step 1:** Define stub building/room IDs; document in pack manifest comments or design note.
- [x] **Step 2:** Build Coast stub with one drag/tap toy.
- [x] **Step 3:** Build Countryside stub with plant/water **toy** (no energy) + one shelf slot drag-to-slot.
- [x] **Step 4:** Map tiles + navigation; rewards never deep-link to missing content.
- [x] **Step 5:** Play path step 7 both stubs.

---

### Task 6: U5 — Parental, persistence smoke, film checklist

**Files:**
- Modify: `ShellController.cs` / shell UI parental, audio mixer hooks, wipe vs restore
- Test: lock → audio → advance-day → wipe confirm; kill Play / re-enter resume

**Interfaces:**
- Consumes: persistence primary/backup; restore matrix from fusion design
- Produces: parental-gated settings; save survives Play stop/start

- [x] **Step 1:** Number-words (or equivalent) lock; audio + advance-day behind it.
- [x] **Step 2:** Factory wipe ≠ Restore postconditions.
- [x] **Step 3:** Save/resume smoke via persistentDataPath.
- [x] **Step 4:** Run full 15-min checklist; capture `Screenshots/u5-checklist-*.png`.
- [x] **Step 5:** Confirm console error count 0 on path.

---

### Task 7: U6 — Contract mirror to shared/lab

**Files:**
- Modify: only if U1–U5 changed IDs/schema/fixtures — `shared/packs/*`, `shared/fixtures/*`, Phaser types/scenes as needed
- Test: `npm run typecheck`, `npm run test:unit` (and e2e if fixtures/selectors moved)

**Interfaces:**
- Consumes: final Unity ID/fixture set
- Produces: lab/shared parity for any contract delta

- [x] **Step 1:** Diff Unity content IDs vs `shared/` / lab.
- [x] **Step 2:** Update manifests/fixtures/geometry as required.
- [x] **Step 3:** Minimal lab compile/tests green.
- [x] **Step 4:** Mark milestone done in a short handoff note under `docs/superpowers/plans/` or update this plan’s status line.

---

## Verification (milestone)

```text
unity open unity/DrugasLifeWorld --until-ready
unity command editor.playmode start --project-path <proj>
# Manual / capture checklist § session proof
unity command console status --project-path <proj>
npm run typecheck && npm run test:unit   # after U6 if contracts changed
```

## Status / handoff

**DONE (2026-12-16):**
- U0: `AppShell → ShellCanvas` boots reliably; `ART_BIBLE.md` (palette + baseline 2/5 look/feel) + `Screenshots/u0-baseline.png`.
- U1: accept hop, drag ghost, silent reject resync, elevator fade+SFX, drawn elevator doors (`u1-home-band0.png`, `u1-home-band1.png`).
- U2: home densified (bookshelf/TV/rug/second window, garden bench+birdhouse, bedroom dresser, kids shelf/sun, bath towel shelf) — `u2-home.png`, look 3/5 (> U0 baseline).
- U3: safe discovery → mural projection (ShellUi.CreateMural from `WorldState.secrets`, tested); post gift claim via lever tap; care playable (bandage/treat hooks in DropController) — `u3-care.png`. Mural dots are procedural circle Images (font-independent); discovery state is the sole unlock authority (safe chain self-heals after wipe/restore — `unlockSafe` keys off `secrets`, pot tap recreates consumed keys; mirrored in lab `src/world/secrets.ts`).
- U4: Coast (beach-ball tap toy) + Countryside (farm-plot growth toy + shelf drop zone) stubs with builders, map tiles, materialize-on-first-interaction props — `u4-coast.png`, `u4-countryside.png`.
- U5: parental panel (prompt fails safe, audio+advance-day+wipe behind lock, wipe≠restore keeps sound), save/resume smoke across Play stop/start — `u5-checklist-map.png`, `u5-checklist-home.png`.
- U6: lab mirror for stub toys (`src/world/interactions.ts` beach-ball/farm-plot branches + unit test), disabled stub manifests `shared/packs/coast.json`/`countryside.json`, typecheck + unit green (103/103).
- Unity EditMode 42/42 after every wave; `unity command console status` → 0 errors on all Play paths.
- Contract delta for U6 was prop kinds only (no schema/fixture change); golden fixtures unchanged.
