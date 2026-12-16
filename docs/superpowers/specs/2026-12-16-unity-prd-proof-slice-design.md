# Unity PRD-proof playable slice — design

* **Author:** Guilheeeeeeerme  
* **Date:** 2026-12-16  
* **Status:** Approved (brainstorm lock)  
* **Parent design:** [`docs/designs/dollhouse-pack-fusion.md`](../../designs/dollhouse-pack-fusion.md)  
* **PRD intake:** [`docs/egm/prd_intake_comparison.md`](../../egm/prd_intake_comparison.md)

## Problem

The City pack contracts and many Unity builders already exist on `city-pack`, but Play Mode reads as a weak demo: sparse rooms, weak drag feedback, unclear pretend loop. That does not prove PRD A (dense City secrets), PRD B (multi-place map + parental), or PRD C (farm/community fantasy without meters).

## Decisions (locked 2026-12-16)

| Topic | Choice |
| --- | --- |
| Track priority | **Unity-first** (lab mirrors contracts after the Unity milestone) |
| Slice shape | **City deep + playable Coast/Countryside stubs** on the map |
| Quality bar | **Look + feel + one mandatory pretend loop** |
| Approach | **Vertical slice: keep domain/`shared/`; rewrite Unity presentation feel-kit** |

## Goal

A ~15-minute Unity Editor Play Mode session that a child (or adult pretending) can complete without play-surface instructional text, and that clearly samples all three PRD families under the dollhouse spine.

## Non-goals

* Full Coast/Countryside content packs  
* Farm energy/gold/skill meters or top-down RPG camera  
* Multitouch  
* Store/APK publish  
* Full Phaser visual parity in this milestone  
* Perfect polish of every City building (market/salon “good enough”)

## Session proof matrix

| PRD | Proof in session | Unity surface |
| --- | --- | --- |
| **A** | Dense two-floor home; ≥1 discovery fills mural | `apartment` + shell mural |
| **B** | Multi-building map; school **or** care playable; parental lock | Hub + one extra building + parental panel |
| **C** | Enter Countryside stub: plot toy + one shelf slot; no meters | Stub farm/shelf building(s) |

### Mandatory City loop (icon-first)

1. Map → Home  
2. Summon character from drawer  
3. Drag food/clothes with accept hop / SFX / reaction  
4. Elevator to other floor band  
5. Complete one discovery → mural silhouette  
6. Post gift claim (player-fired day offset OK)  
7. Map → Coast **or** Countryside stub → one toy → exit cleanly  

## Architecture

* **Keep:** `Drugas.Domain`, golden fixtures under `Resources`, pack manifests / world rules from the fusion design.  
* **Rewrite/elevate:** Unity presentation feel-kit — gesture/drop juice, room density, camera/elevator, shell/map chrome, SFX, stub scenes.  
* **Defer lab:** Phaser remains the contract lab but is not the craft priority until wave **U6**.  
* **Craft floors:** Follow `craft-game-floors` (art bible, juice, audio, menus/saves) as the Unity craft bar for this slice.

## Implementation waves (Unity-first)

| Wave | Deliverable |
| --- | --- |
| **U0** | Restore point; 3-line art bible + palette; baseline look/feel score; SampleScene always boots `AppShell` |
| **U1** | Feel: gesture/drop feedback; elevator/camera bands |
| **U2** | Look: densify home props/surfaces; readable drawer/characters |
| **U3** | City loop: discovery→mural, post gift, school **or** care well done |
| **U4** | Map stubs: Coast (1 room + 1 toy), Countryside (plot + 1 shelf slot) |
| **U5** | Parental + save/resume smoke + filmable 15-min checklist |
| **U6** | Mirror any contract changes into `shared/` + minimal lab typecheck/unit |

## Done criteria

1. Play Mode, zero console errors on the checklist path  
2. § session checklist filmable without play-surface instructional text  
3. Home: two bands + elevator + drawer + drop hop/SFX  
4. ≥1 discovery → mural; ≥1 gift claim  
5. School **or** care clearly playable  
6. Coast + Countryside stubs enterable with one real interaction each; no broken deep links  
7. Parental: lock + audio + advance-day; factory wipe ≠ restore  
8. Look above U0 baseline  
9. U6 contract mirror complete before calling the milestone done in-repo  

## Risks

| Risk | Mitigation |
| --- | --- |
| Lab rot under Unity-first | U6 required before “done” |
| Fake map stubs | Each stub needs a real interaction + clean exit |
| Scope creep | Market/salon good-enough; effort on home + one City building + stubs |
| Art thrash | Art bible in U0 before densify |

## EGM note

This is a **craft/ship milestone** on top of the approved fusion design, not a new genre. Rich Coast/Countryside packs still need their own EGM draft/review cycle later.

## Spec self-review

* No TBD placeholders in decisions or done criteria.  
* No contradiction with dollhouse spine / no meters.  
* Scope bounded to one filmable session + stubs.  
* Parent design remains authority for world rules.
