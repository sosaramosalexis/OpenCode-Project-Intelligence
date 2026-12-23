# Gaming Branch Dependency

The `gaming` branch is intentionally created from `projects`. It inherits the Universal Project Hub and adds Godot-specific capabilities.

## Ownership boundaries

Projects owns:
- Generic project registration and workspaces.
- Git/GitHub synchronization and safety.
- Generic task execution, checks, and builds.
- Activity, logs, diagnostics, and Hub self-update.

Gaming owns:
- Godot engine/version management.
- Godot project generation and templates.
- Godot-specific run/export tasks and validation.
- Forge framework and game-specific integration.

## Synchronization policy

- Implement generic improvements in `projects` first.
- Bring approved Projects changes into `gaming` through reviewed merges.
- Do not copy/paste or independently fork generic Hub modules.
- Keep Gaming-specific modules isolated so they can be omitted from non-game projects.
- Do not merge Gaming-specific dependencies back into Projects.

## Initial branch relationship

```text
main
  └── projects
        └── gaming
```

The relationship is a development dependency, not a promise that every commit must be merged automatically. Review compatibility and tests when synchronizing branches.
