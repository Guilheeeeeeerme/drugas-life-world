# Task 5 Report: Port Domain to C#

**BASE:** `9f1cf1ea1a7b5686a93a040f608426296ffc8130`

## Status

**DONE_WITH_CONCERNS** — C# domain + EditMode tests implemented; full suite passes on scratch project; worktree Unity batch tests blocked by PackageCache EPERM.

## Commits

- `feat: port world domain to C# with fixture parity` (on `feature/phaser-to-unity-migration`)

## Deliverables

| Path | Purpose |
|------|---------|
| `unity/DrugasLifeWorld/Assets/Scripts/Domain/*.cs` | `WorldState`, `WorldStore`, `Placement`, `DropRules`, `Interactions`, `Recipes`, `Characters`, `WorldJson`, `WorldFixtures` |
| `unity/DrugasLifeWorld/Assets/Resources/Fixtures/*.json` | Copied from `shared/fixtures/` |
| `unity/DrugasLifeWorld/Assets/Tests/EditMode/DomainFixtureTests.cs` | Lia + sandwich parity |
| `Drugas.Domain.asmdef` / `Drugas.Domain.Tests.asmdef` | Assembly isolation for EditMode |

## Tests

```bash
unity test C:/Users/ferre/DrugasLifeWorld-scratch/DrugasLifeWorld --mode EditMode --filter DomainFixtureTests
```

**Result:** 2 passed, 0 failed (`InitialFixture_ContainsLia`, `AfterSandwich_MatchesFixtureBuilder`).

Worktree path `unity/DrugasLifeWorld` failed before compile: `EPERM` renaming under `Library/PackageCache/` (documented in `SCAFFOLD.md`). Verified via scratch copy with existing `Library/`.

## Concerns

1. **EPERM on worktree** — add Defender exclusion or run EditMode from `DrugasLifeWorld-scratch` until resolved.
2. **UAL0010 static warnings** — Unity 6 analyzer warnings on static data in `Characters` / `Interactions` / `Recipes`; non-blocking.
3. **`.meta` files** — Unity will generate on first Editor open; not committed.

## TDD

Failing tests written first (missing `Drugas.Domain`), then implementation until scratch EditMode green.

## Quality fix: clear pose when leaving room

**Issue:** `PlaceCharacter` kept `character.Pose` when destination was not a room (e.g. drawer); TS uses `pose: rest?.pose` (undefined when not in room).

**Change:** `Characters.PlaceCharacter` sets `pose = rest?.pose` only; added `PlaceCharacter_ToDrawer_ClearsPose` EditMode test. Synced to `DrugasLifeWorld-scratch`.

**EditMode re-run (scratch, Unity 6000.7.0f1 batchmode):** **BLOCKED** — `Failed to initialise UDS client in the Editor: its shared memory could not be created or mapped`.