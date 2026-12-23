# Project Hub application

This is the first implementation slice for the Universal Project Hub.

## Current functionality

- Tauri 2 desktop shell with React/TypeScript UI.
- Register an existing local folder through a native directory picker.
- Persist project registrations in a versioned per-user JSON file.
- List registered projects.
- Open a registered folder in the operating system's file manager.
- Relink a registration after a folder is moved.
- Unregister a project without deleting its files.
- Validate selected paths and prevent duplicate registrations.

Git synchronization, task execution, activity history, and self-update are not implemented in this checkpoint and are intentionally not shown as working controls.

## Development prerequisites

- Node.js LTS and npm.
- Rust stable toolchain.
- Git installed on the machine.
- Windows: supported Microsoft C++ build tools and WebView2 runtime.
- Ubuntu Desktop: Tauri's documented WebKitGTK and native build dependencies.

See the official Tauri prerequisites for the current OS-specific package list:
https://v2.tauri.app/start/prerequisites/

## Run in development

From this directory:

```sh
npm install
npm run tauri dev
```

Build a distributable package:

```sh
npm run tauri build
```

The first build must be validated on Windows and Ubuntu. This source commit alone is not evidence that native packages have built successfully.

## Git repository workspace

The dashboard includes an implemented Git workflow for registered repositories: clone, status, branch/upstream and ahead/behind inspection, staged/unstaged diffs, recent history, fetch, fast-forward-only pull, push, local branch create/switch, stage/unstage, and commit. Git uses the system installation and existing Git Credential Manager or SSH agent. Pull and branch switching are blocked when the working tree is dirty. Push, stage, unstage, commit, pull, and clone are explicit user actions.

The Git backend and tests are committed, but they have not yet been compiled or executed in this environment. Do not treat the Git checkpoint as accepted until cargo tests, frontend build, Tauri runtime, and local bare-remote acceptance tests pass.

## Verification

From the apps/project-hub directory:

- npm run build — TypeScript check and Vite production build.
- npm run test:rust — Rust unit and local bare-remote integration tests.
- npm run check — runs both checks.

These commands have been added but have not yet been executed against a Windows or Ubuntu host in this work session.

## One-command host verification

- Windows PowerShell: from the repository root run `./scripts/verify-project-hub.ps1`.
- Ubuntu: from the repository root run `bash ./scripts/verify-project-hub.sh`.

The scripts install npm dependencies, run the TypeScript/Vite build and Rust tests, then attempt a native Tauri package build. They do not install system prerequisites or change Git credentials. A failed step stops the script and reports the failing command.
