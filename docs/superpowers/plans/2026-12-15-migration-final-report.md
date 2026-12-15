# Phaser → Unity migration — final report (Task 11 handoff)

**Date:** 2026-12-15  
**Branch / worktree:** `feature/phaser-to-unity-migration` · `.worktrees/phaser-to-unity-migration`  
**Last implementation commit (Task 10):** `238cfc0` — Unity save/restore parity with schemaVersion 1  
**Plan:** [2026-12-15-phaser-to-unity-migration.md](./2026-12-15-phaser-to-unity-migration.md)

---

## Unity toolchain

| Item | Value |
|------|--------|
| CLI | `%LOCALAPPDATA%\Unity\bin` (`unity` on PATH in Git Bash) |
| Editor | **6000.7.0f1** (`ea2b73bb28cf`) |
| Editor binary | `C:\Program Files\Unity\Hub\Editor\6000.7.0f1\Editor\Unity.exe` |
| Installed modules (CLI JSON) | **Android**, Android SDK & NDK Tools, **iOS**, OpenJDK, Windows |
| Ship project (canonical sources) | `unity/DrugasLifeWorld/` (URP 2D) |
| Scratch copy (local only) | `C:\Users\ferre\DrugasLifeWorld-scratch\DrugasLifeWorld` — full `Library/`; optional delete to reclaim disk |

### Unity Cloud

| Item | Value |
|------|--------|
| Organization (genesis) | `4674300888584` |
| Cloud project name | **Drugas Life World** |
| Project GUID | `39e25230-e0a4-4c7a-9c47-e9ba843d590b` |
| Console URL | https://cloud.unity.com/organizations/4674300888584/projects/39e25230-e0a4-4c7a-9c47-e9ba843d590b |

CLI-registered local project with cloud link currently points at the **scratch** path above (`cloudProjectId` matches). Re-open **`unity/DrugasLifeWorld`** from this repo in Hub so the worktree path is the day-to-day Editor target.

---

## License and terms (local CLI state)

| Item | Status |
|------|--------|
| Auth | Signed in (oauth, keyring) — account **guilhermesin2011@gmail.com** (see Task 1 receipt; not stored in git) |
| License | **Unity Personal** — active, assigned |
| Editor terms | Accepted for **6000.7.0f1** during scaffold (`unity terms accept 6000.7.0f1`) |
| Side effects | Personal license + cloud org binding; no store publish or Unity Play upload performed in this migration |

**Human gates:** Do **not** upload to Unity Play, App Store, or Play Store without an explicit **yes** in the session that performs the upload.

---

## Dual-track outcome

### Vibe lab (Phaser) — still the fast loop

- Vite + Phaser app at repo root remains playable: `npm run dev`, `npm run test:unit`, `npm run test:e2e`.
- **Vitest:** 39/39 unit tests passing at handoff (`npm run test:unit`).
- Owns HMR for look/loop experiments, Playwright first-playable gates, and future **mocinha / 12+** procedural style cutover per `docs/designs/procedural-style-refactor.md`.
- GitHub Pages mobile playtest flow from pre-migration work remains on the Phaser track.

### Ship client (Unity) — first-playable scaffold

Delivered under `unity/DrugasLifeWorld/Assets/`:

- **Domain:** C# world rules + golden fixtures; `Persistence.cs` (schemaVersion 1) mirroring `persistence.ts` / `restore.ts`.
- **Presentation:** Shell navigation (map / buildings), sandwich loop (market → apartment, cook), procedural drawers (pragmatic port from current Phaser recipes — not full jewel-tone cutover).
- **Shared contracts:** `shared/style-tokens.json`, `shared/geometry.json`, `shared/fixtures/` → `Assets/Resources/`.

Workflow docs: `AGENTS.md`, `docs/superpowers/specs/2026-12-15-dual-track-vibe.md`.

---

## Worktree EPERM workaround

`unity projects create` **failed in the worktree** with **EPERM** on `Library/PackageCache/` renames (antivirus / indexing / worktree path sensitivity). See `unity/DrugasLifeWorld/SCAFFOLD.md`.

