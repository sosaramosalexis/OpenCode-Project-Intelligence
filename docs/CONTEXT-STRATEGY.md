# Context Strategy and Token-Efficient Agent Workflow

## Objective

Minimize total context and repeated work while preserving correctness. Optimize for **useful information per token**, not simply the fewest files read.

## The progressive-disclosure model

Use four levels. Move to the next level only when the current one cannot answer the task.

1. **Always-on instructions:** concise root `AGENTS.md` containing durable constraints and navigation rules.
2. **Project index:** a compact project summary and file/module map that identifies where facts live.
3. **Task-specific knowledge:** relevant module notes, decisions, dependency records, commands, or checkpoints.
4. **Source evidence:** exact source/config/test files and focused command output needed to verify or change behavior.

Do not preload levels 3–4 for every task.

## Recommended project knowledge layout

Adapt to project size; do not create empty files just to match this example.

```text
AGENTS.md                 # short, always-loaded rules
.ai/
  PROJECT.md              # concise project identity, status, entry points
  INDEX.md                # navigation map: topic/module -> file paths
  STATE.md                # current work, blockers, next action
  ARCHITECTURE.md         # high-level system map
  DECISIONS.md            # durable decisions and rationale
  COMMANDS.md             # verified commands and environment requirements
  modules/                # optional focused notes, loaded on demand
  analysis/
    DEPENDENCIES.md       # generated/verified dependency facts
    INVENTORY.json        # deterministic machine-readable inventory
  cache/
    MANIFEST.json         # local hashes, commit and freshness metadata
```

For a small project, combine PROJECT, INDEX, and STATE into one concise file. Avoid duplicating the same fact in multiple documents.

## Reading policy

- Start with root instructions and the shortest project overview.
- Search the index for the task's subsystem, then read only the matching module note.
- Use targeted search to locate symbols/configuration before opening source.
- Read bounded ranges when possible; avoid giant file dumps.
- Follow imports/call paths only as far as needed to establish the behavior being changed.
- Read tests that cover the target behavior; do not load the entire test suite into context.
- Read dependency lockfiles only when dependency versions or resolution matter.
- Read history only to answer a concrete question about when/why behavior changed.
- Treat generated inventories and summaries as navigation aids, not substitutes for source verification when changing behavior.

## Freshness and trust

Every generated knowledge record should identify, where practical:
- source paths;
- source commit SHA or content hashes;
- generation time/tool version;
- status: verified, inferred, stale, or unknown.

Before trusting a record, compare its source revision/hash with the current repository. Reuse it when relevant inputs are unchanged. Recompute only affected sections when possible. If provenance or freshness is absent, treat the record as a lead, not authoritative truth.

## Deterministic work before LLM work

Use scripts and ordinary tools for:
- file inventory and exclusions;
- hashes and change detection;
- parsing supported package manifests and lockfiles;
- extracting declared scripts/commands;
- Git status, diff, branch, and commit metadata;
- test/build exit codes and structured results.

Use an LLM for synthesis, trade-off analysis, architecture interpretation, and writing concise explanations from collected evidence. Do not ask it to manually count files, rediscover versions, or infer facts that tools can read directly.

## Task-scoped investigation

Classify the task before exploring:

| Task type | Initial evidence |
|---|---|
| Documentation-only | Target docs, related source only if claims need verification |
| Bug fix | Error/reproduction, implicated source path, relevant tests |
| Feature | Entry point, affected module, interfaces, related tests, relevant decisions |
| Dependency change | Manifest, lockfile, compatibility constraints, install/build commands |
| Refactor | Callers, public interfaces, tests, dependency graph for affected module |
| Release/deployment | Version/config, release workflow, deployment docs, relevant CI |
| New project | Requirements, selected stack, minimal structure and commands |

A task-specific investigation is not a full repository audit.

## Context budgets and stopping rules

- Keep root instructions short and high-signal; move procedures to skills and detailed facts to indexed files.
- Prefer a short, structured summary over pasting large command output.
- Stop exploring when the evidence is sufficient to make and verify the requested change.
- Expand scope only for a concrete dependency, safety, compatibility, or correctness reason.
- Do not repeat a successful check if its inputs and environment have not changed.
- Do not create subagents for trivial tasks; parallelize only independent work whose combined value exceeds coordination and context overhead.

## Session handoff

At the end of meaningful work, update a compact state/checkpoint:
- objective and current status;
- exact files changed;
- decisions and constraints that future work must preserve;
- checks run and their results;
- next action and any blocker.

Do not preserve raw chat transcripts, long logs, or speculative reasoning. Preserve conclusions plus enough evidence pointers to verify them.

## Success criteria

A good agent session should:
- load a small instruction set;
- find the right knowledge quickly;
- inspect only relevant source;
- avoid redundant commands and research;
- make a focused change;
- verify it with proportionate checks;
- leave a compact, trustworthy handoff.
