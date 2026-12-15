# Final fix pass — 2026-12-15

## Changes
- **Rise / grabs:** `DropController` and `ItemPlacementGeometry` use `GeometryData.AvatarRiseForPose` and shared `EquipmentOffsetsForPose` (standing hand Y = 52 − 76 = −24).
- **Scene filter:** `SceneEntityFilter` + `PlayableSceneController` / `CharacterView` / `ItemView` hide characters and items outside current building + room.
- **Y axis:** `SceneCoordinates` documents and implements Phaser top-left (+Y down); `ProceduralRaster.ToTexture` flips raster rows for Unity UVs.
- **Persistence:** `ShellController` loads `Persistence.LoadWorld(persistentDataPath)`, saves on store updates, pause, and quit; fixture only when no valid save.

## Tests
| Suite | Result |
|-------|--------|
| `npm run test:unit` | 39/39 passed |
| Unity EditMode (scratch, synced) | 17/17 passed |

## Scratch sync
Copied `Assets/Scripts/Domain`, `Assets/Scripts/Presentation`, and `Assets/Tests/EditMode` to `C:\Users\ferre\DrugasLifeWorld-scratch\DrugasLifeWorld` before Unity run.

## Notes
- Worktree batch `Unity` still hits EPERM on `Library/PackageCache`; scratch project used for EditMode.
- New EditMode: `SceneGeometryTests` (hand Y + building filter).