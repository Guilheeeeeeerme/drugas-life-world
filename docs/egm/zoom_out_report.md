# Stage 5 — Initial Zoom Out Review

**Target:** `docs/designs/procedural-style-refactor.md`  
**Mode:** Uninterrupted consolidated review  
**Reviewers:** egm-zoom-out (completed), egm-inventive-catalyst (completed)

## Inventive Catalyst

**No false compromise detected**

Fidelity vs animatability, coherence vs scope, silhouette vs hits, Phaser vs CSS drift, and room richness vs frame budget are treated as explicit locks/deferrals with named alternatives—not unexamined surrender.

## Zoom-Out Findings

### Finding 1 — Major
* **Lens:** egm-zoom-out
* **Affected Scope:** Style token sheet; Map/title CSS; Detailed Plan styleTokens / `--dlw-*` boot injection
* **Finding:** CSS already has `--ink`, `--cream`, building `--facade`/`--roof`/`--door`. Parallel `--dlw-*` injection duplicates that pattern.
* **Recommendation:** Prefer extending existing CSS vars (+ shared Phaser palette feeding `layout.ts`) unless boot injection is proven necessary.

### Finding 2 — Major
* **Lens:** egm-zoom-out
* **Affected Scope:** Stroke roles / `strokeFor` API
* **Finding:** Three-role stroke enum may overbuild on `layout.ts` helpers that already centralize ink/width-2. Named palette + optional width (thicker figure only in characterArt) may suffice until kitchen prove shows otherwise.
* **Recommendation:** Put palette next to/feeding `layout.ts`; escalate to role enum only if two widths/inks fail kitchen prove.

### Finding 3 — Major
* **Lens:** egm-zoom-out
* **Affected Scope:** createGame redraw ~8 ms warn
* **Finding:** Premature instrumentation for first visual cutover; root risk is silhouette/hit and age-band, not proven redraw cost.
* **Recommendation:** Ship style first; add timing only if drag feels bad on device.

### Finding 4 — Nit
* **Lens:** egm-zoom-out
* **Affected Scope:** `artStyleVersion`
* **Finding:** Cheap but unused by gameplay/persistence.
* **Recommendation:** Defer constant/tests or note in ASSETS.md only.

### Finding 5 — Nit
* **Lens:** egm-zoom-out
* **Affected Scope:** Technical Plan altitude
* **Finding:** Helper signature detail belongs in Detailed Plan, not the locked visual card.
* **Recommendation:** Keep high-level card at altitude; leave API shape flexible until kitchen prove.

## Reuse noted
`layout.ts`, `characterArt.ts`, `sceneCharacters.ts`, `shell.ts`/`styles.css`, `createGame.ts` backdrop split — extend in place; Alt G correctly rejected forked stroke APIs.
