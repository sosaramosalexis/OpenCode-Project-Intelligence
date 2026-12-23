# Universal Project Hub — Modular Workspace Architecture

## Product decision

The Hub is one desktop application with one shared shell, one project registry, one Git/process engine, one activity system, one settings store, and one updater. General software projects and gaming projects are workspace modes inside that application, not separate dashboards or separately maintained applications.

The project mode controls which domain modules and workflows are available for the currently active project. Switching modes changes the workspace navigation and active domain tools; it does not duplicate or migrate project data.

## Workspace modes

### General
For any repository or local project:
- Overview and project details.
- Git status, synchronization, branches, commits, diffs, and history.
- Configured tasks, checks, and builds.
- Activity, logs, settings, and diagnostics.

### Gaming
For game projects, initially Godot:
- All applicable shared General capabilities.
- Godot installation/version and export-template management.
- Godot project inspection and project scaffolding.
- Gaming-specific assets, scenes, export profiles, and workflows.
- Forge creative workspace when the Forge module is installed and compatible.

Gaming is additive. It must not fork or replace shared project management, Git, task execution, builds, activity, or settings.

## Project classification and mode switching

- Detect Godot projects from a valid `project.godot` at the project root (with bounded, non-recursive checks for known project markers where needed).
- Support a versioned optional `.project-hub/project.json` manifest for explicit project type and module configuration.
- Persist the detected type, detection evidence, and any user override in the per-user project registry; do not modify a project's files merely to register it.
- Provide a manual General/Gaming override for projects whose type is ambiguous or whose user wants a different workspace.
- Re-evaluate detection when the project is relinked or the user requests a rescan. Never silently overwrite a manual override.
- A selected project determines its default workspace mode. The user can switch modes; incompatible modules must explain their prerequisites rather than pretending to run.
- A workspace with no selected project uses General mode.

## Shared shell and module contract

The application shell owns:
- Global project selector and project switcher.
- Workspace-mode selector and current project context.
- Shared navigation frame, command palette, notifications, activity access, and settings.
- Capability discovery and module lifecycle.

Modules own their domain screens and operations, not a second application shell. A module must declare:
- Stable module ID and version.
- Supported project types and platform requirements.
- Required capabilities and external tools.
- Navigation entries and commands it actually implements.
- Backend service interfaces and typed UI contracts.
- Unit/integration tests and user-facing verification instructions.

The shell only displays a module entry after its implementation is registered and its prerequisites have been checked. Unavailable modules show a truthful prerequisite state; planned modules do not appear as working controls.

## Forge as a reusable creative module

Forge is a game-world editing environment, not an automatic game generator and not a generic task runner. It should let the user create manually and retain control over design decisions.

The reusable Forge core owns:
- Editor/player mode transition and input routing.
- Editor camera and object manipulation controller.
- Object selection, preview/ghost placement, rotation, movement, scaling, snapping, duplication, deletion, grouping, and undo/redo.
- Scene/world persistence, validation, and recovery.
- Reusable asset catalog and object metadata interfaces.

Each game integration supplies adapters for:
- Engine/editor version and scene format.
- Asset catalog, object types, collision/placement rules, and game-specific constraints.
- Save/load representation and runtime/editor integration.
- Optional templates, structures, and starter content.

Forge must not assume every game uses the same assets or rules. The initial Godot integration is an adapter, not a hardcoded Forge core. Halo 3 Forge is a behavioral reference for camera, selection, object handling, and placement feel; implementation must be validated against documented/researched behavior and actual gameplay testing. Do not claim exact parity without evidence.

## Branch strategy

- `projects` is the source of truth for the shared Hub shell, project registry, common services, and generic modules.
- `gaming` is a downstream development/integration lane for Gaming modules and Forge adapters. It consumes the shared Hub; it must not maintain a second dashboard or fork shared services.
- Shared-core changes are made in `projects`, then integrated into `gaming` through reviewed synchronization.
- Gaming-only code remains in `gaming` until a module is mature enough to be promoted as a reusable extension.
- `main` remains the Project Intelligence Skill/methodology branch and is not the desktop application branch.
- No branch is considered a separate installable product unless a future release decision explicitly changes this architecture.

## Non-functional requirements

- Keep all project files in their existing locations.
- Keep project registry and Hub preferences in per-user application data.
- Do not require Docker, hosted services, AI APIs, or GitHub Actions for normal local use.
- Use typed Rust commands for privileged operations; no arbitrary shell bridge.
- Preserve existing Git credential helpers and SSH agents.
- Do not execute project scripts or install dependencies during project discovery.
- Keep shared core testable without Godot installed; test Gaming adapters separately.
- Every module has real implementation, explicit capability states, and platform verification evidence.
