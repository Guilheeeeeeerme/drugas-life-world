# Visual alignment for the side-view dollhouse

*   **Author:** Guilheeeeeeerme
*   **Status:** Draft
*   **Date:** 2026-12-16

--------------------------------------------------------------------------------

## Overview

The City rooms and the people in them should read as a side-view dollhouse you play with a finger. The shell, the room tabs, and the drop rules stay. The drawing and the drag picture change.

Toca Boca World and Avatar World supply the play picture: a doll standing on a floor line against a back wall, whole objects dragged in as closed stickers, clothes and props moved onto the body or into the hands. Stardew Valley does not supply the camera, the pixel grid, the clock, or the energy bar. It supplies three picture rules only: the room is warm and full, and only the things a finger can touch get a dark edge.

This follows the 2026-12-15 brief in `docs/egm/concepts_brief.md`: one side-view drag grammar, icon-first play, City as the first pack, no fail meter. The author confirmed on 2026-12-16 that the visual plan keeps that side view.

## The Problem

Portrait captures at 390×844 (`docs/superpowers/plans/2026-12-16-screen-correction/screens/`) show a shell that can be read and rooms that cannot be played. Title and map are legible after the chrome fix. Home, market, salon, post, school, and care are loose rectangles. The selected room tab does not match the props (Cozinha is selected while the drawing is a generic room). People are specks or absent, so there is no face, hair, or outfit to recognize and no body to drag. A finger has nothing that behaves like a toy: nothing lifts, nothing shows a legal spot, nothing settles.

Recoloring those rectangles will not fix it. The current shapes have no closed silhouette, no anchor object, and no separation between “wall” and “thing you can grab.”

## Goals

*   In every shipped City room, one household doll stands on the floor line. At 390×844 the face, the hair mass, and one outfit color are readable without zooming.
*   Each City room has one anchor object that names the room (stove or table for the kitchen, sofa for the living room, counter for the shop, chair row for the salon, counter for the post, board and desks for the school, desk for care reception). Smaller props attach to that anchor or sit on the floor. The selected tab matches those props.
*   Walls and floors are flat color with warm light. Dolls, props the finger can drag, and props the finger can tap have one dark edge. Ground and wall pattern do not.
*   A drag lifts the sticker off the room, shows where it may land, and sets it down on that spot. A rejected drop returns the sticker to where it was. No fail text.
*   The same doll and the same edge rule appear in Home, Mercadinho, Salão, Correio, Escola, and Cuidados.

## Non-Goals

*   A top-down floor plan, a pixel grid, or a second camera on the neighborhood map.
*   Stardew Valley’s clock, season punishment, energy, gold, or farm-fail loop.
*   New Coast or Countryside props, rooms, or characters. Praia and Campo stay labeled stubs.
*   A rewrite of domain drop rules, save schema, or the shell navigation that already hides building chrome.
*   Three body sizes, a full wardrobe, or a character creator in this pass. One doll height and one readable outfit.
*   Pause, mixer sliders, and an ended state. Those stay in the screen-correction plan and are not required to judge this picture.

## Open Questions

None. The displayed doll height is locked in the implementation section at 170 scene pixels, feet on the placement point, on the 500-pixel-tall room plate.

The 2026-12-15 brief required numeric budgets in the next draft (props per room, concurrent drags, catalog size, install size, save size, unload rules, one unlock registry). Author decision on 2026-12-16: those budgets are not part of this visual draft. A later product draft holds them. This file does not set them and does not cancel them.

## Critical User Journeys (CUJs)

### CUJ 1: See who is in the room

*   **Given**: A saved City game opened to Home on a 390×844 portrait Game view.
*   **When**: The player looks at the open room without tapping.
*   **Then**: One doll stands on the floor line. Hair and outfit tell the doll apart from the furniture. The room’s anchor matches the selected tab.

### CUJ 2: Move a toy with a finger

*   **Given**: The doll or a loose prop is visible in a City room.
*   **When**: The player presses and drags it.
*   **Then**: The sticker lifts, a legal landing spot is visible, and release either sets it down there or puts it back. The room does not show a fail message.

## Technical Plan (Architecture)

The author chose authored images for dolls and props on 2026-12-16. Drop rules, save data, and shell navigation stay. What changes is what the finger sees.

