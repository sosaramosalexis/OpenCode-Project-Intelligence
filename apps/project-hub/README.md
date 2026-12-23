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
