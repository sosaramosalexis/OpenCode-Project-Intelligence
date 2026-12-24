# Universal Project Hub — Roadmap

This roadmap describes intended work. A phase is **planned** until its acceptance criteria have been implemented and verified in the repository and on a real supported environment.

## P0 — Product and technical foundation
**Status: product foundation and technology decision recorded; target-platform validation pending**

Deliver:
- Product scope, non-goals, safety rules, and architecture.
- Platform and UI framework decision record based on official framework documentation and architecture/security review. (Recorded in ADR-001; build/runtime validation remains open.)
- Repository conventions, test strategy, release/versioning approach, and checkpoint discipline.
- Explicit separation between Hub core and domain-specific extensions.

Acceptance:
- Architecture and product boundaries are reviewed.
- Framework choice and evidence are recorded in ADR-001, including packaging, process management, cross-platform support, security boundaries, and maintainability.
- Windows and Ubuntu target-platform build/runtime validation is completed before P0 is closed.
- Each subsequent checkpoint has testable acceptance criteria.

## P1 — Installable Hub and project registry
**Status: initial source implementation committed; native build and host validation pending.**

Deliver:
- Real installable application for the first supported OS.
- First-run setup and persistent per-user configuration.
- Register existing project, browse/select folder, open project, relink moved project, unregister without deleting files.
- Project list with actual filesystem status.

Acceptance:
- Register at least two unrelated real repositories.
- Restart Hub and confirm registrations persist.
- Move one project and successfully relink it.
- No project source files are modified by registration.

## P2 — Git and GitHub operations
**Status: core Git command/UI source implementation committed; compilation, automated tests, and local bare-remote acceptance execution pending.**

Deliver:
- Repository inspection, branch/upstream/status, ahead/behind, staged/unstaged/untracked changes, diff, history.
- Clone, fetch, pull, create/switch branch, commit, push.
- Credential reuse through existing Git credential manager or SSH agent.
- Safety previews and conflict states.

Acceptance:
- Complete an end-to-end workflow against a local bare remote.
- Verify safe behavior with clean and dirty working trees.
- Verify a pull conflict is surfaced without data loss.
- Verify push requires user initiation and reports the actual remote result.

## P3 — Task runner, checks, and builds
Deliver:
- Named task configuration and discovery suggestions.
- Safe process execution, streaming output, cancellation, exit status, duration, logs.
- Run checks/tests/builds from the dashboard.
- Clear unconfigured/not-run/running/failed/succeeded states.

Acceptance:
- Run real commands in two different project types.
- Verify non-zero exit, cancellation, missing executable, timeout, and successful completion.
- Confirm commands are never launched automatically on project registration.

## P4 — Activity, diagnostics, and recovery
Deliver:
- Activity feed with per-project operation history.
- Log viewing, bounded retention, secret redaction, diagnostic bundle.
- Clear error messages and recovery guidance.
- Safe recovery for interrupted operations.

Acceptance:
- Each operation creates an accurate event.
- Logs contain no test credentials or configured secret values.
- Failed operations preserve the working tree and configuration.

## P5 — Hub self-update and release packaging
Deliver:
- Version display and update discovery from a configured trusted release source.
- Download validation, integrity verification, staged installation, configuration preservation, rollback/recovery.
- Reproducible installers and release notes.

Acceptance:
- Test successful update, invalid artifact, interrupted download, and rollback.
- Hub never replaces itself with an unvalidated artifact.
- User project registrations and settings survive updates.

## P6 — Gaming workspace and Godot integration
Deliver:
- Gaming workspace mode in the same Hub shell, selected from project classification or explicit user override.
- Godot project detection, version discovery, project creation templates, engine/export-template management, and real editor launch workflows.
- Shared project/Git/task/build/activity services remain the same; no second dashboard.

Acceptance:
- Register unrelated software and Godot projects and verify the correct workspace mode is selected.
- Override a project's mode and confirm it persists across restarts and relinking.
- Exercise Godot detection and launch on supported local hosts; report missing engine/templates accurately.
- Verify Gaming mode does not fork or regress shared Hub workflows.

## P7 — Reusable Forge creative workspace
Deliver:
- Engine-independent Forge core with editor/player mode, camera controller, object selection, preview placement, manipulation, snapping, duplication, deletion, grouping, undo/redo, and scene persistence.
- Godot adapter and game-specific asset/object catalogs, placement rules, and save/load integration.
- Reusable extension contract for future game projects.

Acceptance:
- Build and edit a real test scene in a Godot project.
- Save, close, reopen, and verify the world state.
- Test camera and object placement behavior with actual mouse/keyboard input.
- Verify each editing operation has undo/redo and preserves scene integrity.
- Do not claim Halo 3 Forge parity without documented behavioral comparison and local gameplay validation.

## P8 — Cross-platform support and polish
Deliver:
- Linux support, then other platforms if justified.
- Platform-specific packaging and process/path adapters.
- Accessibility, keyboard navigation, and robust empty/error states.

Acceptance:
- Repeat core Git/task workflows on each declared supported OS.
- Document any platform-specific limitations accurately.

## Release policy

A checkpoint is complete only when implementation, tests, documentation, and a user-visible verification path are delivered. A mockup, static dashboard, or disabled button is not a completed checkpoint. Do not begin the next checkpoint while a critical safety or data-loss defect remains open.


## Unified product architecture decision — 2026-12-23

One Hub application and one dashboard shell are required. General and Gaming are workspace modes for the active project, not separate applications. Gaming and Forge are modules/extensions over the shared shell and services. The user may override detected mode per project. Full architecture: [MODULAR-WORKSPACE-ARCHITECTURE.md](MODULAR-WORKSPACE-ARCHITECTURE.md).


## Unified workspace architecture implementation note — 2026-12-23

The shared source now includes root-level Godot project detection, a persisted per-project General/Gaming override, an Auto mode, and an active-project/workspace selector. This is source implementation only; build/runtime validation is pending. See [MODULAR-WORKSPACE-ARCHITECTURE.md](MODULAR-WORKSPACE-ARCHITECTURE.md). The remaining Gaming modules and Forge are tracked in P6 and P7 and must be implemented before being exposed as functional navigation/actions.


## Settings and About navigation implementation note — 2026-12-23

The shared Hub now includes functional Projects, Settings, and About navigation. Settings documents the trusted GitHub Releases update channel and clearly reports that in-app installation is not enabled yet. About displays the current application version and platform/technology details. This is UI/navigation source only; it does not claim to check, download, or install updates. P5 remains open until signed release publishing, artifact verification, staged installation, configuration preservation, and rollback are implemented and tested.
