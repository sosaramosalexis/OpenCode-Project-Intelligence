# Project Hub application

This is the shared desktop application for the Universal Project Hub.

## Implemented in source

- Tauri 2 desktop shell with React/TypeScript UI.
- Register an existing local folder through a native directory picker.
- Persist project registrations in a versioned per-user JSON file.
- List registered projects, detect missing paths, open folders, relink moved folders, and unregister without deleting files.
- General/Gaming/Auto workspace mode selection, including automatic Godot project detection and per-project overrides.
- Git workflow for registered repositories: clone, status, branch/upstream and ahead/behind inspection, staged/unstaged diffs, recent history, fetch, fast-forward-only pull, push, local branch create/switch, stage/unstage, and commit.
- Git uses the system installation and existing Git Credential Manager or SSH agent. Pull and branch switching are blocked when the working tree is dirty. Push, stage, unstage, commit, pull, and clone are explicit user actions.

## Not yet implemented

- Configurable task execution and build/test process manager.
- Persistent activity/operation history.
- Signed self-updater.

These capabilities must not be presented as working controls until their implementations and tests exist.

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

## Git checkpoint validation status

The Git backend and automated tests are committed, but they have not yet been compiled or executed on a Windows or Ubuntu host. P2 is implemented in source, not accepted. Do not treat it as complete until Rust tests, frontend build, Tauri runtime, and local bare-remote acceptance tests pass.

## Verification commands

From the `apps/project-hub` directory:

- `npm run build` — TypeScript check and Vite production build.
- `npm run test:rust` — Rust unit and local bare-remote integration tests.
- `npm run check` — runs both checks.

## One-command host verification

From the repository root:

- Windows PowerShell: `./scripts/verify-project-hub.ps1`
- Ubuntu: `bash ./scripts/verify-project-hub.sh`

The scripts check required tool availability, install npm dependencies, run the TypeScript/Vite build and Rust tests, then attempt a native Tauri package build. They do not install OS prerequisites or change Git credentials. A failed step stops the script and reports the failing command.

The first native build and runtime must be validated on both Windows and Ubuntu. A source commit alone is not evidence that a native package has built or launched successfully.
