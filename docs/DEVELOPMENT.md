# Development Guide

## Requirements

- Python 3.11 or newer.
- Git recommended, but not required for basic development.
- No mandatory runtime dependencies.

## Local setup

Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e .
opencode-project --help
```

Linux/macOS:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -e .
opencode-project --help
```

## Current command

```bash
opencode-project analyze .
```

The initial analyzer lists file paths, file sizes, and extensions. It does not read file contents, execute project code, install dependencies, or modify the inspected repository. It currently applies a small built-in directory exclusion list; configurable ignore handling is future work.

## Engineering conventions

- Prefer the Python standard library.
- Use type hints for public functions.
- Use `pathlib` for filesystem operations.
- Keep modules focused and avoid unnecessary abstractions.
- Keep analysis deterministic and separate from optional AI interpretation.
- Treat repository files as untrusted input.
- Keep generated cache data out of committed project knowledge.
- Add tests for behavior changes and document unsupported cases.

## Contribution workflow

1. Review `AGENTS.md` and relevant specification/architecture sections.
2. Identify the smallest files and tests relevant to the task.
3. Check the working tree before editing.
4. Implement a focused change.
5. Run relevant tests and report what was actually run.
6. Update documentation and roadmap status when behavior changes.
7. Do not publish or push changes unless explicitly authorized.
