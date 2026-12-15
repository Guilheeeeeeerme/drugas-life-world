# City school and care activity mini-specs

* **Status:** Accepted for Wave 1b implementation
* **Date:** 2026-12-15
* **Authority:** `docs/designs/dollhouse-pack-fusion.md` and `docs/designs/dollhouse-verb-inventory.md`

These activities use only tap, drag/drop, open/close, character travel, and expression/reaction feedback. They add no score, health, energy, timer pressure, discovery key, locked room, or required visible instructional text. Invalid play leaves the world unchanged and returns the dragged object with ordinary reject feedback.

## School (`school`)

Rooms appear in this order: `classroom`, `lockers`, `lab`. All remain reachable without completing an activity.

### Classroom board

| Field | Contract |
| --- | --- |
| Prop | `school-classroom-board`, `PropState.kind = "school-board"` |
| Gesture | Tap the board or its accessible icon hit target. |
| Sequence | `mode` cycles `0 → 1 → 2 → 3 → 0`: blank, sun, house, stars, blank. |
| Feedback | The board drawing changes immediately; ordinary tap sound may play. |
| Save effect | Persist only the board's existing `PropState.mode`. |
| Rejection/repetition | Every tap is valid, including repeated taps and taps while a character is present. No recipe or item is required. |
| E2E proof | Enter School, tap the board through all four states, reload, and observe the saved drawing. No words are needed. |

### Locker storage

| Field | Contract |
| --- | --- |
| Prop/container | `school-lockers-locker`, `PropState.kind = "school-locker"`, initially closed. |
| Gesture | Tap to open/close; drag portable items into or out of the open locker. |
| Capacity | At most three items whose placement is `container` with this `containerId`. Count items, not visual width. |
| Accepted items | Existing portable `WorldItem` objects, excluding the locker itself and any placement that would create a container ancestry cycle. Characters and fixed props are not items and cannot be inserted. |
| Feedback | Door/open handle and contents follow `open`; accepted items bounce into place; full/closed/incompatible drops snap back and set the ordinary local drop-reject diagnostic. |
| Save effect | Existing `open`, item placements, and container coordinates only. Closing never deletes or resets contents. |
| Rejection/repetition | A fourth item, a closed-locker drop, an invalid item ID, or an ancestry cycle changes nothing. Repeated open/close is always safe. |
| E2E proof | Open the locker, store the two foam bottles and chalk, close/reopen and reload to prove contents remain; attempt a fourth item and prove it stays outside. |

Initial school items:

- `school-chalk`, kind `chalk`, on the `classroom` `floor` surface.
- `school-foam-blue`, kind `foam-blue`, on the `lab` `lab-shelf` surface.
- `school-foam-yellow`, kind `foam-yellow`, on the `lab` `lab-shelf` surface.

### Lab foam mixing

| Field | Contract |
| --- | --- |
| Prop/container | `school-lab-mixer`, `PropState.kind = "foam-mixer"`, open for drops. |
| Gesture | Drag one blue and one yellow foam bottle into the mixer, then tap it. Drag the resulting foam out or leave it inside. |
| Capacity | At most two input items in the mixer. The only recipe inputs are `foam-blue` + `foam-yellow`, one of each, in either insertion order. |
| Output | Remove the two input items (`placement.kind = "removed"`) and create one kind `foam-green` item in the mixer through the existing recipe pipeline. Its ID is the usual `<first-input-id>-prepared`, with the existing numeric suffix on collision; insertion order does not change the output kind or ingredients consumed. |
| Feedback | Bottles sit in the bowl; a valid tap produces a brief foam animation and green foam. An incomplete or invalid mix wobbles without consuming anything. |
| Save effect | Existing item placements plus mixer `PropState.mode` (`0` idle, `1` mixed) and optional animation `until`; no discovery/mural mutation. |
| Rejection/repetition | One bottle, two of the same color, a third ingredient, a non-foam item, or a tap after completion changes no ingredients. The green foam remains movable and never gates the room. Restore resets this native recipe to its initial bottles. |
| E2E proof | Mix blue + yellow in both possible insertion orders across fresh/restored states; verify green foam, persistence after reload, and unchanged ingredients after wrong-item and same-color attempts. |

