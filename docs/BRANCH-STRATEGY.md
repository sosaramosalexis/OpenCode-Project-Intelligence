# Product and Branch Strategy

## Purpose

Keep the shared Project Intelligence methodology separate from the reusable project-management application and the Godot-specific gaming environment.

## Branch responsibilities

| Branch | Owns | Must not own |
|---|---|---|
| `main` | Project Intelligence Skill, general methodology, reusable agent guidance | Hub UI or Godot-specific runtime |
| `projects` | Universal Project Hub, project registry, generic Git/task/build operations, activity, updater | Godot-only functionality |
| `gaming` | Godot environment manager, Godot templates, Forge framework, game-specific workflows | Duplicate generic Hub implementation |

## Dependency direction

```text
main
  └── projects
        └── gaming
```

Gaming is based on Projects so it can reuse the Hub. Generic capabilities are implemented in Projects first, then integrated into Gaming through reviewed merges. Gaming-specific code must not flow back into Projects.

## Release and integration policy

- Keep `main` stable as the shared methodology and Skill foundation.
- Develop the Hub in `projects`; test it independently of Godot.
- Develop Godot-specific features in `gaming`; consume the Hub's interfaces.
- Use explicit merge reviews and run relevant regression tests when synchronizing branches.
- Do not assume a branch merge automatically makes every feature release-ready.
- Record branch ancestry, merge commits, and compatibility decisions in checkpoints.
- A future independent Hub repository may be considered only after the Projects implementation is stable and its boundaries are proven.

## Product rule

One Universal Project Hub, multiple domain extensions. The dashboard and generic repository operations must not be duplicated for Gaming.


## Unified dashboard clarification — 2026-12-23

The branches are development lanes, not separate desktop applications. `projects` owns the single shared Hub shell, registry, project classification, and generic services. `gaming` contributes Gaming workspace modules and Forge adapters to that same application. The active project's detected or user-selected workspace mode changes the modules shown; it does not launch a second dashboard. Shared source is synchronized from Projects into Gaming, and shared-core changes must not be independently reimplemented here.
