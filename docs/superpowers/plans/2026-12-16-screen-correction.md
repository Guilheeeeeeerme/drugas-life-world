# Screen correction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every built shell screen readable in a 390×844 portrait Game view, then densify the City rooms so a person and the room’s job are obvious at a glance.

**Architecture:** Shell chrome stays on the building panel (`BuildingSceneView.ShellRoot`), which already hides with the screen. Remaining work is presentation: title and map composition, room identity, character scale, and the missing pause/settings/ended shell states. Domain rules and `shared/` contracts stay put unless a hit target has to move.

**Tech Stack:** Unity 6000.7.0f1, URP 2D, runtime uGUI in `Assets/Scripts/Presentation/`, `com.unity.pipeline` CLI. Captures are `capture game_view -- --source screen --width 390 --height 844` after `PlayModeWindow.SetCustomRenderingResolution(390, 844, "Phone")`.

**Prints (this WIP):** [`screens/`](2026-12-16-screen-correction/screens/)

## Global Constraints

- City-only content wave. Do not author Coast or Countryside content without a separate design review. Praia and Campo stay labeled stubs.
- Do not delete the Phaser lab. Change lab first only when a shared token, geometry value, or fixture changes.
- Portrait reference is `ShellUi` 390×844. A landscape Game view stretched into a 390×844 PNG is not a valid print.
- Play surface stays icon-first. Parental copy stays behind the Pais lock.
- Do not `console clear`. Compiler warnings (UAL0010/0013, CS0675, CS0618) are out of scope until they fail a build.
- Always pass `--project-path unity/DrugasLifeWorld`.

## What this WIP already fixed

- [x] Compile: `using UnityEngine.UI` in `MapView.cs`; `UnityEngine.Screen` in `ShellUi.SafeAreaLayout`; `Vector2.x` / `.y` in `PlayableSceneController` (domain `Point` stays `.X` / `.Y`).
- [x] Chrome leak: room nav, status text, and the Personagens bar are parented to `BuildingSceneView.ShellRoot`, so they hide with the building panel. Title and Map captures show zero Personagens labels. Each building shows exactly one.
- [x] `ShellNavigationTests` 8/8, including `Title_HidesBuildingChrome` and the sibling lookup for `BuildingScroll`.
- [x] Portrait prints of Title, Map, Apartment, Market, Salon, Post, School, Care, Coast, Countryside.

## File map

| Area | Paths |
| --- | --- |
| Shell | `ShellController.cs`, `ShellUi.cs`, `MapView.cs`, `BuildingSceneView.cs` |
| Rooms | `PlayableSceneController.cs`, `ApartmentSceneBuilder.cs`, market/salon/post/school/care builders |
| People | `CharacterDrawerView.cs`, `ProceduralAvatarDrawer.cs` |
| Stubs | Coast/Countryside builders — label only, no new props |
| Tests | `ShellNavigationTests.cs` |
| Prints | `docs/superpowers/plans/2026-12-16-screen-correction/screens/` |

---

### Task 1: Title reads as a title

**Files:** `ShellController.cs`, `ShellUi.cs`

Print: wordmark and Jogar are readable. The screen is still a cream field with two buttons. Pais sits in the corner with no lock affordance.

- [ ] **Step 1:** Add a failing edit-mode assertion that the title root contains the wordmark and Jogar, and that no `RoomNavigation` or Personagens text is active.
- [ ] **Step 2:** Give the wordmark a plate or mark so it is not floating type on empty paper. Keep Jogar as the only primary action.
- [ ] **Step 3:** Draw Pais as a locked control (glyph), not a second play button.
- [ ] **Step 4:** Boot a fresh save on Title. Resume an in-progress save on the saved screen, and show that distinction in the title (continuar vs jogar) only if the store already has a screen.
- [ ] **Step 5:** Recapture `screens/title.png` at 390×844 and confirm zero console errors.

### Task 2: Map scans as a neighborhood

**Files:** `MapView.cs`, `ShellUi.cs` mural

Print: all eight tiles fit and read. It is still a 2-column button list. The four dots above the list have no labels. Praia and Campo are in the hub during the City wave.

