---
name: Project Intelligence
description: Apply the OpenCode Project Intelligence workflow to initialize, inspect, document, optimize, or maintain a software repository. Load only when a task involves project setup, repository analysis, architecture, dependencies, persistent project knowledge, or context efficiency.
---

# Project Intelligence workflow

Use this skill only for repository-level work. Do not load the full reference library unless the task requires it.

## 1. Establish the minimum context

1. Read the target repository's root `AGENTS.md` (and any applicable local instructions).
2. Read the target README if it exists.
3. Check Git status and identify the current branch and uncommitted work.
4. Check for an existing project index/manifest and concise state or architecture summary.
5. Read `docs/CONTEXT-STRATEGY.md` from the reference repository only if you need the reading map or its detailed context policy.

Do not start by recursively dumping the repository or reading every documentation file.

## 2. Select only relevant reference material

Use this lookup table. Read only the document(s) needed for the current task:

- Product scope, principles, or template adoption: `PROJECT-SPEC.md`
- Architecture or component boundaries: `docs/ARCHITECTURE.md`
- Existing design choices: `docs/DESIGN-DECISIONS.md`
- Planned work or priorities: `docs/ROADMAP.md`
- Development conventions and verification: `docs/DEVELOPMENT.md`
- Context retrieval, token efficiency, or agent reading strategy: `docs/CONTEXT-STRATEGY.md`

If a reliable target-project document already answers the question, prefer it over rereading the reference equivalent.

## 3. Inspect the target efficiently

- Use file listing, search, Git diff, manifests, and focused reads.
- Exclude generated directories, build outputs, dependency caches, and VCS internals unless relevant.
- Identify likely entry points and the smallest set of modules related to the task.
- Use deterministic scripts for file counts, hashes, dependency versions, and change detection.
- Read source files only after narrowing the relevant paths.
- Expand the investigation only when evidence is missing, inconsistent, stale, or a test fails.

## 4. Choose the work mode

- **New project:** establish only the structure, instructions, decisions, commands, and roadmap that the project actually needs.
- **Existing project:** preserve implementation and conventions; document reality before proposing structural changes.
- **Focused change:** skip full project analysis. Read the relevant state, changed files, dependencies, and tests only.
- **Incident/bug:** reproduce or inspect the failure first; trace only the implicated path.

## 5. Maintain compact project knowledge

Keep a small always-useful entry point (for example, `.ai/PROJECT.md`) and a separate index that points to detailed documents. Store:
- verified architecture and important entry points;
- exact build/test/run commands;
- durable decisions and constraints;
- current task state and next action;
- evidence source and last-verified commit/hash where practical.

Do not store full source code, large logs, copied conversations, speculative conclusions, or facts easily recomputed by scripts. Put detailed module notes in separate files and retrieve them only when needed.

## 6. Avoid redundant work

Before running a command or repeating research, ask:
1. Did relevant inputs change since the last successful run?
2. Is there a recorded result with provenance and a freshness marker?
3. Can Git diff or a hash manifest narrow the affected scope?
4. What concrete uncertainty would this operation resolve?

If no relevant input changed and a trustworthy result exists, reuse it. Do not rerun broad tests after a documentation-only change unless required.

## 7. Finish with a checkpoint

Update only affected documents. Record concise:
- work completed;
- files/modules affected;
- checks actually run and outcomes;
- decisions made;
- remaining blockers and the next useful action.

Keep the checkpoint short enough to reload at the next session. Never claim unperformed checks or inferred facts as verified.
