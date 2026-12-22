# Roadmap

This roadmap separates intended work from delivered functionality. Status is updated only when code and tests demonstrate completion.

## Phase 1 — Foundation

- [x] Initial repository structure and product specification.
- [x] Python package and basic CLI entry point.
- [x] Read-only metadata inventory (files, sizes, extensions).
- [ ] Configurable ignore/exclusion rules.
- [ ] Technology and package-manager detection.
- [ ] Dependency manifest and lockfile parsing.
- [ ] Tests and CI for supported Python versions.
- [ ] Initial project knowledge generation.

## Phase 2 — Project Intelligence

- [ ] Architecture and module mapping.
- [ ] Evidence-backed project map and command discovery.
- [ ] Persistent project state, decisions, and checkpoints.
- [ ] Task-oriented context retrieval.
- [ ] Documentation generation and refresh.

## Phase 3 — Incremental Intelligence

- [ ] Git status, branch, and commit integration.
- [ ] File hashing and index manifest.
- [ ] Change impact and cache invalidation.
- [ ] Selective refresh of affected knowledge.
- [ ] Staleness and provenance reporting.

## Phase 4 — Agent Compatibility

- [ ] OpenCode instructions/context adapter.
- [ ] Generic AGENTS.md and Markdown output.
- [ ] Additional adapters (for example Codex and Claude Code).
- [ ] Configurable knowledge directory and project-specific profiles.

## Phase 5 — Optimization

- [ ] Context/token budget estimation.
- [ ] Duplicate-work and repeated-investigation detection.
- [ ] Deterministic workflow recommendations.
- [ ] Optional model-assisted interpretation behind provider-neutral interfaces.
- [ ] Benchmarks demonstrating reduced context and analysis time.

## Release discipline

A roadmap checkbox is not proof by itself. Each completed capability should have implementation, tests or a documented verification method, and user-facing documentation. Avoid adding infrastructure until a measured need exists.
