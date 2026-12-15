# Stage 9 — Implementation Readiness Test

**Target:** DetailedRange `docs/designs/procedural-style-refactor.md` L238–End  
**Reviewers:** egm-implementation-readiness, egm-codebase-details, egm-style via generalPurpose + personas  
**Standards:** implementation-readiness-standard (IR + codebase-details)

## Blockers

### B1 — No concrete token / CSS inventory
* **Lenses:** implementation-readiness (+ Stage 5/8 CSS reuse)
* **Citation:** Detailed Plan §1 `styleTokens.ts`; §9–10 `main.ts` / `styles.css`
* **Issue:** Brand hexes, stroke widths, `--dlw-*` map unspecified; existing `--ink`/`--facade` coexistence unresolved.
* **Need:** Token table (name, Phaser #, CSS var, usage) + injection host + mapping to existing CSS vars.

### B2 — No numeric silhouette ↔ hit recipe
* **Lens:** implementation-readiness
* **Citation:** Detailed Plan §3–4 `characterArt` / `sceneCharacters`
* **Issue:** ~4.5–5 heads is qualitative; current code has concrete rise/bounds/radii.
* **Need:** Target rise/bounds/hand/equip numbers (or derive-and-freeze step before room coding).

## Majors

### M1 — layout.ts dual migration forks
* **Citation:** §2 Proposed Changes (“aliases or replace”; “role or explicit”)
* **Need:** One strategy + locked helper signatures.

### M2 — Room/item color recipes underspecified
* **Citation:** §5–7 apartment/market/itemArt
* **Need:** At least kitchen token→fill map; which geometry stays byte-stable.

### M3 — CSS bridge vs existing building vars
* **Citation:** §10; codebase `.building--*` already uses `--facade`/`--roof`/`--door`
* **Need:** Exact var mapping; FOUC/fallback policy.

### M4 — Optional createGame warn / artStyleVersion
* **Citation:** §8; zoom-out says defer
* **Need:** Drop from this pass or hard-spec sample site + DEV guard.

### M5 — Soft e2e allowlist (“modify if needed”)
* **Citation:** §17–18
* **Need:** Fixed allowlist or explicit out-unless-red rule with paths.

### M6 — Wrong defaults file
* **Lens:** codebase-details
* **Citation:** §12 `initial.ts` vs real defaults in `characters.ts`
* **Need:** Retune `src/characters/characters.ts` (and call out Restaurar/save merge behavior).

### M7 — Geometry lock file boundary incomplete
* **Lens:** codebase-details
* **Citation:** §3–4 omit `characters.ts` pose/floor spots, `createGame.ts` item grab radii, e2e hard-coded taps
* **Need:** Include those surfaces or explicitly freeze numbers.

### M8 — Observability / hit overlay demoted vs Open Questions
* **Lens:** codebase-details
* **Citation:** §4 optional overlay; Open Questions baseline overlay
* **Need:** Align: flag name or defer Open Question.

### M9 — Style: subjective 12+/jewel language in Detailed Plan
* **Lens:** egm-style
* **Citation:** Manual checklist / Proposed Changes aesthetic phrases
* **Need:** Tie to mockup paths + token constraints.

## Nits
* characters.test.ts has no rise/bounds asserts today — fix plan wording.
* “north star” / “limb sausages” / “light pass” / EGM footer — dry up.
* Injection host documentElement vs `#app` — pick one.
* Defaults “if needed” — state trigger or mandate.

## Compat note
SCHEMA_VERSION = 1 + appearance Record claim holds if no new appearance keys (code-backed).
