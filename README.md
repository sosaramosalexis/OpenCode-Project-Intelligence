# OpenCode Project Intelligence — Godot Gaming Environment

A reusable Godot game-development environment built on top of the Universal Project Hub.

## Product direction

This branch, `gaming`, adds Godot-specific workflows to the generic project management capabilities developed in the `projects` branch. It is intended to prepare the engine environment, create organized Godot projects, and provide an optional reusable in-game Forge-style map-building framework.

## Branch dependency

```text
main
  └── projects
        └── gaming
```

Projects owns the generic dashboard, project registry, Git/GitHub operations, task runner, activity feed, diagnostics, and Hub updater. Gaming must reuse those capabilities rather than implement a second dashboard.

See [branch dependency](docs/BRANCH-DEPENDENCY.md), [Gaming product specification](GAMING-PLATFORM-SPEC.md), [architecture](docs/GAMING-ARCHITECTURE.md), [roadmap](docs/GAMING-ROADMAP.md), and [checkpoint log](docs/GAMING-CHECKPOINTS.md).

## Gaming capabilities planned

- Godot installation discovery, version selection, verified installation, and export-template checks.
- New project generator with organized structure, Git integration, and project-specific AI instructions.
- Optional Forge framework with free-fly camera, object selection/manipulation, in-game categorized item library, map save/load, budgets, and undo/redo.
- Build, run, test, and export through the Universal Project Hub.

## Forge quality target

The interaction model is benchmarked against Halo 3 Forge, especially camera behavior, object placement, rotation, selection, and in-game menus. The implementation must use original code and properly licensed content. Do not claim exact one-to-one equivalence until behavior-level tests and documented comparisons support it.

## Delivery rule

No placeholder menus, fake item libraries, simulated engine installation, or nonfunctional dashboard actions. Each checkpoint must deliver working behavior and tests. See the roadmap for acceptance criteria.

## Current status

The Gaming product foundation is documented and inherits the initial Universal Project Hub source under `apps/project-hub/` (local project registration, missing-folder detection, folder opening, relinking, and safe unregister). Native build/runtime verification is pending. Godot engine management, project generation, Forge framework, and reference game have not yet been implemented.