Today one texture paints the wall, the floor, and the furniture together (`ProceduralRoomDrawer`, 360×500 per room, wider when a floor has several rooms). The doll and loose items are separate pictures, but they are generated shapes (`ProceduralAvatarDrawer`, `ProceduralItemDrawer`) shown through `CharacterView` and `ItemView`. A drag already scales the item to 1.12 and returns it on a rejected drop (`GestureController`, `DropController`, `ItemView`). Nothing draws the legal spot, and the doll is about 66×108 with a name printed on the play surface.

Split the picture into three layers. The back layer is the room plate: wall, floor, window, and one warm light. It has no dark edge and no furniture baked into it. The middle layer is authored stickers for the anchor and the smaller props. The front layer is the authored doll. A sticker is one image with a transparent outside and a dark edge in the file, using the existing figure ink `#2a1f2e` from `shared/style-tokens.json`. Walls and floors keep the room colors already in that file. No new palette.

```text
Finger
  -> GestureController (already: down, move, up)
  -> PlayableSceneController
       asks DropController on a copy of the world
       shows or hides the landing marker
  -> on release, DropController.ResolveItemDrop writes the world, or leaves it
  -> ItemView / CharacterView
       image comes from StickerCatalog, not a generated texture
Room plate (wall, floor, window, warm light) sits behind the stickers
```

`StickerCatalog` maps an item kind, and a character’s hair and shirt keys, to one image. `ItemView` and `CharacterView` ask the catalog instead of the procedural drawers. The domain id, the placement point, and the drop result do not change. The name text on `CharacterView` comes off the play picture. Hair and outfit are how the doll is recognized. Names stay behind the parental lock, which the brief already requires.

The landing marker is a presentation-only mark on the floor or on the surface under the finger. While the drag is past the existing 7-pixel threshold, the controller calls `DropController.ResolveItemDrop` on a copy of the world. If that copy comes back unchanged, there is no spot and the marker hides. If it comes back changed, the marker shows at the landing point and the copy is thrown away. Release still uses the live call. There is no second set of drop rules.

City scene builders (`ApartmentSceneBuilder`, `MarketSceneBuilder`, `SalonSceneBuilder`, `PostSceneBuilder`, `SchoolSceneBuilder`, `CareSceneBuilder`) stop painting furniture into the room texture. They set the plate, then place the anchor sticker and the small stickers for that tab. Home’s Cozinha plate is a kitchen wall and floor. The stove or table is a sticker, not a rectangle inside the plate. Sala and Jardim get their own plates and their own anchors. Coast and Countryside builders are not given new stickers.

The doll’s hit point stays the domain placement. The image may display larger than today’s 66×108 so the face reads at 390×844. That scale is presentation-only. If a hit box in `shared/geometry.json` must move, that file changes first in the lab and then in Unity, in the same change. Sticker files themselves live under the Unity project, because they are pictures, not world rules.

Warm light is one soft tint on the room plate. It is not a clock, a season swap, or a pixel night. Rejected drops still return the sticker with no fail text. Accepted drops keep the existing short hop.

## Alternatives Considered

These include the choices weighed in `docs/egm/concepts_brief.md` and the two choices made while drafting this picture.

### Top-down floor plan as the play camera

*   **Pros**: Matches the Stardew Valley interior directly. Rooms can be packed on a grid the way that game already does.
*   **Cons**: Throws out the side-view drag grammar, the current room stage, and the drop zones already written for a floor line.
*   **Reason for Rejection**: Rejected by author on 2026-12-16: the finger stays in the side-view dollhouse. The 2026-12-15 brief already lists a top-down grid plus hotbar as out of scope.

### Side cutaway in rooms and a top-down neighborhood map

*   **Pros**: The map could look like a town plan while rooms stay dollhouses.
*   **Cons**: Two cameras mean two picture rules. A sticker drawn for a floor line does not sit on a floor plan.
*   **Reason for Rejection**: Rejected by author on 2026-12-16: one camera. The brief rejected a literal mix of the three fantasies for the same reason: two cameras do not ship.

### Generated closed shapes for dolls and props

*   **Pros**: No drawing queue. The current `ProceduralAvatarDrawer` and `ProceduralItemDrawer` already run.
*   **Cons**: The portrait captures are those generated shapes. Faces and furniture still read as diagrams.
*   **Reason for Rejection**: Rejected by author on 2026-12-16: dolls and props are authored images.

