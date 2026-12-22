# Architecture

## Architectural direction

The system is organized around a small local core with optional integrations at its edges. The initial implementation is intentionally modest: a Python package and a metadata-only inventory command.

## Logical layers

1. **CLI / user interface** — parses commands and presents results.
2. **Application workflows** — coordinates analyze, initialize, refresh, resume, and report operations.
3. **Deterministic analysis core** — scans files, reads supported configuration formats, detects technologies, computes hashes, and compares repository state.
4. **Knowledge store** — Markdown knowledge plus versioned JSON metadata; location is configurable.
5. **Adapters** — Git, agent-specific instructions, and optional external providers.

The deterministic core must remain useful without an LLM. An optional model integration may interpret evidence or draft documentation, but it must not replace deterministic facts such as file paths, declared versions, hashes, or command exit codes.

## Data flow

```text
Local repository
      |
      v
Scanner -> Detectors -> Evidence records
                          |
                          v
                 Knowledge / index
                          |
              +-----------+-----------+
              |                       |
              v                       v
        Context selection       Documentation
              |                       |
              v                       v
        Agent adapter          Human-readable reports
```

## Knowledge and cache separation

- Reviewed project facts, decisions, and instructions may be committed.
- Regenerable indexes and caches should be local and ignored by default.
- Each generated finding should identify its evidence or source path when practical.
- Record when analysis was performed and which revision it describes.
- Do not store secret values or unnecessary file contents.

## Incremental analysis

Use Git status/diffs and file hashes when available. Analysis components should declare their inputs so a changed file can invalidate only dependent results. If dependency information is incomplete, prefer a safe broader refresh over presenting stale results as current.

## Portability

The core targets Python 3.11+ and the standard library. Platform-specific behavior belongs in isolated adapters. No Docker daemon, database server, hosted backend, or model API is required for the basic workflow.
