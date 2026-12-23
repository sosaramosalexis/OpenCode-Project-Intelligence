# OpenCode Project Intelligence — Universal Project Hub

A local-first project intelligence foundation and reusable dashboard for managing software repositories with AI-assisted development.

## Product direction

This branch, `projects`, develops the **Universal Project Hub**. Its purpose is to manage local project workspaces and Git/GitHub workflows so developers can work with ChatGPT, OpenCode, or other coding agents without repeatedly copying shell commands or manually synchronizing files.

The Hub is deterministic software, not an AI agent. Routine operations must work locally without an AI API, hosted backend, Docker, or a database service.

## Product boundaries

- `main`: shared Project Intelligence methodology, Skill, and reusable core guidance.
- `projects`: universal local project dashboard and operations engine.
- `gaming`: downstream development lane for Godot-specific modules and reusable Forge integration on top of the same Hub; it does not contain a second dashboard.

See [modular workspace architecture](docs/MODULAR-WORKSPACE-ARCHITECTURE.md), [branch strategy](docs/BRANCH-STRATEGY.md), [product specification](PROJECTS-PLATFORM-SPEC.md), [architecture](docs/PROJECTS-ARCHITECTURE.md), [roadmap](docs/PROJECTS-ROADMAP.md), and [checkpoint log](docs/PROJECTS-CHECKPOINTS.md).

## Core requirements

- Multi-project registry and workspace management.
- Safe Git/GitHub clone, fetch, pull, branch, commit, diff, history, and push operations.
- Real task execution, tests, checks, and builds.
- Activity feed, logs, diagnostics, and recovery.
- Safe self-update that preserves configuration and project data.
- No placeholder buttons, simulated success, or silent destructive operations.

## Delivery rule

Every checkpoint must deliver working functionality, tests, documentation, and a verification path. A visual mockup or a dashboard with nonfunctional controls is not a completed checkpoint. See the roadmap for phase-specific acceptance criteria.

## Relationship to Project Intelligence

The Project Intelligence Skill and conventions remain reusable across all repositories and coding agents. The Hub consumes repository metadata and local Git; it does not require an AI provider. Project-specific instructions and persistent knowledge remain inside each managed repository.

## Current status

The product foundation and Tauri technology decision are documented. An initial desktop application implementation is committed under `apps/project-hub/`, with project registration, persistent local registry, folder opening, relinking, and safe unregister. Native builds and Windows/Ubuntu runtime verification remain pending. Git synchronization, task execution, builds, activity history, and self-update are still planned.


## One Hub, multiple workspaces

The product is one desktop application and one shared dashboard. General and Gaming are workspace modes selected for the active project, with a per-project manual override. Gaming adds Godot and Forge modules to the shared shell; it does not duplicate generic project, Git, task, build, activity, settings, or updater functionality. The `projects` branch owns the shared application and `gaming` is a downstream extension lane.


The shared Hub source now includes an active-project selector, automatic Godot root-marker detection, and a persisted General/Gaming/Auto workspace switcher. This source change has not yet been compiled or run on Windows/Ubuntu. Godot manager, Forge, Git workflows, task runner, activity history, and self-update remain planned until implemented and verified.
