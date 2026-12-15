# Stage 8 — Intermediate Zoom Out

**Target:** full `docs/designs/procedural-style-refactor.md`  
**Prior:** `zoom_out_report.md`  
**Also:** `comprehension_report.md`, `critic_report.md`  
**Reviewer:** egm-zoom-out via generalPurpose + persona (native type unavailable)

## Verdict

Stage 5 zoom-out findings **still hold**. Comprehension = gloss-only (apply). Critic: keep minimal Risks + CSS reuse pressure; **reject** exhaustive hit inventory and heavier perf/risk machinery as design scope.

## Findings

### Finding 1 — Major (Stage 5 #1 holds)
Prefer extend existing CSS `--ink` / building vars over parallel `--dlw-*` boot injection unless proven necessary.

### Finding 2 — Major (Stage 5 #2 holds)
Defer three-role `strokeFor` until kitchen prove fails with simpler named palette + optional widths.

### Finding 3 — Major (Stage 5 #3 holds)
Defer createGame redraw timing; ship style first.

### Finding 4 — Major
Minimal Risks & Mitigations section is OK; exhaustive hit-surface catalog in the design is weeds—rely on same-changeset geometry + first-test CUJ.

### Finding 5 — Nit
Defer `artStyleVersion` tests / constant unless needed.

### Finding 6 — Nit
Keep visual card at altitude; API shape flexible until kitchen prove.

### Finding 7 — Nit
Apply comprehension glosses (`leva`, option 1, drawer, bounce, etc.).

### Finding 8 — Nit
Keep age-band acceptance as short mockup checklist, not formal process gates.
