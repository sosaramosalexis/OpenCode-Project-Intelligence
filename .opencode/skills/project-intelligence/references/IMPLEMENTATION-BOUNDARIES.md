# Implementation Boundaries

## GitHub versus local runtime
GitHub is the source/distribution/collaboration layer. The intelligence engine should run locally against the developer's local project. GitHub Actions are optional validation/release automation, never a runtime requirement.

## Repository responsibilities
Store source code, tests, documentation, generic agent instructions, and OpenCode skills. Optional CI may validate this repository, build packages, and publish releases.

## Local runtime responsibilities
Inspect the target repository locally; maintain configurable project knowledge and local hash/index/cache data; generate small traceable task-context packs. Core analysis must not require GitHub, network access, Docker, a database, or an LLM.

## Intended implementation order
1. Context Engine.
2. Incremental Knowledge Engine (manifest, hashes, Git change detection, selective invalidation).
3. Session Continuity Engine (compact checkpoints, no raw transcripts).
4. Agent adapters (generic Markdown first, OpenCode conveniences second).
5. Optional GitHub integration only for concrete use cases.

Keep the core local-first, provider-independent, deterministic where possible, and lightweight. A design document does not mean the capability is implemented.