### Authored doll, generated room props

*   **Pros**: The face can be fixed first, and rooms do not wait on a full sticker set.
*   **Cons**: The doll and the furniture can look like two games in one frame, which is the failure this plan is trying to leave.
*   **Reason for Rejection**: Rejected by author on 2026-12-16: props are authored images as well as the doll. The room plate stays flat on purpose. It is not a prop.

### Farm spine with City and Coast as cosmetics

*   **Pros**: Stardew’s loop would be the game, and the dollhouse would be decoration.
*   **Cons**: Drops the zero-fail drag contract the repo already implements.
*   **Reason for Rejection**: Rejected in the 2026-12-15 brief unless the author overturns the spine. This draft does not overturn it.

### Soft energy meter on the dollhouse

*   **Pros**: A farm session would have a visible limit.
*   **Cons**: A meter that can stop play fights the zero-fail drag rule, and it is not a picture problem.
*   **Reason for Rejection**: Rejected in the 2026-12-15 brief for v1. Reopen only with a written rule that the meter never blocks a drag, plus a separate playtest.

### Two apps, dollhouse and farm

*   **Pros**: Each camera can be strict.
*   **Cons**: The author asked for one game. Two apps split the save, the cast, and the packs.
*   **Reason for Rejection**: Rejected by author in the 2026-12-15 brief: one final game.

### Ignore the countryside fantasy

*   **Pros**: The City picture ships with a smaller sticker list.
*   **Cons**: The brief requires the product to be able to host the countryside fantasy later.
*   **Reason for Rejection**: Rejected by author in the 2026-12-15 brief: the three fantasies combine. This visual plan still draws no new Coast or Countryside stickers. That is pack order, not a dropped fantasy.

### Day-one map of all three districts, fully furnished

*   **Pros**: The combination is visible immediately.
*   **Cons**: City rooms are not readable yet. Filling Coast and Countryside first spreads the same weak picture.
*   **Reason for Rejection**: Rejected in the 2026-12-15 brief. The author accepted pack order: City proves the play picture first.

### Nuke the current City map before the picture changes

*   **Pros**: A new stage could be drawn with no old rectangles in the way.
*   **Cons**: The shell, the drop rules, and the room ids already work. Replacing them is not required to swap in stickers.
*   **Reason for Rejection**: Rejected in the 2026-12-15 brief as the default first move. Extend the current City rooms until a contract actually breaks.

## Detailed Implementation Plan

Do not change `shared/`, the Phaser lab, `CoastSceneBuilder.cs`, or `CountrysideSceneBuilder.cs`. Placement points and drop rules stay. Sticker files are pictures, not world data.

The room plate stays 360×500 per room (`ProceduralRoomDrawer.SceneW` / `SceneH`). A doll draws at 170 scene pixels tall, pivot at the feet, width from the image aspect. An anchor sticker’s long side is at most 200. A loose item’s long side is at most 96. Every sticker is one closed shape, transparent outside, dark edge `#2a1f2e`, and two or three fills. No letters in the image.

### Target Files to Create/Modify

#### 1. `unity/DrugasLifeWorld/Assets/Resources/Stickers/` (Create)

*   **Type / Scope**: Authored PNG pictures, plus the `.meta` files Unity writes on import. Commit the metas.
*   **Proposed Changes**: One file per row. `StickerCatalog` loads them by file name without the extension.

