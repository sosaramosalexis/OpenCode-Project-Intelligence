# Universal Project Hub — Product Specification

## Purpose

Build a local-first desktop dashboard that manages software projects and their working copies so a developer or AI coding agent does not need to repeatedly exchange shell commands, copy/paste scripts, or manually synchronize repositories.

The Hub is a deterministic project operations tool, not an AI agent. Routine operations must run locally without ChatGPT, OpenCode, an AI API, a database service, Docker, or a hosted backend.

## Product principles

- Local-first: project files and operations remain on the user's machine.
- GitHub is an optional remote and collaboration service; Git is the local source-control engine.
- Multi-project: one installation can register and manage unrelated repositories.
- Model-independent: ChatGPT, OpenCode, other agents, and humans can all modify the same repositories through normal Git workflows.
- No fake functionality: every visible control must invoke a working operation and report its actual result.
- Safe by default: inspect state before mutation; preserve uncommitted work; never silently discard, overwrite, or publish changes.
- Observable: show operation progress, command output, exit status, changed files, and actionable errors.
- Recoverable: operations must have clear failure behavior and recovery guidance.
- Portable architecture: separate core services from the UI and operating-system adapters.
- Incremental delivery: each checkpoint ends in a usable, tested product.

## Primary users and workflows

1. Register an existing local project.
2. Clone a GitHub repository into a chosen workspace.
3. Open a project in its native editor or coding agent.
4. Inspect current branch, upstream, clean/dirty state, ahead/behind state, recent commits, and changed files.
5. Fetch, pull, commit, push, create/switch branches, and inspect diffs.
6. Run configured project tasks such as tests, checks, development servers, and builds.
7. View operation logs and history.
8. Update the Hub itself safely.
9. Remove a project registration without deleting its working directory; destructive deletion must be a separate, explicit action.

## Functional requirements

### Project registry
- Register, rename, locate, and unregister local project entries.
- Store project metadata separately from project source files.
- Detect missing/moved directories and provide a relink workflow.
- Support multiple independent repositories and workspaces.
- Never assume a project uses a particular language, framework, or folder structure.

### Git and GitHub
- Use the installed Git executable for local Git operations.
- Detect Git availability and version.
- Support HTTPS and SSH remotes using the user's existing credential configuration; never store credentials in Hub settings or logs.
- Show local branch, upstream, working-tree state, staged/unstaged/untracked changes, and remote divergence.
- Fetch, pull, push, branch create/switch, commit, diff, and history operations.
- Before pull, switch, reset, clean, rebase, or other potentially conflicting operations, inspect and explain local changes.
- Never run destructive recovery automatically.
- Distinguish fetch from pull and preview incoming changes where practical.
- Handle merge conflicts as a visible user-resolved state; do not pretend to resolve them.

### Task runner
- Discover existing project commands from trusted project manifests and documented task definitions.
- Allow users to configure named tasks with executable, arguments, working directory, and environment requirements.
- Use argument arrays/process APIs rather than shell-string concatenation where possible.
- Display output, exit code, duration, cancellation state, and logs.
- Do not execute repository-provided scripts automatically merely because a repository was registered.
- Require explicit user action before first execution of an untrusted task.

### Validation and builds
- Run configured checks, tests, and builds.
- Preserve separate statuses for not configured, not run, running, passed, failed, and cancelled.
- Do not infer success from missing output or a still-running process.
- Keep build artifacts and logs in documented locations; do not commit generated artifacts by default.

### Hub self-update
- Show installed version and available release/version.
- Download and validate an update before replacing the running installation.
- Preserve user configuration and project registrations.
- Provide rollback or a recoverable reinstall path.
- Never self-update from an untrusted arbitrary branch or URL without explicit configuration/approval.

### Activity and diagnostics
- Provide a chronological activity feed for Hub operations.
- Record operation, project, branch, start/end time, result, exit status, and relevant output.
- Redact credentials and sensitive environment values.
- Make logs exportable for troubleshooting without including secrets.

## Non-goals

- The Hub is not a hosted Git service or GitHub replacement.
- It does not require an AI model and does not make autonomous code changes.
- It does not promise universal automatic build detection; project-specific tasks may need configuration.
- It does not silently merge, reset, delete, overwrite, publish, or deploy.
- The shared Hub shell is not tied to Godot; Godot and Forge functionality are optional Gaming modules within the same application.

## Initial platform strategy

Use Tauri 2 + React + TypeScript + Vite with a Rust backend, as recorded in [ADR-001](docs/decisions/ADR-001-desktop-technology.md). The first-class desktop targets are Windows 10/11 x64 and Ubuntu Desktop x64. Rust owns Git, filesystem, process, registry, logging, and updater operations; the frontend receives only narrow typed commands and events. Git is invoked as an installed executable with argument-safe process APIs. Use versioned per-user JSON settings initially. macOS is not in the initial release scope. Cross-platform builds and runtime behavior still require validation on actual Windows and Ubuntu environments before P0 is closed.

## Definition of done

The Hub is not considered functional until a user can install it, register or clone a real repository, safely synchronize changes, run a real configured task, inspect results, and update the Hub itself. Every visible action must be implemented, tested, and connected to the real operation. No placeholder controls or simulated data are acceptable.

## Unified workspace architecture

The product is one desktop application with one shared dashboard shell. The active project's type determines its workspace mode: General for ordinary repositories and Gaming for compatible game projects (initially Godot). The user can override the mode per project. Gaming adds Godot and Forge modules to the same shell; it does not create a second dashboard or duplicate Git, task, build, activity, settings, or updater services. See [docs/MODULAR-WORKSPACE-ARCHITECTURE.md](docs/MODULAR-WORKSPACE-ARCHITECTURE.md) for project classification, module contracts, Forge reuse boundaries, and branch responsibilities.
