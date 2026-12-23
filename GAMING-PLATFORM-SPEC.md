# Godot Gaming Environment — Product Specification

## Purpose

Build a reusable game-development environment on top of the Universal Project Hub. It prepares and manages Godot installations and projects, applies consistent project organization and AI-agent context, and provides a reusable in-game level-building framework inspired by the workflow and interaction model of Halo 3 Forge.

Gaming is a workspace mode and set of domain modules inside the one Universal Project Hub application, not a second independent dashboard. Shared project registration, Git operations, task execution, builds, activity, diagnostics, settings, and self-update belong to the shared Hub core and must be reused.

## Product outcomes

A user can:
1. Install or select a supported Godot version in a known location.
2. Create a new Godot project in a chosen workspace using a configurable template.
3. Initialize local Git and optionally create/connect a GitHub repository.
4. Apply Project Intelligence conventions and generate project-specific knowledge from the actual project.
5. Open the project in Godot or a selected coding agent.
6. Run checks and builds from the Universal Project Hub.
7. Add the reusable Forge framework to a game when appropriate.
8. Build, save, load, and iterate on maps inside the game itself.

## Godot environment management

- Detect installed Godot executables and versions.
- Support an explicit Godot version/channel selection; do not silently upgrade projects.
- Support standard and .NET variants only when the project requires them.
- Allow user-selected installation and project paths.
- Validate downloaded release artifacts before installation.
- Keep engine installation separate from project directories.
- Preserve project-specific engine-version requirements.
- Support Windows and Linux through platform adapters; do not hardcode Windows paths.
- Report missing export templates and export dependencies clearly.
- Never run downloaded binaries without validating source and integrity.

## Project generation and structure

Provide a configurable, minimal Godot template. The template must favor clear separation of concerns without imposing unnecessary folders or systems.

Potential baseline:
- project.godot
- scenes/ (boot, main, menus, levels, reusable components)
- scripts/ (gameplay, systems, UI, editor/forge)
- assets/ (models, textures, audio, fonts, materials)
- resources/ (data resources, item definitions, configuration)
- addons/ (only maintained plugins actually used)
- tests/ (automated tests and test fixtures where applicable)
- docs/ (design, architecture, controls, content pipeline)
- AGENTS.md and compact persistent project knowledge

The generator should allow a project to opt into Forge and other modules. It must not copy unrelated assets or unused systems into every game.

## Forge framework — intended experience

The goal is a high-fidelity recreation of the *interaction model* and building workflow of Halo 3 Forge, not a copy of proprietary source code, assets, maps, UI artwork, or branding.

### Camera and movement
- A free-flying editor camera with configurable sensitivity, acceleration, damping, and speed.
- First-person/monitor-style movement that remains responsive while placing objects.
- Camera look and movement must not become unintentionally locked when selecting or positioning an object.
- Predictable mouse capture/release and controller support as a later configurable capability.
- Camera behavior must be evaluated against recorded reference behavior and repeatable test scenarios.

### Object manipulation
- Aim/select objects, acquire focus, move, rotate, duplicate, delete, and deselect.
- Placement distance and movement must be predictable relative to camera direction.
- Support world/local axes, rotation increments, snapping, and fine adjustment.
- Provide visual feedback for selected objects and placement previews.
- Avoid accidental camera lock or input conflicts while manipulating objects.
- Undo/redo for supported editing actions.

### In-game interface and item library
- Forge menus must be available inside the running game/editor mode; users should not need to exit to a separate application to choose an item.
- Categorized object library: structures, buildings, houses, walls, floors, ramps, platforms, props, lighting, gameplay objects, and project-specific content.
- Search/filter, category navigation, thumbnails where available, and clear item metadata.
- Spawn, preview, place, duplicate, and remove items.
- Item definitions must be data-driven so each game can provide its own content catalogue.

### Map persistence and rules
- Save/load map layouts with versioned, validated data.
- Stable object identifiers and references to item definitions.
- Preserve transforms, options, and supported gameplay properties.
- Budget/count limits and optional category budgets.
- Detect missing assets or incompatible item definitions and report them without corrupting the map.
- Provide autosave/recovery only after safe atomic-save behavior is implemented.

### Runtime integration
- A game can expose Forge as an editor/build mode while retaining its normal player mode.
- Forge must be optional and isolated from the game's core gameplay.
- The game owns its art direction, item catalogue, rules, and player experience.
- The framework must not assume every game is horror, low-poly, first-person, or uses the same controls.

## Quality and IP boundaries

- Use original code and user-owned or properly licensed content.
- Reference Halo 3 Forge only as a behavioral and interaction benchmark.
- Do not reproduce Halo assets, branding, proprietary UI artwork, maps, or extracted game data.
- Do not claim exact one-to-one equivalence until a documented comparison and test suite support that claim.
- Test camera, selection, placement, rotation, persistence, and in-game menus as separate behaviors.

## Non-goals

- Gaming does not replace or fork the Universal Project Hub.
- It is not a general-purpose 3D engine or replacement for Godot Editor.
- It does not generate a complete game automatically from a prompt.
- It does not force Forge into projects that do not need a map editor.
- It does not bundle copyrighted third-party content.

## Definition of done

A new Godot project can be created through the Hub with a verified engine version, consistent structure, Git integration, and project-specific agent context. When Forge is enabled, a user can build and persist a map entirely inside the game using the supported interaction model and item catalogue. Every advertised operation must work; no placeholder editor menus or mock object libraries.


## Unified workspace integration

The Gaming workspace is selected for a Godot project by automatic detection or by a persisted per-project override in the shared Hub. The same application shell, project selector, registry, Git/task/build services, activity, and settings remain in place. Gaming adds only Godot-specific modules and the optional Forge creative workspace. See [MODULAR-WORKSPACE-ARCHITECTURE.md](docs/MODULAR-WORKSPACE-ARCHITECTURE.md) for the shared module contract and Forge core/adapter boundary.
