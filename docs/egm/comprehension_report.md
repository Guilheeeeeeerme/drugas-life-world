# Stage 6 — Comprehension Test

**Target:** `docs/designs/procedural-style-refactor.md`  
**FeatureRange:** 1..237  
**DetailedRange:** 238..End  
**GoldfishContext:** none (self-containment only)  
**Reviewer:** egm-comprehension (completed)

## FeatureRange paraphrase

This section proposes one visual cutover for Drugas Life World: restyle code-drawn characters, apartment/market interiors, movable items, and the current HTML/CSS map (including title neighborhood tiles) into one stroke/palette language aimed at girls and boys 12+ (“mocinha”), matching a locked bedroom mood mockup while keeping avatars on an animatable procedural kit and preserving the first-test sandwich gameplay loop. It rejects new avatar image pipelines, spinning-globe navigation, outfit customization, and non-animatable webtoon fidelity. Per the document, today’s look is soft muted “stationery card” preschool (bean bodies, dot eyes, nursery rooms); animation works only via Phaser Graphics redraw, expression swaps, and pose height; map/title facades live in `shell.ts` / CSS; rooms use backdrop vs clear-and-rebuild foreground Graphics; saves stay on `SCHEMA_VERSION = 1` with appearance hex tints. Architecture locks a style-token module (stroke roles + palette + `artStyleVersion`), shared layout helpers, a ~4.5–5-head girl/boy kit with paired hit/equip updates, and boot-time CSS variable injection from TypeScript tokens; many alternatives are rejected in favor of that lock.

## DetailedRange paraphrase

This section turns the lock into a file-by-file implementation plan: create `styleTokens.ts` (version, palette, stroke roles, `cssVariableMap`), migrate `layout.ts` helpers to role-based strokes and jewel/dusk interiors, rebuild `characterArt.ts` / `sceneCharacters.ts` together for silhouette and hit anchors, lightly restyle `itemArt.ts`, restyle `apartment.ts` (kitchen first) and `market.ts`, optionally warn on slow redraws in `createGame.ts`, inject CSS vars from `main.ts` into `styles.css` / `shell.ts` building classes, retune defaults in `initial.ts` if needed, update docs and tests, and leave persistence/schema, outfit UI, and salon/post gameplay unlocks alone. Verification is typecheck, unit, e2e (sandwich loop mandatory), a visual/manual checklist against the two mockups, and a mobile/throttled performance spot-check, in a fixed nine-step order.

## Findings

### Finding 1 — Major
* **Scope:** Alternative A — term `leva`
* **Issue:** Portuguese delivery jargon undefined for a fresh reader.
* **Fix:** Replace with “this delivery / this pass.”

### Finding 2 — Major
* **Scope:** Non-functional notes — `option 1`
* **Issue:** Numbered option never enumerated in-document.
* **Fix:** Spell out “procedural approximation” without dangling option index, or list options 1–3 briefly.

### Finding 3 — Major
* **Scope:** Goals / CUJs — `character drawer`
* **Issue:** UI surface assumed known.
* **Fix:** One sentence defining the character drawer + portrait canvas.

### Finding 4 — Major
* **Scope:** createGame plan — `bounce`
* **Issue:** Runtime flag never introduced.
* **Fix:** Gloss as item drop hop animation / dirty redraw trigger.

### Finding 5 — Major
* **Scope:** Alternative F — `Goldfish zoom-out`
* **Issue:** Process jargon undefined.
* **Fix:** “Rejected in prior YAGNI/zoom-out design review” or drop the label.

### Finding 6 — Nit
* **Scope:** `Restaurar` / `Em breve`
* **Issue:** Untranslated UI strings.
* **Fix:** Gloss in parentheses.

### Finding 7 — Nit
* **Scope:** CUJ 1 — `Lia`
* **Issue:** Cast member assumed.
* **Fix:** “default character Lia (first-test cast).”

### Finding 8 — Nit
* **Scope:** characterArt — `Brush`
* **Issue:** Type name assumed.
* **Fix:** “shared Brush adapter for Canvas portrait.”
