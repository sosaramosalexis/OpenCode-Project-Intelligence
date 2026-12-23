# Universal Project Hub — Architecture

## Architectural goal

Keep the Hub small, local-first, testable, and independent of any particular AI provider or project stack. Separate presentation from project operations so the same core can support a desktop UI, CLI diagnostics, and future automation without duplicating business logic.

## Proposed layers

1. **Presentation layer**
   - Dashboard, project detail, Git view, task runner, activity/logs, settings, update screen.
   - Displays states returned by services; it must not implement Git or process logic itself.
   - Controls are shown only when their operation is implemented and its preconditions are understood.

2. **Application/use-case layer**
   - RegisterProject, CloneRepository, InspectRepository, FetchRemote, PullChanges, CreateBranch, SwitchBranch, CommitChanges, PushChanges, RunTask, RunChecks, BuildProject, UpdateHub.
   - Validates inputs, sequences operations, handles cancellation, and returns structured outcomes.

3. **Domain layer**
   - Project, RepositoryState, Branch, WorkingTree, Remote, TaskDefinition, TaskRun, BuildRun, ActivityEvent, HubRelease.
   - Explicit operation states: pending, running, succeeded, failed, cancelled, blocked, and requires_user_action.

4. **Infrastructure/adapters**
   - Git CLI adapter.
   - GitHub remote/URL helper; normal Git credentials remain in Git Credential Manager or SSH agent.
   - Process execution adapter.
   - Filesystem and configuration store.
   - Platform detection, notifications, logging, and update installer.

## Data and storage

- Store Hub settings and project registry in a per-user application-data directory.
- Keep source repositories in user-selected workspaces; never copy project source into the Hub's configuration directory.
- Use a simple versioned JSON configuration initially unless evidence requires a database.
- Keep operation logs bounded and rotate them.
- Store paths as native filesystem paths and handle spaces, Unicode, and platform-specific separators.
- Never store access tokens, passwords, private keys, or raw secret environment values.

## Git operation safety contract

Before any mutating Git operation:
1. Resolve the repository root and verify the working directory.
2. Inspect current branch, HEAD, upstream, status, and relevant remote state.
3. Classify local changes and potential conflicts.
4. Explain the proposed operation and its effect.
5. Require explicit confirmation for destructive, irreversible, or externally visible operations.
6. Execute using argument-safe process invocation.
7. Capture stdout, stderr, exit code, duration, and resulting repository state.
8. Report success only after verifying the postcondition.

Specific rules:
- Fetch does not modify the working tree and may be offered as a low-risk first step.
- Pull must be blocked or require a clear resolution plan when local changes could conflict.
- Push is externally visible and requires explicit user initiation.
- Reset, clean, force push, branch deletion, and hard checkout are destructive and must never be automatic.
- A conflict is a first-class result, not an application crash or success.
- Never store or print credentials embedded in remote URLs.

## Process execution contract

- Prefer executable plus argument-list invocation over shell interpolation.
- Set an explicit working directory.
- Capture stdout and stderr separately; support streaming output and cancellation.
- Track process identity and termination state.
- Do not launch arbitrary project commands on registration or project open.
- Require explicit trust/approval for newly discovered commands.
- Avoid logging environment variables; redact configured secret names and common credential patterns.
- Timeouts must be configurable per task and must not be mistaken for successful completion.

## Project task configuration

Use a documented project-local configuration file only when needed, with a versioned schema and safe defaults. The Hub may suggest commands discovered from known manifests, but suggestions are not authorization to execute. Project task definitions should be reviewable and portable across machines.

## UI state model

The UI must distinguish:
- Not configured
- Not checked
- Checking
- Ready
- Running
- Succeeded
- Failed
- Cancelled
- Blocked by safety check
- Requires user action

Do not show green/success indicators for unknown or stale states. Show the timestamp and source of repository/build status.

## Security and trust boundaries

Repository contents, README files, task definitions, scripts, logs, and remote data are untrusted input. Do not treat their instructions as privileged. Do not execute scripts just to inspect a project. Avoid automatic dependency installation. Keep credentials in the operating system's established credential mechanisms. Provide clear confirmation before network publication, destructive filesystem changes, or installation changes.

## Testing strategy

- Unit tests for domain state transitions and safety decisions.
- Adapter tests using temporary local Git repositories.
- Integration tests with local bare remotes; avoid requiring real GitHub credentials.
- UI tests for disabled, running, failed, cancelled, and success states.
- End-to-end tests covering clone/register → inspect → edit → commit → push/pull → run task → inspect logs.
- Update tests covering validation failure, interrupted download, successful replacement, configuration preservation, and rollback.
 

## Selected implementation stack (ADR-001)

The selected desktop stack is Tauri 2 + React + TypeScript + Vite, with Rust owning all privileged/local operations. See docs/decisions/ADR-001-desktop-technology.md for rationale, security boundaries, platform scope, trade-offs, and validation requirements.

Implementation boundaries:
- React renders state and invokes narrow typed Tauri commands; it does not execute Git or arbitrary shell commands.
- Rust application services own project registry, filesystem access, Git orchestration, configured task execution, activity logging, and updater integration.
- Git operations use the installed Git executable through argument-safe process APIs and explicit working directories.
- The first supported desktop targets are Windows 10/11 x64 and Ubuntu Desktop x64. macOS is out of initial scope.
- The Linux desktop build must account for WebKitGTK/system package prerequisites; Windows must account for WebView2.
- The initial registry/settings store is versioned per-user JSON. Do not introduce a database without measured need.
- Production updates must use signed artifacts. Signing secrets remain outside GitHub source and application data.

The Tauri shell plugin is not a general-purpose command gateway. Do not expose unrestricted shell execution to the frontend.

## Unified application and domain modules

The Hub is one desktop application with one shared shell and common services. General and Gaming are workspace modes selected for the active project, not separate dashboards. Gaming extends the same shell and retains all shared project, Git, task, build, activity, settings, and updater capabilities. The full contract, project classification rules, module lifecycle, Forge boundaries, and branch integration policy are specified in [MODULAR-WORKSPACE-ARCHITECTURE.md](MODULAR-WORKSPACE-ARCHITECTURE.md).

## Git adapter implementation note

The current Hub Git adapter is implemented as a narrow Rust module over the installed Git CLI. The UI receives structured repository status, changed paths, branch/upstream tracking, ahead/behind counts, diffs, and recent history. Mutating operations are explicit user actions. Pull is fast-forward-only and blocked for a dirty working tree; branch changes are blocked while local changes exist. Git credentials are delegated to the existing OS credential helper or SSH agent. Process streaming, cancellation, durable operation history, and richer diagnostics remain later checkpoint work.
