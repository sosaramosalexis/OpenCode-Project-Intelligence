# Agent Instructions

These instructions apply when working in this repository. They also define how an agent must use this repository when it is referenced as the standard/template for another project.

## When this repository is referenced by another project

If the user asks you to consult, follow, adopt, or use OpenCode Project Intelligence as the guide for a target repository:

1. Treat this repository as an active working standard, not merely as background reading.
2. Read its core guidance before acting: `README.md`, `PROJECT-SPEC.md`, this `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN-DECISIONS.md`, `docs/ROADMAP.md`, and `docs/DEVELOPMENT.md`. If the full repository is already available locally, inspect those files directly. If only a URL is available, use the available repository/browser tools to retrieve them; do not pretend to have read files you could not access.
3. Inspect the target project's own instructions and conventions (including its existing `AGENTS.md`, if present) and resolve conflicts in favor of the user's explicit instructions and the target project's established constraints. Do not blindly overwrite target instructions.
4. Apply the relevant principles to the target project: evidence-based documentation, persistent project knowledge, minimal task context, incremental work, deterministic-first analysis, and safe execution.
5. Adapt the template to the target project's language, framework, size, tooling, and deployment model. Do not force the reference repository's Python structure onto unrelated projects.
6. Execute the requested work rather than stopping at a summary or generic recommendations. Start with a focused, read-only inspection; produce a concise findings/plan; then carry out safe, clearly authorized implementation and documentation tasks.
7. If the user asks you to initialize or reorganize project documentation, create or update only the files that provide value. Preserve existing implementation and useful documentation.
8. Verify the changes with focused checks and tests when available. Update the target project's knowledge and roadmap to reflect actual results, not intentions.
9. Report what you inspected, changed, verified, and what remains. Never claim that a planned capability exists when it has not been implemented.

If this repository cannot be accessed, explain the limitation and continue only with the guidance actually available. Do not invent its contents.

## First steps when developing this repository

1. Read this file and the relevant sections of `README.md`.
2. Read `PROJECT-SPEC.md` or architecture/roadmap documents when relevant to the task.
3. Inspect the smallest relevant set of source files before making a change.
4. Check Git status and recent changes before editing; do not overwrite unrelated work.

## Efficiency

- Reuse established project knowledge and prior findings. Do not repeat research or full-repository audits without a concrete reason.
- Prefer targeted searches and reads over dumping entire directories or large files into context.
- Use existing commands and tests; do not rerun expensive checks that have already passed unless relevant inputs changed.
- Make deterministic facts available through scripts and metadata rather than asking an LLM to rediscover them.
- Keep responses and generated context concise, specific, and relevant to the task.
- Do not add dependencies for work that can be done with the standard library.

## Change discipline

- Preserve the existing implementation and public behavior unless the task explicitly calls for a change.
- Make the smallest coherent change that solves the task.
- Do not perform unrelated cleanup, broad refactors, or speculative optimizations.
- Do not claim a feature is implemented unless working code and appropriate tests support it.
- Update documentation only when the change affects documented behavior, commands, architecture, or decisions.
- Prefer focused tests; explain any test that could not be run.

## Safety

- Treat analysis as read-only by default.
- Do not delete, overwrite, install, upgrade, publish, or execute untrusted project content without explicit authorization.
- Never expose or copy secrets, tokens, private keys, or credential values into logs, reports, prompts, or documentation.
- Ask before destructive, irreversible, externally visible, or security-sensitive actions.
- Do not assume that a repository is safe to execute merely because it is under version control.
- Safe, reversible documentation and code changes explicitly requested by the user may be executed without asking for redundant confirmation.

## Project conventions

- Python core, standard library first, Python 3.11+.
- Type hints for public functions; clear names and small modules.
- Use `pathlib` for filesystem paths.
- Keep provider-specific integrations behind adapters; core behavior must remain model-independent.
- Keep generated/cache data separate from stable, reviewable project knowledge.
