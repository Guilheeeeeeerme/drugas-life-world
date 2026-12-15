# Stage 7 — Critic Review

**Target:** `docs/designs/procedural-style-refactor.md` FeatureRange 1..237  
**Reviewers:** egm-design / egm-structural / egm-style via generalPurpose + persona files (native EGM types unavailable mid-run; fallback per harness docs)  
**Standards:** feature-spec-standard (design + structural)

## Prioritized findings

### Blocker — Missing Risks & Mitigations section
* **Lenses:** egm-design, egm-structural
* **Scope:** FeatureRange overall
* **Issue:** Standard requires explicit Risks & Mitigations; geometry/perf/compat notes are scattered, not a failure-mode catalog.
* **Recommendation:** Add Risks & Mitigations (age-band fail, hit miss, CSS dual-token/FOUC, fidelity gap vs mockups, all-or-nothing cutover).

### Major — Alternatives “Rejected by author” without links
* **Lenses:** egm-design, egm-structural, egm-style (redundancy nit)
* **Scope:** Alternatives A–M
* **Issue:** Attribution without issue/PR; also redundant under Reason for Rejection.
* **Recommendation:** Technical rejection reasons only; drop author-as-authority (or cite durable artifact).

### Major — `--dlw-*` vs existing CSS tokens
* **Lens:** egm-design (aligns Stage 5 zoom-out)
* **Scope:** Map/title CSS bridge
* **Issue:** Parallel namespace vs existing `--ink` / building vars; migration/FOUC unanalyzed.
* **Recommendation:** Extend existing CSS vocabulary or document why parallel namespace is required.

### Major — Subjective age-band acceptance
* **Lens:** egm-design
* **Scope:** CUJ 2 / Goals
* **Issue:** “Reads 12+” is glance-vs-JPG without go/no-go rubric or fail path.
* **Recommendation:** Short acceptance checklist + fail path after kitchen prove.

### Major — Uncalibrated perf numbers / hyperbolic wording
* **Lenses:** egm-design, egm-style
* **Scope:** Performance budget
* **Issue:** 16 ms / 8 ms / 2× without baseline; “thermal meltdown” hyperbole.
* **Recommendation:** Optional post-prove instrumentation; dry wording.

### Major — Incomplete hit-geometry inventory
* **Lens:** egm-design
* **Scope:** Geometry lock / CUJ 1
* **Issue:** Process intent without listing every interaction anchor.
* **Recommendation:** Inventory avatar/item/furniture hit surfaces + verify step.

### Major — Comprehension carry-overs (self-containment)
* See `comprehension_report.md`: `leva`, `option 1`, character drawer, `bounce`, Goldfish jargon.

### Style Majors / Nits (selected)
* Packed Overview sentence; “toy” / “marketing beat”; slang “oval soup”; Portuguese UI gloss; `Brush`/`Lia` assumed knowledge.

## Failed Reviewers
none (fallback GP + persona completed for all three)
