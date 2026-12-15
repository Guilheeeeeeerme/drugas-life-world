# Consolidated Review Report

**Target:** `docs/designs/procedural-style-refactor.md`  
**Mode:** Uninterrupted (Stages 5→6→7→8→9)  
**Date:** 2026-12-14  
**Split:** FeatureRange 1..237; DetailedRange 238..End  
**Harness note:** Stages 5–6 used native EGM reviewer types; Stages 7–9 used `generalPurpose` + persona/standard files after EGM types dropped from the Task enum mid-run.

## Stage reports

| Stage | File | Status |
| --- | --- | --- |
| 5 Initial Zoom Out | `zoom_out_report.md` | completed |
| 6 Comprehension | `comprehension_report.md` | completed |
| 7 Critic | `critic_report.md` | completed |
| 8 Intermediate Zoom Out | `intermediate_zoom_out_report.md` | completed |
| 9 Implementation Readiness | `implementation_readiness_report.md` | completed |

## Consolidated action items

### 🔴 Blocker

1. **Add Risks & Mitigations (minimal)**  
   - **Citation:** FeatureRange lacks Risks section — standard gap (`critic_report.md` Blocker; `feature-spec-standard` Risks).  
   - **Action:** Short failure-mode list (age-band miss, hit miss, CSS drift/FOUC, fidelity gap vs mockups, all-or-nothing cutover) with detection/containment. Do **not** expand into exhaustive hit catalogs (`intermediate_zoom_out_report.md` Finding 4).

2. **Freeze token + CSS inventory (or drop `--dlw-*`)**  
   - **Citation:** Detailed Plan §1 / §9–10; Stage 5/8 Major on dual CSS namespaces; IR Blocker B1.  
   - **Action:** Either extend existing `--ink` / `--facade`/`--roof`/`--door` as the bridge (preferred by zoom-out) **or** publish a full token table + injection map. Resolve Phaser `INK` vs CSS `--ink` mismatch.

3. **Freeze numeric silhouette ↔ hit recipe**  
   - **Citation:** Detailed Plan §3–4; IR Blocker B2; current `avatarRise` / bounds / `handX` in code.  
   - **Action:** Target numbers for rise/bounds/hands/equip/consume before coding rooms; include or freeze `characters.ts` pose floors and `createGame.ts` item grab radii (IR M7).

### 🟡 Major

4. **Pick one `layout.ts` migration path**  
   - **Citation:** Detailed Plan §2 “or” forks; IR M1; Stage 5 Finding 2.  
   - **Action:** Prefer named palette + optional width feeding `layout.ts`; escalate to three stroke roles only if kitchen prove fails. Lock helper signatures.

5. **Kitchen (then rooms) token→fill map**  
   - **Citation:** Detailed Plan §6–7; IR M2.  
   - **Action:** Assign tokens to kitchen fills; list which prop bounds stay byte-stable.

6. **Doc self-containment glosses**  
   - **Citation:** `comprehension_report.md` Findings 1–5 (`leva`, `option 1`, character drawer, `bounce`, Goldfish jargon).  
   - **Action:** One-sentence definitions / English replacements in FeatureRange.

7. **Rewrite Alternatives rejections without unlinked “author”**  
   - **Citation:** Alternatives Rule; critic/structural Majors.  
   - **Action:** Technical rejection reasons only.

8. **Correct defaults file + save/restore behavior**  
   - **Citation:** Detailed Plan §12 vs `characters.ts`; codebase-details M1/M7.  
   - **Action:** Edit `src/characters/characters.ts`; document saved-hex vs Restaurar defaults.

9. **Drop or hard-spec optional redraw warn / artStyleVersion**  
   - **Citation:** Stage 5 Findings 3–4; IR M4.  
   - **Action:** Default drop for this pass (zoom-out).

10. **Tighten e2e allowlist wording**  
    - **Citation:** Detailed Plan §17–18; IR M5.  
    - **Action:** Named paths in-scope for breakage fixes, or out-unless-red.

11. **Age-band acceptance = short mockup checklist**  
    - **Citation:** CUJ 2; critic Major; Stage 8 Finding 8.  
    - **Action:** Minimal checklist vs two mockups; no heavy process gate.

### 🟢 Nit

12. Gloss `Restaurar` / `Em breve` / `Lia` / `Brush`.  
13. Split packed Overview; drop “thermal meltdown,” “toy,” “marketing beat,” “oval soup.”  
14. Fix characters unit-test guidance (no rise asserts today).  
15. Pick injection host (`documentElement` vs `#app`) if injection kept.  
16. Dry Detailed Plan slang (“north star,” “limb sausages,” “light pass”); drop EGM footer from plan body.

## Traceability matrix

| Consolidated item | Stage sources |
| --- | --- |
| B1 Risks section | Stage 7 design + structural Blocker |
| B2 Token/CSS inventory | Stage 5 F1, Stage 8 F1, Stage 9 IR B1 + M3 |
| B3 Silhouette numbers | Stage 9 IR B2 + M7 |
| M4 layout path | Stage 5 F2, Stage 8 F2, Stage 9 IR M1 |
| M5 kitchen fills | Stage 9 IR M2 |
| M6 glosses | Stage 6 F1–5, Stage 8 F7 |
| M7 Alternatives hygiene | Stage 7 design/structural |
| M8 defaults file | Stage 9 codebase-details |
| M9 drop perf/version | Stage 5 F3–4, Stage 8 F3/F5, Stage 9 IR M4 |
| M10 e2e allowlist | Stage 9 IR M5 |
| M11 age checklist | Stage 7 design, Stage 8 F8 |
| Nits | Stage 6 F6–8, Stage 7 style, Stage 9 style |

## Inventive note

Stage 5 inventive-catalyst: **No false compromise detected** on fidelity vs animatability locks already in the design.
