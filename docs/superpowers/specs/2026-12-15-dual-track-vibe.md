# Dual-track vibe policy

**Date:** 2026-12-15  
**Status:** Active during Phaser → Unity migration

## Principle

Two clients, one contract. The Phaser lab proves look and loop quickly; Unity is the ship target. Runtimes are not shared—`shared/` JSON and domain logic stay aligned.

## Rules

1. **Lab first** — Visual and gameplay experiments land in the Vite+Phaser app unless they are Unity-only (platform APIs, native input).
2. **Playwright gates** — Lab changes that affect player-visible behavior need passing `npm run test:e2e` before promotion.
3. **Promote, don’t dual-maintain** — Once tokens/geometry/fixtures are proven in lab tests, port into `unity/DrugasLifeWorld`; avoid divergent magic numbers.
4. **Keep the lab** — Do not remove the Phaser app until Unity ship parity is agreed complete.
5. **Unity feel** — Use `craft-game-floors` (and related Unity skills) for playable-floor/shell work in the ship client.

## Entrypoints

- Lab: `npm run dev` → `/drugas-life-world/`
- Ship: open `unity/DrugasLifeWorld` in Unity 6 (Cloud project `Drugas Life World`)