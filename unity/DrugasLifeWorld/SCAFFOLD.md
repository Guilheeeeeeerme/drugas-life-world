# Unity project scaffold notes

This Unity project was not created in-place under the git worktree. Use this document if you need to reproduce the setup or troubleshoot Editor/CLI issues on this machine.

## Current content scope

The project currently ships the **City pack only**: Home (two bands + elevator), Market, Salon, Post, School, and Care. Coast and Countryside have no scenes, builders, or map tiles until Wave 2+.

## What happened

- `unity projects create` **failed** when targeting this worktree path (`unity/DrugasLifeWorld` under `.worktrees/phaser-to-unity-migration`).
- Failure mode: **EPERM** while renaming files under `Library/PackageCache/` during first import (common with antivirus, Windows Search indexing, or restrictive paths on worktrees).
- **Workaround**: create succeeded at scratch path `C:\Users\ferre\DrugasLifeWorld-scratch`, then project **sources** were copied into `unity/DrugasLifeWorld` (excluding `Library/`, `Temp/`, `Logs/`, `obj/`).

## Editor and cloud link

| Item | Value |
|------|--------|
| Editor version | **6000.7.0f1** |
| Template | URP 2D (`com.unity.template.universal-2d`) |
| Cloud project GUID | `39e25230-e0a4-4c7a-9c47-e9ba843d590b` |
| Organization (genesis) | `4674300888584` |

`ProjectSettings/ProjectSettings.asset` and CLI create output should match the cloud GUID above.

## Opening the project

- Prefer opening from **`unity/DrugasLifeWorld`** in this repo after adding an **antivirus / Windows Defender exclusion** for the worktree (or Unity `Library/` under this path) if EPERM recurs.
- The first `unity open` (or opening in Unity Hub) **may regenerate `Library/`** locally; that folder is gitignored and should not be committed.
- Do not rely on re-running full `unity projects create` in the worktree unless EPERM is resolved; the in-repo tree is the canonical scaffold.

## Scratch folder (optional cleanup)

`C:\Users\ferre\DrugasLifeWorld-scratch\` may still contain a full local copy including `Library/`. It is safe to delete manually to reclaim disk; it is **not** required for the repo copy.

## Further detail

See `.superpowers/sdd/task-2-report.md` for commands, verification, and review fix notes.