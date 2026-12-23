# ADR-001: Desktop Application Technology

- Status: Accepted for implementation; platform build validation remains required.
- Date: 2026-12-23
- Applies to: projects and, through inheritance, gaming.

## Context

The Universal Project Hub must be a real installable desktop application for Windows and Ubuntu/Linux. It manages local repositories, invokes Git and explicitly configured project tasks, streams process output, stores per-user settings, and eventually updates itself. It must remain useful without an AI service or network connection for local operations.

The application should avoid bundling a large runtime, avoid requiring Docker or a background service, and keep privileged filesystem/process operations out of the web UI.

## Decision

Use **Tauri 2 + React + TypeScript + Vite** for the desktop application:

- Tauri 2 provides the desktop shell, native packaging, Rust application backend, and frontend-to-backend command/event bridge.
- React + TypeScript provide the dashboard UI.
- Vite provides the frontend development/build pipeline.
- Rust owns project registry, filesystem operations, Git process orchestration, task execution, logging, platform adapters, and updater integration.
- Git is invoked as an installed executable through Rust process APIs with argument arrays and explicit working directories. Reuse the user's existing Git credential helper or SSH agent.
- Use a versioned JSON configuration store in the operating system's per-user application-data directory for the initial project registry and settings. Do not add a database until measured requirements justify one.
- Use Tauri's signed updater for packaged application updates after release signing is configured. Keep signing private keys outside Git and outside application configuration.

## Why this fits

Tauri documents a cross-platform desktop model using a system WebView and Rust application logic, with support for Windows and Linux packaging. This matches the requirement for one shared dashboard codebase and native process/filesystem integration.

The official Tauri command bridge allows the frontend to call typed Rust commands and receive structured results. This makes it practical to keep Git and filesystem logic in a testable backend rather than granting the frontend broad shell access.

Tauri's updater requires signed artifacts and a public verification key; this supports a verifiable update path and prevents treating arbitrary downloaded binaries as trusted.

## Security decisions

- Do not expose a general-purpose shell command endpoint to the frontend.
- Do not enable the Tauri shell plugin's unrestricted command execution.
- Implement narrowly scoped Rust commands for known Hub operations.
- Use Rust process APIs with explicit executable and argument arrays; never concatenate untrusted input into shell command strings.
- Project-defined tasks require explicit user configuration and first-run approval. They are not executed on project registration or opening.
- GitHub credentials remain in Git Credential Manager, SSH agent, or the user's existing Git credential setup. The Hub does not request or persist personal access tokens for normal Git operations.
- Redact credentials from remote URLs and process output before writing logs.
- Destructive Git/filesystem operations require explicit confirmation and pre-operation state inspection.

## Platform scope

- First-class targets: Windows 10/11 x64 and Ubuntu Desktop x64.
- Linux server/headless support is not a desktop GUI target; the Hub is a desktop application. A future CLI/service mode would be a separate product decision.
- Linux packaging must document WebKitGTK and other Tauri system dependencies. Windows packaging must document the WebView2 runtime prerequisite or installer strategy.
- macOS is not in the initial release scope.

## Update and release model

- Use signed Tauri updater artifacts and a trusted HTTPS endpoint, initially compatible with GitHub Releases static update metadata.
- Generate signing keys locally. The private key must never be committed, uploaded into source files, or placed in public repository settings.
- Do not enable production auto-update until signing, release publishing, artifact verification, rollback/recovery, and configuration-preservation tests pass.
- Avoid making GitHub Actions a required build service. Local reproducible builds and manually published releases remain supported; optional CI may be evaluated later.

## Consequences and trade-offs

Positive:
- One application architecture for Windows and Linux.
- Rust backend provides explicit control over process execution and filesystem safety.
- Small native application footprint compared with bundling a full browser runtime.
- UI and core operations remain separated and testable.
- Signed updater path is available.

Trade-offs:
- Developers need Rust and frontend tooling to build from source.
- Linux development/build machines need the documented WebKitGTK and system packages.
- Windows and Linux use different system WebView implementations, so UI behavior must be tested on both.
- Signed updates require secure custody of a private signing key.
- A Git executable must be installed or explicitly provisioned; the Hub will detect and explain its absence rather than silently downloading or replacing it.

## Validation required before P0 is fully closed

- Build and launch the Tauri starter app on Windows 10/11.
- Build and launch on the supported Ubuntu Desktop version.
- Verify native file/folder selection and per-user storage paths.
- Verify Rust process output streaming and cancellation with a harmless test process.
- Verify Git discovery and status against a temporary local repository.
- Verify signed updater artifacts in a non-production test channel.

Until these tests are performed on the target environments, the technology decision is accepted for implementation but the cross-platform spike is not considered fully verified.


## References

- Tauri architecture: https://v2.tauri.app/concept/architecture/
- Calling Rust from the frontend: https://v2.tauri.app/develop/calling-rust/
- Shell plugin command scopes and security: https://v2.tauri.app/reference/javascript/shell/
- Signed updater requirements: https://v2.tauri.app/plugin/updater/
- Platform prerequisites: https://v2.tauri.app/start/prerequisites/