| File | What it shows |
| --- | --- |
| `character-lia.png` | Lia, standing, hair `#53314a`, shirt `#b880bd` |
| `character-bento.png` | Bento, standing, hair `#392838`, shirt `#8eb698` |
| `character-nina.png` | Nina, standing, hair `#b85c49`, shirt `#e58696` |
| `character-davi.png` | Davi, standing, hair `#483948`, shirt `#79a9c8` |
| `character-yara.png` | Yara, standing, hair `#382a3c`, shirt `#ecad66` |
| `character-joca.png` | Joca, standing, hair `#74618f`, shirt `#aab1dc` |
| `item-bread.png` | Loaf |
| `item-cheese.png` | Wedge |
| `item-hot-sandwich.png` | Open sandwich |
| `item-complete-sandwich.png` | Closed sandwich |
| `item-apple.png` | Apple |
| `item-generic.png` | One closed toy for every other item kind |
| `home-stove.png` | Stove |
| `home-table.png` | Kitchen table |
| `home-sofa.png` | Sofa |
| `home-plant.png` | Bush |
| `home-bed.png` | Adult bed |
| `home-kids-bed.png` | Smaller bed |
| `home-sink.png` | Bathroom sink |
| `market-counter.png` | Shop counter |
| `market-shelf.png` | One shelf, used twice |
| `salon-chair.png` | Salon chair |
| `salon-mirror.png` | Mirror, separate from the window |
| `salon-rack.png` | Clothes rack |
| `post-counter.png` | Post counter |
| `post-parcel.png` | One parcel |
| `school-board.png` | Chalkboard |
| `school-desk.png` | One desk, used three times in the classroom |
| `school-locker.png` | Locker |
| `school-bench.png` | Lab bench |
| `care-desk.png` | Reception desk |
| `care-bed.png` | Clinic bed |
| `care-bowl.png` | Vet bowl |

Poses other than standing reuse the standing character image in this pass. A seated salon doll is the same picture with its feet on the station point.

#### 2. `unity/DrugasLifeWorld/Assets/Scripts/Presentation/StickerCatalog.cs` (Create)

*   **Type / Scope**: C# lookup, presentation only.
*   **Proposed Changes**: `Texture2D ForCharacter(string characterId)` loads `character-{id}`. `Texture2D ForItem(string kind)` loads `item-{kind}` when the file exists, otherwise `item-generic`. `Texture2D ForProp(string propId)` loads the prop file. Missing character or prop files throw in EditMode tests. They do not fall back to `ProceduralAvatarDrawer` or `ProceduralItemDrawer`.

#### 3. `unity/DrugasLifeWorld/Assets/Scripts/Presentation/LandingMarker.cs` (Create)

*   **Type / Scope**: One UI mark under the room stage.
*   **Proposed Changes**: A mint rounded rectangle, about 36×12, raycast off. `Show(Vector2 scenePosition)` and `Hide()`. It is not a domain object and it is not saved.

#### 4. `unity/DrugasLifeWorld/Assets/Scripts/Presentation/ItemView.cs` (Modify)

*   **Type / Scope**: Loose item picture.
*   **Proposed Changes**: `Bind` uses `StickerCatalog.ForItem(item.Kind)` instead of `ProceduralItemDrawer.Draw`. Long side at most 96. `SetDragging` keeps the 1.12 scale and the hop on accept.

#### 5. `unity/DrugasLifeWorld/Assets/Scripts/Presentation/CharacterView.cs` (Modify)

*   **Type / Scope**: Doll picture.
*   **Proposed Changes**: `Bind` uses `StickerCatalog.ForCharacter(character.Id)`. Display height 170, pivot at the feet, placed on `character.Placement`. Remove the name `Text`. Do not draw a generated body.

#### 6. `unity/DrugasLifeWorld/Assets/Scripts/Presentation/DropController.cs` (Modify)

*   **Type / Scope**: Preview beside the existing resolve.
*   **Proposed Changes**: Add `PreviewItemDrop(...)` with the same arguments as `ResolveItemDrop`. It builds `world.WithItems(new Dictionary<string, WorldItem>(world.Items))` and calls `ResolveItemDrop` on that shadow. Legal when the result is not the same reference as the shadow. It does not call the store. Add `PreviewCharacterDrop(world, characterId, building, roomId, x, y)` which calls `Characters.PlaceCharacter` on `world.WithCharacters(new Dictionary<string, Character>(world.Characters))`. Legal when the result is a different reference.

#### 7. `unity/DrugasLifeWorld/Assets/Scripts/Presentation/PlayableSceneController.cs` (Modify)

