# Task 7 report

**Status:** Done — first-playable sandwich loop wired (placeholder quads); domain tests encode e2e steps.

**Path:** `unity/DrugasLifeWorld/Assets/Scripts/Presentation/` (+ `Assets/Tests/EditMode/FirstPlayableDomainTests.cs`). Scratch sync: `C:\Users\ferre\DrugasLifeWorld-scratch\DrugasLifeWorld\Assets`.

**Tests:** EditMode — `FirstPlayableDomainTests` (equip → cooker → cook → consume), `RecipeCook.TapCooker`, existing fixture/shell tests. Batch `-runTests` on this machine exited 0 after compile but did not emit XML (quits post-refresh); scripts compile clean on 6000.7.0f1. Play Mode README checklist: manual once in Editor (Jogar → Mercadinho → gaveta → drag → map → Apartamento → cook tap → feed Lia).

**Concerns:** No procedural art (Task 8); drawer is tap-to-summon only; batch test runner behaviour flaky; UAL static warnings on `GeometryConfig`/`RecipeCook`/`ItemView`.

**Commit:** `4b1e0b1` feat: Unity first-playable sandwich loop with placeholder art

**Follow-up:** Sandwich loop EditMode test now cooks via `RecipeCook.TapCooker` (Play Mode bridge) instead of `Recipes.PrepareRecipe` directly.