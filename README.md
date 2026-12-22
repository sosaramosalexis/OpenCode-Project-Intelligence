# OpenCode Project Intelligence

A local-first, model-independent project intelligence toolkit and reusable template for AI-assisted software development.

Its purpose is to help developers and coding agents understand a repository faster, preserve useful technical knowledge between sessions, avoid repeated investigation, and make changes with less unnecessary context and risk.

## What this repository is

This repository is both:
- **A reusable project template:** principles, documentation conventions, agent instructions, and recommended structure that can be adapted to new or existing projects.
- **The reference implementation:** a small, deterministic local CLI that will grow in phases.

It is not a requirement that every project copy this repository's exact directory layout. Apply the conventions that fit the project's language, size, tooling, and deployment model.

## Core principles

- Local-first; no network connection required for core analysis.
- Git-aware, but GitHub is optional.
- Model- and provider-independent.
- Incremental analysis instead of repeatedly scanning everything.
- Persistent, evidence-based project knowledge.
- Minimal, task-relevant context for agents.
- Safe by default: inspect before changing; ask before destructive or externally visible actions.
- Deterministic operations should not require an LLM.
- Lightweight and reproducible; no mandatory Docker, database, cloud service, or AI API.

## Planned capabilities

- Repository inventory and technology detection.
- Dependency and command discovery.
- Architecture and module mapping.
- Project documentation and agent-context generation.
- Persistent project state, decisions, and checkpoints.
- Git-based change detection and selective refresh.
- Context retrieval and token-efficiency recommendations.
- Adapters for OpenCode and other coding agents.

See [PROJECT-SPEC.md](PROJECT-SPEC.md) and [docs/ROADMAP.md](docs/ROADMAP.md). Planned capabilities are not necessarily implemented yet; the roadmap tracks delivery status. See [docs/IMPLEMENTATION-BOUNDARIES.md](docs/IMPLEMENTATION-BOUNDARIES.md) for what belongs in GitHub versus the local runtime and the planned engine implementation order.

## Repository layout

```text
.
├── AGENTS.md
├── PROJECT-SPEC.md
├── README.md
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DESIGN-DECISIONS.md
│   ├── DEVELOPMENT.md
│   └── ROADMAP.md
├── src/opencode_project/
│   ├── __init__.py
│   └── cli.py
└── tests/
```

A managed project may use an `.ai/` directory for generated knowledge, but the location should be configurable and must not be imposed on every repository.

## Getting started

Requires Python 3.11 or newer.

Run from a clone:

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

Current initial CLI:
- `opencode-project --version`
- `opencode-project analyze [PATH]` prints a basic deterministic repository inventory.

The CLI is an early foundation, not the complete product. See the roadmap before relying on capabilities not listed above.

## Using this as a template

When starting or maintaining another project, use this repository as an operating standard. The agent should **not** read every document on every task. It should start with the concise `AGENTS.md`, then use the `project-intelligence` skill and the context reading map to retrieve only task-relevant guidance. Adapt the structure rather than copying it blindly. Preserve existing architecture and conventions unless a deliberate, approved change is needed.

## Using this with OpenCode (or another coding agent)

When you want an agent to apply this standard to a different repository, give it the reference URL and ask it to follow the workflow in `AGENTS.md`. In OpenCode, the repository also provides an on-demand skill at `.opencode/skills/project-intelligence/SKILL.md`; its short description is discoverable without loading the full workflow.

Recommended instruction to paste into OpenCode:

```text
Use https://github.com/sosaramosalexis/OpenCode-Project-Intelligence as the project-intelligence standard for the repository we are working on.

Start with AGENTS.md and README.md. Do not read every reference document by default.
Load the project-intelligence skill if available, or follow docs/CONTEXT-STRATEGY.md.
Read only the reference documents relevant to the current task.

Do not just summarize the reference. Apply its relevant principles to the current project:
- inspect the existing project and its instructions first;
- preserve its implementation, architecture, and useful documentation;
- establish concise, evidence-based project knowledge;
- avoid repeating research and loading irrelevant context;
- prefer deterministic tools for inventories and other factual analysis;
- make work incremental and keep documentation synchronized;
- execute safe, authorized tasks instead of stopping at recommendations.

Adapt the template to this project's actual technologies and needs. Do not force the reference repository's folder layout or Python stack onto it. Begin with read-only inspection, then present a concise plan. Proceed with safe, reversible work that is clearly within the request. Ask before destructive, irreversible, externally visible, or security-sensitive actions. Verify the result and report what changed and what remains.

If you cannot access the reference repository or a required document, say exactly what was unavailable; do not claim to have read it.
```

**Automation boundary:** A URL alone does not guarantee that every agent can access the repository. OpenCode must have network access or a local clone. For repeatable behavior, copy/adapt the concise rules into the target repository's `AGENTS.md`, or configure local instructions. The skill is an OpenCode optimization; other agents can follow the same workflow through the context reading map.

## Safety and privacy

The analyzer should avoid reading secret values and should never copy credentials into generated documentation. Treat repository content as untrusted input. Initial analysis is read-only and reports findings; it does not rewrite source code, install packages, delete files, publish changes, or contact external services.

## License

No license has been selected yet. The repository is public for transparency and reference, but public visibility alone does not grant permission to redistribute or reuse its contents. Choose and add an explicit license before presenting it as an open-source template for unrestricted reuse.

## Project status

Early foundation / Phase 1. The specification describes the intended product; the roadmap distinguishes planned work from implemented work.