*   **Type / Scope**: Drag picture and empty-room doll.
*   **Proposed Changes**:
    *   After the room syncs, if the building is `apartment`, `market`, `salon`, `post`, `school`, or `care`, and no character placement is that building plus the active room, call `Characters.PlaceCharacter` for the first resident whose placement kind is `drawer`. Point is x=180, y=`Characters.FloorHeight(building, room)`. This writes the save. Coast and countryside do not do this. Author decision on 2026-12-16: keep this write. It is an exception to the brief’s “the player drags the character” rule, and only for a City room that would otherwise show nobody. A room that already has a doll is left alone.
    *   Hit test items first, then dolls, using the displayed rect. A doll drag stores the character id.
    *   On move, past the existing 7-pixel threshold, move the view with the finger. For an item, show `LandingMarker` only when `PreviewItemDrop` is legal. For a doll, show it only when `PreviewCharacterDrop` is legal, at the clamped x (`Characters` already clamps to 40–320) and the y `PlaceCharacter` would keep.
    *   On release, keep the current item path (`ResolveItemDrop`, hop, sound, silent return). For a doll, call `PlaceCharacter` on the live world. Same reference means snap the view back. No fail text.
    *   Hide the marker when the gesture ends or cancels.

#### 8. `unity/DrugasLifeWorld/Assets/Scripts/Presentation/ProceduralRoomDrawer.cs` (Modify)

*   **Type / Scope**: Room plate only.
*   **Proposed Changes**: Add `DrawPlate(int roomCount, uint wallRgb, uint floorRgb)`. It fills the wall on the top 300 pixels and the floor on the bottom 200, draws one window per room, and adds one cream tint at low alpha across the plate. No furniture, no rug, no dark edge. Public `DrawKitchen`, `DrawMarket`, `DrawHomeBand`, `DrawSalon`, `DrawPost`, `DrawSchool`, and `DrawCare` become plate calls for those rooms and stop painting props. Keep `DrawCoast` and `DrawCountryside` as they are.

Wall and floor colors, from `shared/style-tokens.json` rooms, without editing that file:

| Plate | Wall | Floor |
| --- | --- | --- |
| living | `#543d63` | `#6b4428` |
| kitchen | `#4a3560` | `#6b4428` |
| garden | `#385a57` | `#52704d` |
| bedroom_main | `#3d2a55` | `#5c3d2e` |
| bedroom_kids | `#493b66` | `#584d68` |
| bathroom | `#2d4a55` | `#4a5c4a` |
| shop | `#4a3d28` | `#6b5040` |
| style, costumes | `#f3d5eb` | `#e6b998` |
| mailroom | `#d9d0ea` | `#e6b998` |
| classroom, lockers, lab | `#d5e4f2` | `#e6b998` |
| lobby, clinic, vet | `#d5ebe4` | `#e6b998` |

Salon, post, school, and care colors are the flat colors already painted in `ProceduralRoomDrawer` today. Do not invent a new palette.

#### 9. City scene builders (Modify)

*   **Type / Scope**: `ApartmentSceneBuilder.cs`, `MarketSceneBuilder.cs`, `SalonSceneBuilder.cs`, `PostSceneBuilder.cs`, `SchoolSceneBuilder.cs`, `CareSceneBuilder.cs`.
*   **Proposed Changes**: The stage image is the plate. Each builder then parents fixed sticker views to the stage. A sticker view is a `RawImage` named `Prop-{id}`, fed by `StickerCatalog.ForProp`, placed with `SceneCoordinates` at the rect below. Where a tap rect already exists, the sticker uses that rect so the tap still hits the picture. Do not add new tap ids.

| Room | Stickers and rects (x, y, w, h in scene space) |
| --- | --- |
| living | sofa `home-sofa` at 70, 300, 160, 90 |
| kitchen | stove uses `GeometryConfig.CookerBoundsFor(0)`; table `home-table` at 150, 340, 120, 70 |
| garden | plant `home-plant` at 80, 330, 70, 90 |
| bedroom_main | bed `home-bed` at 80, 300, 170, 100 |
| bedroom_kids | bed `home-kids-bed` at 80, 310, 140, 80 |
| bathroom | sink `home-sink` at 80, 280, 90, 80 |
| shop | counter `market-counter` over `market-register` (245, 248, 110, 50); shelves `market-shelf` over `market-restock` (151, 136, 64, 42) and again at 151, 190, 64, 42 |
| style | chair `salon-chair` at 74, 320, 80, 70; mirror `salon-mirror` at 160, 90, 60, 80; plate window at 260, 70, 70, 80 so the mirror and the window do not share pixels |
| costumes | rack `salon-rack` at 80, 250, 160, 90 |
| mailroom | counter `post-counter` at 40, 160, 220, 80; parcel `post-parcel` at 70, 200, 40, 30 |
| classroom | board `school-board` at 55, 70, 190, 120; desks `school-desk` at 40, 300, 70, 40, and at 120 and 200 on that same y |
| lockers | locker `school-locker` at 45, 120, 90, 170 (room-local; the existing tap is at scene x=405 because the room is the second slice) |
| lab | bench `school-bench` at 45, 205, 90, 80 (room-local; scene x=765 is this room’s offset plus 45) |
| lobby | desk `care-desk` at 40, 250, 140, 70 |
| clinic | bed `care-bed` at 40, 250, 170, 100, covering the existing care-drop bed rect at 400, 250, 170, 100 once the room offset is applied |
| vet | bowl `care-bowl` at 110, 290, 80, 55 (room-local; scene x=830 is this room’s offset plus 110) |

