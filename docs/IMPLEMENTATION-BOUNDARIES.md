# Implementation Boundary: GitHub vs Local Runtime

## Short answer

Yes. The source code, documentation, tests, release files, and reusable agent instructions can live in this GitHub repository. The intelligence work itself should run locally on the developer's machine, inside the repository being analyzed.

GitHub is the distribution and collaboration layer. It is not the required runtime for the core engine.

## What belongs in this GitHub repository

- The Python package and CLI implementation.
- Deterministic analysis algorithms: inventory, manifest detection, hashing, Git metadata, change detection, and context-pack generation.
- Tests, fixtures, documentation, and example configuration.
- OpenCode skills and generic agent instructions.
- Optional GitHub Actions for validating this tool's own code (linting and tests), building packages, and publishing releases.

This means development can happen through normal GitHub commits and pull requests. A user can clone or install a released version of the tool.

## What runs locally

The CLI runs on the user's computer and reads the target project from its local filesystem. It can use that project's local Git metadata when available.

The local runtime should:
- inspect only the target repository and paths needed for the current task;
- create and update project knowledge in a configurable location such as `.ai/`;
- maintain local hash/index/cache data to detect relevant changes;
- generate a small, traceable context pack for the coding agent;
- work without a GitHub account, network access, Docker, a database, or an LLM for core deterministic features.

The target project's source code and local cache do not need to be uploaded to this tool's GitHub repository.

## What GitHub Actions should and should not do

**Appropriate optional uses**
- Run this repository's automated tests on supported Python versions.
- Check formatting, package builds, and release artifacts.
- Publish a versioned package or GitHub release when maintainers choose to do so.

**Not part of the core design**
- Requiring GitHub Actions to analyze a user's project.
- Uploading private repositories or source files to CI just to build context.
- Requiring GitHub-hosted runners, GitHub APIs, or cloud services for normal local analysis.

GitHub Actions can validate the product; they should not be the engine that powers each user's project analysis.

## Intended architecture

```text
GitHub repository
  ├── source code, tests, docs, agent skill
  └── optional CI and release workflows
             |
        clone / install
             |
             v
Developer's computer
  ├── opencode-project CLI
  ├── target repository (local files + optional .git)
  ├── .ai/ project knowledge (configurable)
  └── generated task context pack
             |
             v
OpenCode or another coding agent
  └── reads only the context pack and task-relevant source
```

## Implementation order

1. **Context Engine** — classify a task and select a small set of relevant project knowledge and source paths. Produce a context pack with source references and freshness metadata.
2. **Incremental Knowledge Engine** — create a deterministic manifest using file hashes and Git revision data; identify changed inputs and invalidate only affected records.
3. **Session Continuity Engine** — write and load compact checkpoints containing status, decisions, changed files, verification results, and the next action. Do not store raw chat transcripts.
4. **Agent adapters** — expose the context pack through generic Markdown first, then add OpenCode-specific conveniences without coupling the core engine to one agent.
5. **Optional GitHub integration** — only add remote repository operations if a concrete use case requires them. Local analysis must continue to work without it.

## Design constraints

- Keep the core local-first and provider-independent.
- Prefer Python standard library and deterministic algorithms.
- Do not add a database, Docker, mandatory network access, or a model API without demonstrated need.
- Never treat generated summaries as stronger evidence than current source files.
- Do not mark a capability complete until implementation and focused tests exist.

## Current status

This document defines the deployment boundary and implementation sequence. It does not mean the Context, Incremental Knowledge, or Session Continuity engines have already been implemented. Their delivery status remains tracked in [the roadmap](ROADMAP.md).