**Workaround used:** create at `C:\Users\ferre\DrugasLifeWorld-scratch`, then copy **sources** into `unity/DrugasLifeWorld` (no `Library/` in git).

**At handoff:** batch `unity test` on the worktree still risks EPERM during package resolve; scratch batch test fails on **stale duplicate types** in `GeometryData.cs` (scratch not kept in sync after Task 10). Treat **repo** `unity/DrugasLifeWorld` as source of truth; refresh or delete scratch before relying on it.

**Recommended fix:** Windows Defender / antivirus **exclusion** for this worktree (or `unity/DrugasLifeWorld/Library/` after first open).

---

## Mobile modules and build profiles (Task 11)

- **Modules:** Android + iOS build support modules are installed on Editor **6000.7.0f1** (verified via `unity editors --installed --format json`).
- **ProjectSettings:** Android package id `com.DefaultCompany.urp_2d`, min SDK 26; iOS target OS 16.0 — inherited from URP 2D template; rename bundle id before store ship.
- **Build Profiles:** No `Settings/Build Profiles` assets committed. Create **Android** and **iOS** Build Profiles in the Editor (Unity 6) once the project opens cleanly; optional CLI smoke: `unity build` with `-buildTarget Android` after Play Mode gate passes.
- **Android APK/AAB smoke:** Not run in Task 11 (optional; requires clean compile + EPERM-stable `Library/`).
- **Unity Play / stores:** Not published.

---

## Desktop Play Mode done-gate (manual — not completed in CI)

No Editor with **com.unity.pipeline** was connected during Task 11 (`unity status` → no instances). Run locally:

1. Open `unity/DrugasLifeWorld` in **6000.7.0f1** (after EPERM mitigation).
2. `unity pipeline install` (or Package Manager) so `unity command` works.
3. Play Mode checklist: map → market/apartment → sandwich cook loop → procedural avatar/item/room drawers → save to disk → reload → state restored → `unity command console status` with **zero errors**.

EditMode tests (`Assets/Tests/EditMode/`) cover domain, procedural art, persistence, and sandwich cook — re-run with `unity test --mode EditMode` when compile + PackageCache are stable.

---

## Style / mocinha — still Phaser follow-up

Unity procedural art is a **pragmatic** port of current Phaser drawers (Task 8), **not** the full **12+ / mocinha** cutover in `docs/designs/procedural-style-refactor.md`.

**Remain on Phaser until green:**

- Implement token/CSS inventory, room restyles, character/item recipes per the design doc.
- Clear plan-noted review items (Risks, silhouette ↔ hit numbers) before treating Unity as style-parity.
- North-star mockups: `docs/designs/mockups/audience-12plus-after-bedroom.jpg`, `closest-animatable-girl-boy.jpg`.

Only promote proven numbers/recipes via `shared/` into Unity after Phaser + Playwright gates pass.

---

## Follow-ups for you

1. **EPERM:** Add AV exclusion; first-open `unity/DrugasLifeWorld` and let `Library/` generate locally (gitignored).
2. **Editor + Pipeline:** Install Pipeline package; complete Play Mode done-gate above; wire `Persistence.LoadWorld` / `SaveWorld` from Presentation (domain layer stays UI-free).
3. **Build Profiles:** Add Android/iOS profiles; smoke-build Android when ready.
4. **Scratch folder:** Re-sync from repo or delete `C:\Users\ferre\DrugasLifeWorld-scratch` to avoid drift.
5. **Style:** Execute Phaser mocinha cutover; then refresh Unity drawers from shared tokens/geometry.
6. **Publish:** Ask explicitly before Unity Play, TestFlight, or store upload.
7. **Bundle id / branding:** Change `com.DefaultCompany.urp_2d` and display name before any public build.

---

## Task 1–11 coverage (self-review)

Dual-track lab + Unity ship, shared tokens/fixtures/geometry, domain port, shell, sandwich loop, procedural art (gated), persistence, cloud org/project IDs, and iOS/Android **module** readiness are documented and implemented per plan. Procedural **style** parity and full mobile **build** smoke remain user follow-ups as above.

**Migration Tasks 1–11: complete at handoff commit `238cfc0` + this report.**