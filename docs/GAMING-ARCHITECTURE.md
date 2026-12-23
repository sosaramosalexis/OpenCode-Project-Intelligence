# Godot Gaming Environment — Architecture

## Dependency relationship

The Gaming branch is based on the Projects branch. The Universal Project Hub owns generic project management, Git/GitHub operations, task execution, activity, diagnostics, and Hub updates. Gaming consumes those capabilities and adds Godot-specific services and templates.

Do not fork or duplicate the generic Hub implementation inside Gaming. Shared improvements should flow from Projects into Gaming through reviewed merges.

## Proposed modules

### Shared Hub modules (inherited from Projects)
- Project registry and workspace management.
- Git operations and safety checks.
- Task runner, checks, build orchestration.
- Activity feed, logs, diagnostics.
- Application update and settings.

### Godot environment manager
- Installed engine discovery.
- Version/channel catalogue and release metadata.
- Download verification and staged installation.
- Engine executable selection per project.
- Export template and export preset checks.
- Platform-specific paths and process launch.

### Godot project generator
- Template selection and configuration.
- Project directory creation.
- Scene/script/resource baseline.
- Git initialization and optional remote setup.
- Project Intelligence adoption and project-specific documentation.
- Optional module selection, including Forge.

### Forge framework
1. **Forge Runtime/State** — editor mode lifecycle, edit/play mode transitions, selection state.
2. **Camera Controller** — free-fly movement, look, acceleration, damping, sensitivity, collision/limits where configured.
3. **Selection System** — ray selection, focus, highlighting, deselection, multi-select if supported.
4. **Manipulation System** — translation, rotation, scaling, snapping, axis constraints, placement preview.
5. **Input Router** — clear ownership of input between camera, menus, selection, and manipulation.
6. **In-game UI** — item browser, categories, search, inspector, budget, save/load.
7. **Item Catalogue** — data-driven definitions and resource references.
8. **Map Serializer** — versioned map format, validation, migration, atomic save.
9. **Undo/Redo** — command/history model for reversible editor actions.
10. **Game Adapter** — project-specific integration for player mode, gameplay rules, assets, and controls.

## Forge input and camera contract

Input routing is a core architectural risk and must be designed before tuning movement:
- Camera look, camera translation, object manipulation, and UI interaction have explicit modes/states.
- Opening a menu releases or routes pointer input predictably; closing it restores the intended editor state.
- Selecting an object must not implicitly freeze camera movement unless the current manipulation mode requires it.
- The active tool owns relevant input; unrelated systems must not consume it.
- Every transition must have a defined escape/cancel path.
- Movement speed and placement distance are configurable and testable.
- Avoid hidden coupling between UI visibility and camera processing.

## Data model

Use stable item IDs and data-driven definitions. A saved map should contain a format version, project/game identifier, item IDs, transforms, and only explicitly supported per-instance properties. Do not serialize arbitrary executable script content. Validate references before loading and use an atomic write strategy so interrupted saves do not destroy the previous map.

## Engine and template compatibility

- Declare and test supported Godot versions.
- Keep engine APIs and project templates version-aware.
- Avoid mixing Godot 3 and Godot 4 conventions.
- Prefer built-in engine functionality unless a maintained addon has a clear benefit.
- Record plugin licenses and versions when addons are included.
- Keep generated project content minimal and explain each included module.

## Testing strategy

- Unit tests for item definitions, map validation, transforms, budget rules, and serialization.
- Scene/integration tests for selection, input routing, camera movement, manipulation, menus, and mode transitions.
- Regression tests for camera-lock and black-screen failures.
- Golden interaction scenarios with documented input sequences and expected outcomes.
- Compatibility tests on each declared Godot version.
- Hub integration tests for engine detection, project generation, run, export, and Git operations.

## Reference benchmarking

Create a controlled comparison matrix for the Forge interaction benchmark:
- Camera movement and look responsiveness.
- Camera movement while an object is selected.
- Spawn/placement distance and behavior.
- Object movement relative to camera and world axes.
- Rotation controls and increments.
- Menu opening/closing and input capture.
- Selection/deselection and cancel behavior.

Record observed behavior and test results. Treat user-provided reference footage or descriptions as the source for target behavior; do not infer undocumented details as facts.


## Shared desktop implementation

The inherited Universal Project Hub application lives in `apps/project-hub/` and uses the stack selected in [ADR-001](decisions/ADR-001-desktop-technology.md): Tauri 2, React, TypeScript, Vite, and a Rust backend. Gaming must extend this application through a Godot-specific module rather than creating a separate dashboard or duplicating its project registry/Git/task services.

The current shared Hub source implements local project registration, listing, folder opening, relinking, and unregistering without deleting source files. Its native build and target-machine validation are still pending. Do not describe Git synchronization, task execution, Hub updating, or Godot management as implemented until their checkpoints are delivered.


## Unified Hub workspace mode

Gaming is a workspace mode and module family inside the single Universal Project Hub application, not a separate dashboard. The shared shell owns project selection, mode switching, project registry, Git, task execution, builds, activity, settings, and updater. The active project can be classified automatically or assigned a persisted user override. Gaming contributes Godot and Forge modules through the shared module contract in [MODULAR-WORKSPACE-ARCHITECTURE.md](MODULAR-WORKSPACE-ARCHITECTURE.md). The shared app source now includes Godot root-marker detection (`project.godot`) and a per-project General/Gaming/Auto mode switcher; native build/runtime validation is still pending.

## Shared Git capability inheritance

Gaming mode uses the shared Hub Git adapter and repository UI from the projects branch. Do not duplicate Git subprocess handling or create a second repository dashboard in gaming. Gaming-specific modules should consume the shared project context and operation services.
