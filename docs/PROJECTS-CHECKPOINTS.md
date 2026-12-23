# Universal Project Hub — Checkpoint Log

## Checkpoint protocol

For every checkpoint, record:
- Objective and scope.
- Baseline commit and active branch.
- Files/components changed.
- Implemented behavior (not intended behavior).
- Tests and exact commands executed.
- Actual results, including failures.
- Known limitations and unresolved risks.
- Next checkpoint and prerequisites.

## Current baseline

- Branch: `projects`
- Parent: `main`
- Product state: shared Hub architecture and initial desktop source implementation committed.
- Hub implementation: project registry foundation implemented in source; native build/runtime verification pending.
- Selected stack: Tauri 2 + React + TypeScript + Vite; Rust backend (ADR-001 recorded).
- Initial desktop targets: Windows 10/11 x64 and Ubuntu Desktop x64; actual build/runtime validation is pending.
- No dashboard functionality should be represented as implemented at this stage.

## P0 acceptance checklist

- [x] Define product purpose and non-goals.
- [x] Define core functional requirements.
- [x] Define layered architecture and trust boundaries.
- [x] Define Git mutation safety contract.
- [x] Define task execution safety contract.
- [x] Establish staged roadmap and acceptance criteria.
- [x] Record UI framework/platform decision and evidence in ADR-001.
- [x] Define signed updater direction and private-key handling in ADR-001.
- [ ] Validate build, launch, native dialogs, storage paths, process streaming, and Git integration on Windows and Ubuntu.

## P0 progress update — 2026-12-23

- Recorded ADR-001 selecting Tauri 2 + React + TypeScript + Vite with Rust-owned local operations.
- Selected Windows 10/11 x64 and Ubuntu Desktop x64 as initial desktop targets.
- Chose installed Git CLI, versioned per-user JSON configuration, narrow typed frontend/backend commands, and signed updater artifacts.
- Reviewed current official Tauri architecture, command bridge, shell security scope, updater signing, and platform prerequisites.
- No application runtime has been built or tested on the user's machines yet; platform validation remains open.

## P1 implementation progress — 2026-12-23

Implemented in `apps/project-hub/`:
- Tauri 2 + React + TypeScript + Vite application source and desktop configuration.
- Native folder selection.
- Per-user versioned JSON project registry.
- Register/list project folders, detect missing paths, open available folders, relink moved folders, and unregister without deleting files.
- Duplicate-folder and invalid-directory checks.
- Initial Rust unit tests for project naming and registry serialization/schema handling.

Not yet verified:
- Rust compilation and test execution.
- Frontend dependency installation and production build.
- Native application packaging and launch on Windows and Ubuntu.
- Real multi-project persistence/relink workflow on a target machine.

The UI deliberately does not expose Git, task-runner, build, or updater controls until those features are implemented in later checkpoints.

## Change discipline

Never mark an item complete based only on documentation or an intended design. Implementation checkboxes require code and relevant test evidence. Keep this file current at the end of each meaningful checkpoint.


## Architecture decision update — 2026-12-23

- Adopted one Universal Project Hub application with one shared dashboard shell.
- General and Gaming are project workspace modes, not separate dashboards or products.
- Defined automatic Godot project detection, persisted per-project mode override, and optional versioned project manifest.
- Defined a typed module contract so the shell only exposes modules with implemented operations and checked prerequisites.
- Defined Forge as a reusable creative module with an engine-independent core and game-specific adapters; Godot is the first adapter.
- Clarified branch roles: `projects` owns shared Hub code; `gaming` adds Gaming/Forge modules and must not duplicate shared shell/services.
- Added `docs/MODULAR-WORKSPACE-ARCHITECTURE.md` and aligned architecture, branch strategy, platform spec, and roadmap.
- This is an architecture/documentation checkpoint only. No mode switcher, Godot manager, or Forge feature is claimed implemented yet.


## Unified workspace mode implementation — 2026-12-23

Implemented in the shared Hub source on `projects`:
- Added workspace-mode detection from a root-level `project.godot` marker.
- Added per-project General/Gaming override persisted in the Hub registry, with Auto mode restoring detection.
- Added an active-project selector and workspace-mode switcher to the existing shared dashboard.
- Added registry schema version 2 with a compatibility migration path for schema version 1; existing registrations retain their paths and receive automatic detection unless overridden.
- Added Rust unit tests for Godot detection, General fallback, old registry deserialization, and persisted overrides.
- Synced the same shared app/backend implementation into `gaming`; the Gaming branch now consumes the same Hub source instead of keeping a separate dashboard implementation.

Not verified in this environment:
- Rust compilation and unit-test execution.
- TypeScript compilation and Vite production build.
- Tauri runtime behavior and registry migration on Windows and Ubuntu.
- Detection against the user's actual Godot project folders.

This checkpoint implements the mode selector and project classification only. Godot installation/version management, project scaffolding, Forge editor/runtime, Git operations, task runner, activity history, and updater are not claimed implemented by this change.
