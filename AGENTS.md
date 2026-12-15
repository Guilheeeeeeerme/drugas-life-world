# Agent workflow

Dual-track: experiment look/loop in the Vite+Phaser app (`npm run dev`) with Playwright gates; port proven tokens/geometry/domain into `unity/DrugasLifeWorld`. Load `craft-game-floors` for Unity feel/shell work. Never delete the Phaser lab while Unity ship is incomplete.

## Tracks

| Track | Path | Use for |
|-------|------|---------|
| **Vibe lab** | Repo root (Vite + Phaser) | HMR spikes, visuals, loops, `npm run test:e2e` gates |
| **Ship** | `unity/DrugasLifeWorld` | Native iOS/Android/PC builds |

## Promotion rule

Shared contracts live in `shared/` (`packs/`, `style-tokens.json`, `geometry.json`, `fixtures/`). Change lab first; run `npm run typecheck`, `npm run test:unit`, and `npm run test:e2e` before copying numbers or draw recipes into Unity.

Current content wave is **City only**. Do not author Coast/Countryside content without a separate approved design review.

## Domain

Pure world rules: TypeScript in `src/world/`, `src/characters/`, `src/content/` — mirror 1:1 in C# under Unity with the same golden JSON fixtures.

## Skills

- **Phaser lab:** existing repo scripts and Playwright tests.
- **Unity ship:** `craft-game-floors`, `unity-cli`, `configure-2d-pixel-perfect` as needed.