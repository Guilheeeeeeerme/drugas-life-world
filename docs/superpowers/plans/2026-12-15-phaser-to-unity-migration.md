# Phaser → Unity Migration (keep vibe coding) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate Drugas Life World from Vite + Phaser (browser prototype) to a Unity URP 2D project that ships iOS/Android/PC, while keeping the Phaser repo as a fast HMR “vibe lab” for look and loop experiments.

**Architecture:** Split into three layers that stay in sync by contract, not by sharing a runtime: (1) **Domain** — pure world rules already in `src/world/*` / `src/characters/characters.ts` / `src/content/*`, ported 1:1 to C# with golden JSON fixtures from Vitest; (2) **Vibe lab** — existing Phaser + Playwright stack, never deleted, used for token/style/loop spikes under HMR; (3) **Ship client** — Unity 2D URP project linked to Unity Cloud org `4674300888584`, project `Drugas Life World` (`39e25230-e0a4-4c7a-9c47-e9ba843d590b`), rendering via procedural meshes/sprites driven by the same style-token JSON the Phaser drawers consume. Agents iterate visuals in Phaser first, then port only the proven draw recipes and geometry numbers into Unity.

**Tech Stack:** Existing: TypeScript, Phaser 3.90, Vite 8, Vitest, Playwright. New: Unity Editor (CLI `unity` 1.3.0+), URP 2D template, C# domain assembly, Unity Cloud org/project above, local git + Unity `.gitignore`. Optional later: Unity Gaming Services anonymous auth / Cloud Save when cloud-linked create succeeds.

## Global Constraints

- Keep the Phaser first-test loop playable in browser for the whole migration; do not freeze or delete the Vite app.
- Ship target platforms: Desktop + iOS + Android (modules on Editor install); WebGL is not the iteration target.
- Art stays procedural / code-drawn (no PNG avatar atlases) until a later art pass explicitly changes that; Unity uses Mesh/UI Graphics or Vector equivalents of Phaser Graphics recipes.
- Age band 12+ / “mocinha”; north-star mockups: `docs/designs/mockups/audience-12plus-after-bedroom.jpg`, `docs/designs/mockups/closest-animatable-girl-boy.jpg`.
- Design authority: `docs/designs/procedural-style-refactor.md` wins over `concepts_brief.md` on contradictions; clear remaining review blockers (Risks, token/CSS inventory, silhouette↔hit numbers) before style port to Unity.
- Unity Cloud: org `4674300888584`, cloud project name `Drugas Life World`, project GUID `39e25230-e0a4-4c7a-9c47-e9ba843d590b`, COPPA “primarily children” = No.
- Vibe-coding rule: any visual or loop experiment that would take >1 Unity Editor reopen cycle must be tried in Phaser HMR first; Unity only receives recipes that already pass Playwright first-playable (or an explicit Unity-only exception).
- Never hand-edit Unity `Packages/manifest.json`; use `unity-package-management` / Pipeline package commands.
- Do not consume human gates (Unity sign-in, Personal EULA / Editor terms, publish) without an explicit user yes in that session.

---

## File Structure