## Care (`care`)

Rooms appear in this order: `lobby`, `clinic`, `vet`. Human and pet care are parallel optional toys; neither unlocks the other or any map destination.

### Lobby reception bell

| Field | Contract |
| --- | --- |
| Prop | `care-lobby-bell`, `PropState.kind = "care-bell"`. |
| Gesture | Tap the bell or its accessible icon hit target. |
| Feedback | Bell bounce and optional synthesized ding. `mode` alternates `0/1` so the state is inspectable; animation `until`, when used, is cosmetic only. |
| Save effect | Persist the existing prop fields; no appointment, queue, money, or waiting timer. |
| Rejection/repetition | Every tap is safe, including rapid repeated taps. |
| E2E proof | Tap the bell twice and observe state/visual response; navigate freely to clinic and vet. |

### Clinic bandage play

| Field | Contract |
| --- | --- |
| Tool | `care-bandage`, kind `bandage`, initially on the `clinic` `care-tray` surface. |
| Target prop | `care-clinic-bed`, `PropState.kind = "clinic-bed"`. |
| Prerequisite | At least one resident/custom character placed in `care` / `clinic`. The patient is the character whose room position is nearest the bed center; ties resolve by character ID. |
| Gesture | Bring a character through the existing drawer, then drag the bandage onto the bed. |
| Feedback | On success the nearest patient smiles and a heart/reaction bounce appears. The bandage is consumed as pretend supplies, not as a health transaction. |
| Save effect | Set the bandage placement to `removed`; set the selected character's existing `expression` to `smile`. Do not add health, diagnosis, currency, or patient-progress fields. |
| Capacity/rejection | One bandage application per drop. Wrong item, no patient, a patient in another room/building, or an already removed bandage leaves state unchanged and snaps the item back. |
| Restore | Restore replenishes the native bandage and resets native-only bed state while preserving characters and other matrix keep-set data. |
| E2E proof | Summon Lia in clinic, drag the bandage to the bed, and verify her saved smile and consumed bandage after reload. Repeat without a patient and with chalk to prove harmless rejection. |

### Vet treat play

| Field | Contract |
| --- | --- |
| Pet | `care-pet`, kind `mascot`, initially on the `vet` `floor` surface. It uses the existing portable mascot rules and can travel like other items. |
| Tool | `care-pet-treat`, kind `pet-treat`, initially on the `vet` `care-tray` surface. |
| Target prop | `care-vet-bowl`, `PropState.kind = "vet-bowl"`, initially `mode = 0`. |
| Prerequisite | `care-pet` must have an active `surface` placement in `care` / `vet`; a pet packed away, in another building/room, or removed does not count. |
| Gesture | Drag the treat onto the bowl while the pet is in the vet room. |
| Feedback | On success the bowl fills (`mode = 1`) and the pet performs the existing mascot heart/bounce reaction. |
| Save effect | Set the treat placement to `removed` and bowl `mode = 1`; no hunger, health, friendship score, or countdown is added. |
| Capacity/rejection | The bowl accepts one `pet-treat` application. Wrong item, missing/moved pet, removed treat, or an already filled bowl leaves state unchanged. Tapping the filled bowl toggles it back to `0` for continued pretend without restoring/consuming another item. |
| Restore | Restore replenishes the native treat/pet and resets the bowl to `0`; player-moved matrix keep-set behavior still applies to the pet as an item. |
| E2E proof | Drag the treat to the bowl with the pet present and verify treat removal plus bowl/pet reaction after reload; move the pet out and verify a second native/test treat is rejected without consumption. |

## Shared rejection and accessibility rules

- Drop rejection reasons reuse the Wave 0 local diagnostic vocabulary (`container-closed`, `container-full`, `incompatible-target`, `missing-actor`, `invalid-item`, `no-target`) and remain nullable/local-only.
- Every fixed activity has an accessible button name and a minimum 44 CSS-pixel equivalent target; visible feedback is pictorial/animated rather than instructional prose.
- Activities use the current single-primary pointer. Additional pointers remain ignored by the existing gesture layer.
- No activity writes `WorldState.secrets`; the four-entry mural is unchanged.
