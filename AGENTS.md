# Agent Instructions

These instructions apply when working in this repository. They are also intended as a reusable starting point for projects that adopt this template.

## First steps

1. Read this file and the relevant sections of `README.md`.
2. Read `PROJECT-SPEC.md` or architecture/roadmap documents only when relevant to the task.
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
- Do not claim a feature is implemented unless working code and appropriate tests support that claim.
- Update documentation only when the change affects documented behavior, commands, architecture, or decisions.
- Prefer focused tests; explain any test that could not be run.

## Safety

- Treat analysis as read-only by default.
- Do not delete, overwrite, install, upgrade, publish, or execute untrusted project content without explicit authorization.
- Never expose or copy secrets, tokens, private keys, or credential values into logs, reports, prompts, or documentation.
- Ask before destructive, irreversible, externally visible, or security-sensitive actions.
- Do not assume that a repository is safe to execute merely because it is under version control.

## Project conventions

- Python core, standard library first, Python 3.11+.
- Type hints for public functions; clear names and small modules.
- Use `pathlib` for filesystem paths.
- Keep provider-specific integrations behind adapters; core behavior must remain model-independent.
- Keep generated/cache data separate from stable, reviewable project knowledge.
