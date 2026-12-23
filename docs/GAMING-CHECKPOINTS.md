# Godot Gaming Environment — Checkpoint Log

## Checkpoint protocol

For every checkpoint record:
- Objective, scope, and acceptance criteria.
- Baseline commit, branch, and Projects parent revision.
- Implemented modules and changed files.
- Exact engine versions and operating systems tested.
- Test scenes, commands, inputs, and results.
- Known defects, limitations, and next action.

## Current baseline

- Branch: `gaming`
- Parent: `projects`
- Product state: specification plus inherited shared Hub source with project workspace detection/switching.
- Godot manager: not implemented.
- Project generator: not implemented.
- Forge framework: not implemented in this branch.
- Reference game: not created.
- No engine installation, game generation, or Forge capability should be described as implemented yet.

## G0 acceptance checklist

- [x] Define product purpose and non-goals.
- [x] Establish dependency on Universal Project Hub.
- [x] Define Godot environment and project-generation requirements.
- [x] Define Forge functional scope and IP boundaries.
- [x] Define Forge input/camera architecture and test strategy.
- [x] Establish roadmap and acceptance criteria.
- [ ] Confirm initial target operating systems and Godot version.
- [ ] Capture user-approved Forge reference scenarios.
- [ ] Record compatibility and packaging decisions.

## Regression priorities

Treat these as critical regressions:
- Camera becomes locked while selecting or placing an object.
- Menus require leaving Forge to choose an item.
- Black screen or invisible editor state.
- Input capture cannot be recovered.
- Saved map fails to reload or loses object transforms.
- Engine/project version mismatch causes silent failure.

## Shared Hub implementation inherited — 2026-12-23

The Gaming branch includes the shared Hub source under `apps/project-hub/`, synchronized from Projects. Implemented in source: project folder registration/listing, persistent per-user registry, folder opening, relinking, unregister without deleting project files, automatic Godot root-marker detection, and persisted per-project General/Gaming/Auto mode switching. This is inherited shared functionality, not a Gaming-specific implementation. Native build/runtime verification is pending. Godot engine management, project generation, and Forge remain unimplemented.

## Unified workspace decision — 2026-12-23

- Gaming is a workspace mode in the same Hub, not a second dashboard.
- `projects` remains the source of truth for shared shell and generic services; `gaming` adds domain modules and adapters.
- Added shared modular workspace architecture document and synchronized the mode-switcher implementation from Projects.
- Mode detection recognizes a root `project.godot`; manual overrides persist in the Hub registry. More project-manifest support may be added when needed.
- No Godot manager or Forge functionality is claimed complete.


## Change discipline

Do not mark a feature complete from a screenshot or a successful launch alone. Require behavior-level verification and regression coverage. Update this checkpoint log after every meaningful implementation milestone.

## Shared Hub Git integration sync — 2026-12-23

The gaming branch now consumes the shared Git integration from projects: repository inspection, branch/upstream status, ahead/behind counts, changed-file and staged/unstaged diff views, history, clone, fetch, fast-forward-only pull, push, branch management, stage/unstage, and commit. These are source implementations only. Rust tests, frontend build, Tauri runtime, and Windows/Ubuntu acceptance have not yet been executed. No Godot or Forge functionality is implied by this shared-core sync.
