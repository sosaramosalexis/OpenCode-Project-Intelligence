# Context Strategy

Use progressive disclosure to minimize repeated work while preserving correctness.

## Four context levels
1. Always-on instructions: concise root AGENTS.md.
2. Project index: short overview and navigation map.
3. Task-specific knowledge: module notes, decisions, dependency records, commands, checkpoints.
4. Source evidence: exact source/config/test files and focused command output.

Move to the next level only when the current level cannot answer the task. Do not preload detailed notes or source files for every task.

## Reading policy
- Start with applicable instructions and the shortest project overview.
- Search the index for the relevant subsystem before opening source.
- Use targeted searches and bounded reads; avoid recursive dumps.
- Read only tests covering the target behavior.
- Read lockfiles and history only when dependency resolution or historical rationale matters.
- Treat summaries as navigation aids, not as substitutes for current source verification.

## Freshness and evidence
Record source paths, commit/hash, generation time/tool version, and status (verified, inferred, stale, unknown) where practical. Reuse knowledge when relevant inputs are unchanged. If provenance is missing, treat it as a lead rather than authoritative truth.

## Deterministic-first
Use scripts for inventories, hashes, manifest parsing, Git metadata, and test exit codes. Use an LLM for synthesis and interpretation, not manual counting or rediscovery of machine-readable facts.

## Task-scoped investigation
- Documentation: relevant docs; source only to verify claims.
- Bug: reproduction/error, implicated source, relevant tests.
- Feature: entry point, affected interfaces/modules, decisions, tests.
- Dependency: manifests, lockfile, compatibility, install/build commands.
- Refactor: callers, public interfaces, tests, affected dependency graph.
- Release: version, release workflow, deployment docs, CI.
- New project: requirements, selected stack, minimal useful structure.

## Stopping rules
Stop when evidence is sufficient to make and verify the change. Expand only for concrete correctness, safety, dependency, or compatibility uncertainty. Do not repeat successful checks when inputs are unchanged.

## Handoff
Record objective/status, changed files, durable decisions, checks actually run, blockers, and next action. Do not store raw chat transcripts or long logs.