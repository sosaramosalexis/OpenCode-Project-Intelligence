# Godot Gaming Environment — Roadmap

This roadmap is planned work, not a claim that features already exist. Every checkpoint must deliver implemented behavior, tests, documentation, and a usable verification path. Gaming inherits generic Hub capabilities from the Projects branch.

## G0 — Product foundation and integration contract
**Status: specification started**

Deliver:
- Godot Gaming product scope, non-goals, IP boundaries, and architecture.
- Dependency map to the Projects branch.
- Godot version/platform support policy.
- Template strategy and Forge framework boundaries.
- Reference benchmark and test plan for Forge interaction.

Acceptance:
- No generic Hub feature is reimplemented in Gaming.
- Supported initial Godot version and target OS are chosen from actual environment requirements.
- Forge camera/input states and map data boundaries are documented.
- Reference behaviors are captured as testable scenarios.

## G1 — Godot environment manager
Deliver:
- Detect installed Godot versions and executable paths.
- Select a project-specific engine version.
- Install a selected supported release to a user-controlled location.
- Validate downloaded artifact and installation before activation.
- Detect/check export templates and explain missing prerequisites.

Acceptance:
- Detect existing installations on supported OS.
- Install and launch a supported version.
- Handle invalid download, interrupted installation, missing executable, and version mismatch safely.
- Never overwrite an existing engine installation without explicit confirmation.

## G2 — Godot project generator
Deliver:
- New project workflow from the Hub.
- Configurable workspace, project name, renderer, resolution, input baseline, and engine version.
- Minimal organized project structure and starter scene.
- Optional Git initialization and GitHub remote connection.
- Project Intelligence instructions and initial project knowledge.
- Optional module selection, including Forge.

Acceptance:
- Create, open, run, and reopen a real project.
- Confirm generated files and paths are documented.
- Confirm no unrelated optional modules or sample assets are included by default.

## G3 — Forge Core: camera, input, selection, manipulation
Deliver:
- In-game Forge mode and reliable transition to player mode.
- Free-fly camera and independently testable movement/look behavior.
- Selection and focus.
- Object spawn/preview/place/move/rotate/delete.
- Explicit input routing and cancel behavior.
- Configurable controls and tuning parameters.

Acceptance:
- Camera remains responsive during selection and placement according to the reference benchmark.
- No unintended camera lock, input deadlock, or black-screen state.
- All manipulation operations work with repeatable tests.
- Behavior is compared against reference scenarios; no unsupported "one-to-one" claim.

## G4 — In-game item library and building workflow
Deliver:
- In-game categorized item browser with search/filter.
- Data-driven item definitions and per-game catalogue.
- Structures, houses, walls, floors, ramps, platforms, props, and gameplay object categories.
- Preview, spawn, place, duplicate, and remove workflows.
- Item metadata and budget display.

Acceptance:
- User can browse and place each supported catalogue item without leaving Forge.
- Menus do not break camera/input state.
- No empty categories or fake item entries are presented as implemented.

## G5 — Map persistence, undo/redo, and budgets
Deliver:
- Versioned map save/load.
- Atomic save and recovery.
- Stable item references and missing-item reporting.
- Undo/redo for supported edits.
- Object and category budgets.
- Map validation and compatibility checks.

Acceptance:
- Save, close, reopen, and reproduce a map accurately.
- Interrupted save preserves the previous valid map.
- Missing or incompatible items are reported without corrupting other map content.
- Undo/redo restores the expected state.

## G6 — Hub integration, export, and reference game
Deliver:
- Gaming-specific project creation and engine management integrated into Universal Project Hub.
- Run, test, and export tasks.
- Reusable Forge package/module and integration guide.
- One complete reference game project using the framework.
- Release packaging and documentation.

Acceptance:
- Create a fresh game from the Hub, enable Forge, build a map, save/load it, and export the game.
- A second independent Godot project can adopt Forge without copying game-specific code.
- All declared platforms and engine versions pass the documented test suite.

## Release discipline

Do not skip checkpoints to create a visual demo. No Forge menu, item category, engine installer, or Hub action may be shown as available until its underlying behavior exists and has passed its acceptance tests.