- [ ] **Step 1:** Keep the eight destinations, and lay City places (Home, Mercadinho, Salão, Correio, Escola, Cuidados) as a neighborhood cluster. Praia and Campo stay on the map as muted stubs with their current names, not new scenes.
- [ ] **Step 2:** Tie each discovery dot to a named City beat (safe, market, salon, combo) using the existing mural ids. No new Coast/Countryside beats.
- [ ] **Step 3:** Recapture `screens/map.png`. All six City names stay visible without scrolling. Stub names stay visible and look secondary.

### Task 3: A person is visible in every City room

**Files:** `PlayableSceneController.cs`, `ProceduralAvatarDrawer.cs`, `CharacterDrawerView.cs`

Prints: Apartment, Market, Salon, Post, School, and Care show furniture and no readable character. School has one speck. Personagens is a full-width bar, not a roster.

- [ ] **Step 1:** Place the active household figure in the open City room at a height that reads against the floor (about a third of the room panel). One figure is enough.
- [ ] **Step 2:** Open the Personagens bar into the existing drawer instead of leaving a dead mint strip. Close it when the building hides (already parented to `ShellRoot`).
- [ ] **Step 3:** Recapture apartment, market, salon, post, school, and care. Each frame shows one figure whose silhouette clears the floor line.

### Task 4: Home room matches its tab

**Files:** `ApartmentSceneBuilder.cs`, `PlayableSceneController.cs`

Print: the selected tab is Cozinha, and the drawing is a generic room (window, counter, rug, floating blocks). Sala and Jardim exist as tabs.

- [ ] **Step 1:** On the Cozinha tab, draw a counter, stove or table, and floor that read as a kitchen. Move the rug and sofa language to Sala.
- [ ] **Step 2:** Jardim gets ground and one or two outdoor shapes. Do not add a new room id.
- [ ] **Step 3:** Recapture `screens/apartment.png` on Cozinha, then Sala, and confirm the tab name matches the props.

### Task 5: City public rooms read their job

**Files:** market, salon, post, school, and care scene builders

- [ ] **Step 1: Market.** Break the brown slab so shelves, counter, and goods read as separate props. Recapture `screens/market.png`.
- [ ] **Step 2: Salon.** Keep the chair row. Separate the mirror from the window so they do not stack. Recapture `screens/salon.png`.
- [ ] **Step 3: Post.** Keep the counter. Add one mail slot or parcel on the counter so the room is a post office, not a purple cabinet. Recapture `screens/post.png`.
- [ ] **Step 4: School.** Keep the board and three desks. Seat the figure from Task 3 at a desk. Recapture `screens/school.png`.
- [ ] **Step 5: Care.** Give Recepção a desk that sits on the floor and a window that sits on the wall. Recapture `screens/care.png`. Clínica and Veterinário stay as tabs until this reception reads.

### Task 6: Stubs stay stubs

**Files:** Coast and Countryside builders, map tile styling only

Prints: Praia is sky, a blue band, and sand. Campo is a green wall, a table, and a brown floor. Both are allowed to stay thin.

- [ ] **Step 1:** Add a single “em breve” mark on each stub panel. Do not add props, rooms, or characters.
- [ ] **Step 2:** Recapture `screens/coast.png` and `screens/countryside.png`.

### Task 7: Shell states the scorecard still misses

**Files:** `ShellController.cs`, parental panel

There is no pause, no music/sfx mixer, and no ended state. The Pais panel is a “42” lock with sound, day, and wipe. That is not settings.

- [ ] **Step 1:** Pause from the building back stack: a panel with continuar and voltar ao mapa. No new fail meter.
- [ ] **Step 2:** Behind the Pais lock, add Music and SFX sliders that drive the existing mixer hooks. Leave the 42 gate as it is.
- [ ] **Step 3:** Do not add a win screen in this task. Note the gap and stop.

## Verification

```powershell
unity command --project-path unity/DrugasLifeWorld test run --mode editor --filter ShellNavigationTests --async-tests true
unity command --project-path unity/DrugasLifeWorld editor.playmode start
unity command --project-path unity/DrugasLifeWorld capture game_view -- --source screen --width 390 --height 844 --output-path <abs>
```

Set `PlayModeWindow.SetCustomRenderingResolution(390, 844, "Phone")` before Play. Turn `editor set_auto_tick` on for the session and back off afterward. Leave `runInBackground` as it was.