| Path | Responsibility |
| --- | --- |
| `src/world/*`, `src/characters/characters.ts`, `src/content/*`, `src/game/drop.ts` | Phaser-side domain + drop rules (source of truth until C# parity green) |
| `shared/style-tokens.json` (create) | Palette + stroke roles + `artStyleVersion`; consumed by Phaser TS and Unity ScriptableObject importer |
| `shared/fixtures/*.json` (create) | Golden world snapshots for Vitest + Unity EditMode tests |
| `src/style/tokens.ts` (create) | TS loader for `shared/style-tokens.json`; Phaser drawers switch to roles |
| `unity/` (create via `unity projects create`) | Unity project root (sibling under repo or adjacent folder — create chooses path; plan assumes `unity/DrugasLifeWorld` under this repo) |
| `unity/DrugasLifeWorld/Assets/Scripts/Domain/*` | C# ports of WorldState, store, placements, recipes, equip/consume |
| `unity/DrugasLifeWorld/Assets/Scripts/Presentation/*` | Procedural drawers, scenes, gestures, shell UI |
| `unity/DrugasLifeWorld/Assets/Resources/StyleTokens.json` | Copied/synced from `shared/style-tokens.json` |
| `tests/unit/*`, `tests/e2e/*` | Stay on Phaser track; gate vibe promotions |
| `docs/designs/procedural-style-refactor.md` | Visual cutover contract (still apply on Phaser before Unity style parity) |
| `docs/superpowers/plans/2026-12-15-phaser-to-unity-migration.md` | This plan |

```text
┌─────────────────────────────┐
│  Vibe lab (Phaser/Vite)     │  HMR · Playwright · style spikes
│  src/game · src/characters  │
└──────────────┬──────────────┘
               │ shared/style-tokens.json + shared/fixtures
               ▼
┌─────────────────────────────┐
│  Domain contract            │  TS world rules ↔ C# Domain
│  WorldState · Placement ·   │
│  recipes · equip/consume    │
└──────────────┬──────────────┘
               ▼
┌─────────────────────────────┐
│  Ship client (Unity URP 2D) │  Play Mode · iOS/Android/PC
│  Presentation + Domain C#   │
└─────────────────────────────┘
```

---

### Task 1: Close Unity Cloud + CLI license gates

**Files:**
- Create: none in repo (cloud + local CLI state only)
- Modify: none
- Test: CLI status commands below

**Interfaces:**
- Consumes: Cloud org `4674300888584`, project GUID `39e25230-e0a4-4c7a-9c47-e9ba843d590b` (already created in Chrome)
- Produces: `unity auth status` → `loggedIn: true`; `unity license status` → `active: true`; Editor terms accepted when user yes’d

- [ ] **Step 1: Confirm cloud project exists in stable Chrome**

Open `https://cloud.unity.com/organizations/4674300888584/projects/39e25230-e0a4-4c7a-9c47-e9ba843d590b` in **Google Chrome** (`C:\Program Files\Google\Chrome\Application\chrome.exe`), not Canary (`Chrome SxS`). Expect project title **Drugas Life World**.

- [ ] **Step 2: Sign in the Unity CLI (after user yes for Personal + Editor terms)**

```bash
export PATH="$LOCALAPPDATA/Unity/bin:$PATH"   # Windows Git Bash
unity auth login
unity license activate --personal --accept-eula
unity terms accept
unity auth status --format json
unity license status --format json
```

Expected: `loggedIn: true`, `active: true`. Pass `--cloud-org 4674300888584` on later create/link.

- [ ] **Step 3: Record receipt in plan notes (no commit of secrets)**

Write one line into the Final report later: account email (from status), Personal license, cloud project GUID. Do not commit license files.

- [ ] **Step 4: Commit** — skip (no repo files). Proceed to Task 2.

---

### Task 2: Scaffold Unity project (URP 2D) beside the vibe lab

**Files:**
- Create: `unity/DrugasLifeWorld/` (via CLI)
- Modify: root `.gitignore` if Unity folders would be ignored wrongly; add Unity ignores under `unity/`
- Test: `unity projects create` JSON success

**Interfaces:**
- Consumes: signed-in CLI, org `4674300888584`
- Produces: project path in create JSON `data.path`, Editor version `data.version`

- [ ] **Step 1: Print paved assumptions (do not invent a second template)**

**Paved assumptions:** Unity create’s Editor pick · URP **2D** template · Desktop + ios + android modules · monetization none · anonymous player accounts if cloud link succeeds · local git + Unity `.gitignore` · cloud-linked with diagnostics · craft floors later via `craft-game-floors` · telemetry only if user did not say no · first playable loop = map → market/apartment sandwich (verb: drag/cook · goal: hot sandwich served · pressure: fridge/cabinet/market steps) · CLAUDE.md baton only on yes.

- [ ] **Step 2: Create project in background**

```bash
export PATH="$LOCALAPPDATA/Unity/bin:$PATH"
mkdir -p unity
unity projects create "DrugasLifeWorld" --output-dir unity \
  --template 2d --install-editor \
  --module windows-il2cpp --module android --module ios \
  --accept-eula --cloud-org 4674300888584 \
  --format json
```

Expected JSON: `success: true`, `data.path` under `unity/`, `data.editorInstalled` true or false.

- [ ] **Step 3: Reconcile cloud link**

If create reports `CLOUD_LINK_FAILED`, re-run link with the known project GUID / org, or create with `--no-cloud` and document cost (no anonymous accounts / telemetry). Prefer linking to existing cloud project `39e25230-e0a4-4c7a-9c47-e9ba843d590b` when CLI supports attach-by-id; otherwise keep the new cloud project create made and note dual IDs in the Final report.

- [ ] **Step 4: Verify folder layout**

```bash
ls unity/DrugasLifeWorld/Assets unity/DrugasLifeWorld/Packages/manifest.json
```

Expected: `Assets` and `manifest.json` exist.

- [ ] **Step 5: Commit**

```bash
cd unity/DrugasLifeWorld   # or repo root if unity/ is inside drugas-life-world
git add -A
git status   # Library/ Temp/ obj/ must NOT be staged
git commit -m "chore: scaffold Unity URP 2D DrugasLifeWorld project"
```

---

### Task 3: Extract shared style tokens (Phaser still owns drawing)

**Files:**
- Create: `shared/style-tokens.json`, `src/style/tokens.ts`
- Modify: `src/game/scenes/layout.ts` (read tokens; keep helper names)
- Test: `tests/unit/tokens.test.ts`

**Interfaces:**
- Consumes: none
- Produces:

```ts
export interface StyleTokens {
  artStyleVersion: string;
  figureInk: string; figureStroke: number;
  propInk: string; propStroke: number;
  archInk: string; archStroke: number;
  palette: Record<string, string>;
}
export function loadStyleTokens(): StyleTokens;
```

- [ ] **Step 1: Write the failing test**

```ts
// tests/unit/tokens.test.ts
import { describe, expect, it } from 'vitest';
import { loadStyleTokens } from '../../src/style/tokens';

describe('style tokens', () => {
  it('loads shared JSON with stroke roles', () => {
    const t = loadStyleTokens();
    expect(t.artStyleVersion).toMatch(/^\d+\.\d+/);
    expect(t.figureStroke).toBeGreaterThan(0);
    expect(t.palette.wall).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test:unit -- tests/unit/tokens.test.ts`  
Expected: FAIL module not found

- [ ] **Step 3: Write minimal shared JSON + loader**

```json
{
  "artStyleVersion": "1.0.0",
  "figureInk": "#2a1f2e",
  "figureStroke": 2,
  "propInk": "#2a1f2e",
  "propStroke": 1.5,
  "archInk": "#1a1420",
  "archStroke": 2,
  "palette": {
    "wall": "#3d2a55",
    "trim": "#1f1630",
    "floor": "#5c3d2e",
    "accent": "#6b3fa0",
    "cream": "#f6efe6",
    "skinFallback": "#f2ad8b"
  }
}
```

```ts
// src/style/tokens.ts
import raw from '../../shared/style-tokens.json';

export interface StyleTokens {
  artStyleVersion: string;
  figureInk: string;
  figureStroke: number;
  propInk: string;
  propStroke: number;
  archInk: string;
  archStroke: number;
  palette: Record<string, string>;
}

export function loadStyleTokens(): StyleTokens {
  return raw as StyleTokens;
}
```

Wire `layout.ts` `INK` / stroke widths to `loadStyleTokens()` without changing silhouette math yet.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test:unit -- tests/unit/tokens.test.ts`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add shared/style-tokens.json src/style/tokens.ts src/game/scenes/layout.ts tests/unit/tokens.test.ts
git commit -m "feat: extract shared style tokens for Phaser and Unity"
```

---

### Task 4: Golden fixtures for domain parity (TS → C#)

**Files:**
- Create: `shared/fixtures/initial-world.json`, `shared/fixtures/after-sandwich.json`
- Modify: `tests/unit/persistence.test.ts` or new `tests/unit/fixtures.test.ts`
- Test: Vitest fixture round-trip; later Unity EditMode loads same JSON

**Interfaces:**
- Consumes: `createInitialWorld()`, `WorldState` from `src/world/types.ts`
- Produces: stable JSON shape matching `WorldState` (schemaVersion 1 envelope optional for fixtures used only in tests)

- [ ] **Step 1: Write the failing test**

```ts
// tests/unit/fixtures.test.ts
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createInitialWorld } from '../../src/world/initial';

describe('shared fixtures', () => {
  it('initial fixture matches createInitialWorld character ids', () => {
    const fixture = JSON.parse(readFileSync('shared/fixtures/initial-world.json', 'utf8'));
    const live = createInitialWorld();
    expect(Object.keys(fixture.characters).sort()).toEqual(Object.keys(live.characters).sort());
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test:unit -- tests/unit/fixtures.test.ts`  
Expected: FAIL missing file

- [ ] **Step 3: Export fixture from current world**

```ts
// scripts/dump-fixtures.mjs (run once)
import { writeFileSync, mkdirSync } from 'node:fs';
import { createInitialWorld } from '../src/world/initial.ts';
mkdirSync('shared/fixtures', { recursive: true });
writeFileSync('shared/fixtures/initial-world.json', JSON.stringify(createInitialWorld(), null, 2));
```

Hand-author `after-sandwich.json` from a Playwright trace or by applying the same recipe mutations the e2e uses (Lia + bread + cheese → pan → hot sandwich). Keep IDs stable (`lia`, item kinds `bread`, `cheese`, etc.).

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test:unit -- tests/unit/fixtures.test.ts`  
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add shared/fixtures tests/unit/fixtures.test.ts scripts/dump-fixtures.mjs
git commit -m "test: add shared world fixtures for Unity domain parity"
```

---

### Task 5: Port Domain to C# with EditMode tests

**Files:**
- Create: `unity/DrugasLifeWorld/Assets/Scripts/Domain/WorldState.cs`, `WorldStore.cs`, `Placement.cs`, `Recipes.cs`, `Interactions.cs`, `DropRules.cs`, `Characters.cs`
- Create: `unity/DrugasLifeWorld/Assets/Tests/EditMode/DomainFixtureTests.cs`
- Test: Unity EditMode — load `initial-world.json`, assert character count / Lia id

**Interfaces:**
- Consumes: JSON fixtures from Task 4
- Produces: C# API mirroring TS:

```csharp
public sealed class WorldStore {
  public WorldState Read();
  public void Update(Func<WorldState, WorldState> change);
}
public static class DropRules {
  public static WorldState ResolveDrop(WorldState world, string itemId, DropTarget target);
}
```

- [ ] **Step 1: Write the failing EditMode test**

```csharp
using NUnit.Framework;
using UnityEngine;
using Drugas.Domain;

public class DomainFixtureTests {
  [Test]
  public void InitialFixture_ContainsLia() {
    var json = Resources.Load<TextAsset>("Fixtures/initial-world").text;
    var world = WorldJson.Parse(json);
    Assert.IsTrue(world.Characters.ContainsKey("lia"));
  }
}
```

- [ ] **Step 2: Run EditMode tests (expect fail)**

```bash
unity run --project unity/DrugasLifeWorld -- editmode
# or Pipeline/test command from unity-cli skill once project is open
```

Expected: FAIL missing types / missing Resources

- [ ] **Step 3: Implement minimal C# domain + JSON parse**

Port types from `src/world/types.ts` field-for-field. Prefer immutable `with` style updates matching TS `resolveDrop` / `equipItem` / `consumeItem` / `placeCharacter`. Copy fixtures into `Assets/Resources/Fixtures/`.

- [ ] **Step 4: Re-run EditMode tests**

Expected: PASS for `InitialFixture_ContainsLia`; add sandwich mutation test against `after-sandwich.json`.

- [ ] **Step 5: Commit**

```bash
git add unity/DrugasLifeWorld/Assets/Scripts/Domain unity/DrugasLifeWorld/Assets/Tests unity/DrugasLifeWorld/Assets/Resources/Fixtures
git commit -m "feat: port world domain to C# with fixture parity"
```

---

### Task 6: Unity presentation shell — map + two buildings (empty rooms)

**Files:**
- Create: `Assets/Scripts/Presentation/ShellController.cs`, `MapView.cs`, `BuildingSceneView.cs`
- Modify: default URP 2D scene → Title / Map / Apartment / Market flow
- Test: Play Mode smoke — navigate title → map → apartment → back (manual + `unity command` if Pipeline available)

**Interfaces:**
- Consumes: `WorldStore`
- Produces: screen enum aligned with TS `Screen`

- [ ] **Step 1: Write failing navigation check script**

```csharp
// Editor or PlayMode test
[Test]
public void Map_OpensApartment() {
  var shell = Object.FindFirstObjectByType<ShellController>();
  shell.Navigate(Screen.Map);
  shell.Navigate(Screen.Apartment);
  Assert.AreEqual(Screen.Apartment, shell.Current);
}
```

- [ ] **Step 2: Run to verify fail**

Expected: missing `ShellController`

- [ ] **Step 3: Implement shell + empty room placeholders**

Match Portuguese UI labels from `src/ui/shell.ts` (`Jogar`, `Apartamento`, `Mercadinho`, gaveta). Touch targets ≥ 44 CSS-px equivalent in reference resolution.

- [ ] **Step 4: Re-run navigation test**

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git commit -am "feat: Unity shell navigation for map and buildings"
```

---

### Task 7: Port first playable loop to Unity (sandwich)

**Files:**
- Create: `GestureController.cs`, `DropController.cs`, `ItemView.cs`, `CharacterView.cs`, `RecipeCook.cs`
- Modify: apartment/market scene builders
- Test: EditMode domain already covers recipes; Play Mode checklist below

**Interfaces:**
- Consumes: Domain `DropRules`, `Interactions`, `Recipes`
- Produces: same first-test steps as README

- [ ] **Step 1: Write Play Mode acceptance checklist as automated steps where possible**

```text
1. Open Mercadinho → gaveta → Lia
2. Drag bread + cheese to hands
3. Map → Apartamento → kitchen
4. Drop into pan → cook → hot sandwich
5. Drag sandwich to Lia → consume
```

Encode domain portion as C# test that applies the same updates as `tests/e2e/first-playable.spec.ts`.

- [ ] **Step 2: Run domain sandwich test — fail until cook wired**

Expected: FAIL missing cook bridge

- [ ] **Step 3: Implement drag/drop + cook using Domain only (placeholder quads for art)**

Geometry: copy current Phaser numbers from `floorHeight`, `restingSpot`, room bounds in `apartment.ts` / `market.ts` into a `GeometryConfig` ScriptableObject so vibe lab and Unity share numbers later via JSON.

- [ ] **Step 4: Pass domain sandwich test + manual Play Mode once**

Expected: PASS domain; Play Mode completes checklist with placeholders

- [ ] **Step 5: Commit**

```bash
git commit -am "feat: Unity first-playable sandwich loop with placeholder art"
```

---

### Task 8: Procedural art port (only after Phaser style cutover green)

**Files:**
- Modify: Phaser `characterArt.ts`, `itemArt.ts`, rooms (complete style refactor per design doc first)
- Create: Unity `ProceduralAvatarDrawer.cs`, `ProceduralRoomDrawer.cs`, `ProceduralItemDrawer.cs`
- Sync: `shared/style-tokens.json` → `Assets/Resources/StyleTokens.json`

**Interfaces:**
- Consumes: `StyleTokens`, silhouette↔hit recipe numbers frozen in design doc
- Produces: drawers that accept the same appearance keys as TS `Character.appearance`

- [ ] **Step 1: Gate — Phaser Playwright must be green**

```bash
npm run test:unit
npm run test:e2e
```

Expected: PASS. If style refactor blockers from `consolidated_review_report.md` remain, finish those on Phaser before this task.

- [ ] **Step 2: Freeze silhouette numbers into `shared/geometry.json`**

Include `avatarRise`, hand offsets, grab radii from `createGame.ts` / `characters.ts`. Fail Unity CI if JSON missing keys.

- [ ] **Step 3: Port draw recipes module-by-module (head → body → kitchen → market → items)**

Each module: Phaser screenshot/acceptance against mockups → copy primitive list into Unity drawer → compare silhouette bounds via EditMode asserts on computed bounds.

- [ ] **Step 4: Run Phaser e2e + Unity domain/bounds tests**

Expected: both green

- [ ] **Step 5: Commit**

```bash
git commit -am "feat: procedural avatar and room drawers in Unity from shared tokens"
```

---

### Task 9: Dual-track agent workflow (vibe coding contract)

**Files:**
- Create: `AGENTS.md` (or append on user yes to `CLAUDE.md`) with the baton below
- Create: `docs/superpowers/specs/2026-12-15-dual-track-vibe.md` short policy (optional if user wants docs)
- Modify: README with “Vibe lab vs Ship” section

**Interfaces:**
- Consumes: none
- Produces: written rule agents must follow

- [ ] **Step 1: Draft baton line (ask before writing CLAUDE.md)**

```text
Dual-track: experiment look/loop in the Vite+Phaser app (npm run dev) with Playwright gates; port proven tokens/geometry/domain into unity/DrugasLifeWorld. Load craft-game-floors for Unity feel/shell work. Never delete the Phaser lab while Unity ship is incomplete.
```

- [ ] **Step 2: Add README section**

```markdown
## Vibe lab vs Unity ship

- **Vibe lab:** this Vite + Phaser app — fast HMR, Playwright (`npm run test:e2e`).
- **Ship:** `unity/DrugasLifeWorld` — native iOS/Android/PC.
- Shared contracts live in `shared/` (tokens, fixtures, geometry). Promote lab → Unity only after tests on the lab side pass.
```

- [ ] **Step 3: Verify both entrypoints**

```bash
npm run dev          # lab
unity open "unity/DrugasLifeWorld"   # ship (after terms accepted)
```

- [ ] **Step 4: Commit**

```bash
git add README.md AGENTS.md
git commit -m "docs: dual-track vibe lab and Unity ship workflow"
```

---

### Task 10: Persistence + restore parity

**Files:**
- Create: `Assets/Scripts/Domain/Persistence.cs`
- Modify: Phaser persistence only if schema bump required (prefer schemaVersion 1 stay)
- Test: fixture corrupt-save cases already in `tests/unit/persistence.test.ts`; mirror in C#

**Interfaces:**
- Consumes: same envelope as `src/world/persistence.ts`
- Produces: `LoadWorld` / `SaveWorld` on `Application.persistentDataPath`

- [ ] **Step 1: Failing C# test for corrupt payload keeps last good**

```csharp
[Test]
public void Load_Corrupt_KeepsPrevious() {
  // arrange valid then corrupt file — assert characters still lia…
}
```

- [ ] **Step 2: Run — expect fail**

- [ ] **Step 3: Port persistence rules from `persistence.ts` / `restore.ts`**

- [ ] **Step 4: Pass C# + keep Vitest green**

- [ ] **Step 5: Commit**

```bash
git commit -am "feat: Unity save/restore parity with schemaVersion 1"
```

---

### Task 11: Mobile modules smoke + handoff

**Files:**
- Modify: Build Profiles for Android/iOS when modules installed
- Test: Desktop Play Mode done gate; Android build optional smoke

**Interfaces:**
- Consumes: cloud project GUID
- Produces: Final report fields

- [ ] **Step 1: Confirm modules**

```bash
unity editors --installed --format json
```

- [ ] **Step 2: Desktop Play Mode done-gate checklist**

Sandwich loop + drawer + save/reload + no console errors (`unity command console status`).

- [ ] **Step 3: Ask user before any Unity Play / store publish**

Do not upload without yes.

- [ ] **Step 4: Final report**

Include: Unity path, Editor version, cloud org/project IDs, what stayed in Phaser, open style blockers, license/terms side effects.

- [ ] **Step 5: Commit** if build profiles or docs changed

```bash
git commit -am "chore: record Unity mobile module and handoff notes"
```

---

## Self-Review

1. **Spec coverage:** Dual-track vibe + Unity ship, shared tokens/fixtures/geometry, domain port, shell, sandwich loop, procedural art gated on Phaser, persistence, cloud org/project, platforms iOS/Android/PC — covered in Tasks 1–11. Procedural style refactor blockers remain Phaser-side prerequisites inside Task 8 Step 1.
2. **Placeholder scan:** No TBD steps; commands and interfaces are concrete. Create CLI flags may need slight adjustment per `unity-cli` skill at execution time — read that skill before Task 2.
3. **Type consistency:** `WorldStore` / `ResolveDrop` / `StyleTokens` / `Screen` names aligned across tasks.

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-12-15-phaser-to-unity-migration.md`. Two execution options:

**1. Subagent-Driven (recommended)** — fresh subagent per task, review between tasks  
**2. Inline Execution** — execute in this session with executing-plans checkpoints  

Which approach?