Home band 0 is three rooms side by side, so living, kitchen, and garden x values are local to their 360-wide slice and the builder adds `roomIndex * 360`. The same for salon, school, and care.

#### 10. `unity/DrugasLifeWorld/Assets/Scripts/Presentation/ProceduralItemDrawer.cs` (Delete)

*   **Type / Scope**: Generated item pictures.
*   **Proposed Changes**: Delete the file and its `.meta`. `ItemView` no longer calls it.

#### 11. `unity/DrugasLifeWorld/Assets/Scripts/Presentation/ProceduralAvatarDrawer.cs` (Modify)

*   **Type / Scope**: Generated doll pictures.
*   **Proposed Changes**: Delete `Draw` and `DrawHead`. Keep `SceneBoundsForPose`. Nothing in play mode calls `Draw`.

#### 12. `unity/DrugasLifeWorld/Assets/Tests/EditMode/ProceduralArtTests.cs` (Modify)

*   **Type / Scope**: EditMode checks that assumed a generated doll texture.
*   **Proposed Changes**: Replace `AvatarDrawer_ProducesNonEmptyTexture` with a load of `character-lia` through `StickerCatalog`. Assert the texture exists and its height is at least 170. Keep the style-token and geometry key tests.

#### 13. `unity/DrugasLifeWorld/Assets/Tests/EditMode/StickerAndDragTests.cs` (Create)

*   **Type / Scope**: EditMode tests for the new picture rules.
*   **Proposed Changes**:
    *   Every file in the sticker table loads.
    *   `ForItem("unknown-kind")` returns the generic image, not a null.
    *   `PreviewItemDrop` on a point that `ResolveItemDrop` rejects does not change the live item’s placement.
    *   `PreviewItemDrop` on a point that resolves does not change the live item’s placement either. The live world stays put until release.
    *   A City room with an empty cast, after the scene controller’s ensure step, has one character whose placement room is the active room.
    *   `CharacterView` on Lia has no active `Text` child.

#### 14. `unity/DrugasLifeWorld/ART_BIBLE.md` (Modify)

*   **Type / Scope**: Picture note for the next person.
*   **Proposed Changes**: Add the three layers (plate, sticker, doll), the 170-pixel doll height, the dark-edge rule, and the sentence that Coast and Countryside are unchanged. Do not change the palette hexes already copied from `shared/style-tokens.json`.

### Verification Plan

*   **Compilation/Build**: Unity 6000.7.0f1 compiles `unity/DrugasLifeWorld` with `consoleErrors` 0. Do not clear the console.
*   **Unit Tests**: `unity command --project-path unity/DrugasLifeWorld test run --mode editor --filter "ProceduralArtTests|StickerAndDragTests|ShellNavigationTests" --async-tests true` passes.
*   **Static Analysis & Linting**: No new warning is required to be zero. Existing UAL and CS0618 warnings may remain.
*   **Test Coverage Requirement**: None beyond the tests named above.
*   **E2E/Integration**: Set the Game view to 390×844, enter Play, and capture Title is out of scope. Capture Home (Cozinha and Sala), Mercadinho, Salão, Correio, Escola, and Cuidados. Each City capture shows one doll about a third of the plate tall, an anchor that matches the tab, and no name on the doll. Drag one loose item onto a legal spot and onto an empty spot. The legal drag leaves it and hops. The empty drag puts it back and shows no fail text. Praia and Campo captures stay the current stubs.

--------------------------------------------------------------------------------

*Drafted with EGM*
