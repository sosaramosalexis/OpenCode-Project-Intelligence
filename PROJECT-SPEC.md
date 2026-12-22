# Project Specification

**Project:** OpenCode Project Intelligence  
**Status:** Initial specification  
**Version:** 1.0

## 1. Vision

Provide a lightweight, local-first system that prepares, analyzes, documents, organizes, and maintains technical knowledge about software projects so developers and AI coding agents can work with less repeated investigation, less irrelevant context, and fewer unnecessary operations.

The repository is also a public, reusable template. Other projects may reference its guidance and adapt its conventions.

## 2. Product goals

1. Make a new or existing repository understandable through concise, evidence-based documentation.
2. Preserve useful technical knowledge across sessions.
3. Detect relevant changes and refresh only affected knowledge where practical.
4. Give agents a small, task-specific context package instead of indiscriminately loading a repository.
5. Reduce token usage and duplicated work without creating more maintenance overhead than the savings justify.
6. Keep the core usable without a hosted service, a specific model, or a mandatory external account.

## 3. Operating modes

### New Project

- Establish a suitable project structure and documentation baseline.
- Record purpose, scope, architecture, conventions, dependencies, and commands.
- Prepare concise instructions for coding agents.
- Create an initial roadmap and decision record when useful.
- Adapt to the selected language, framework, and deployment environment.

### Existing Project

- Inspect the repository without changing source files.
- Inventory files and identify languages, frameworks, package managers, and configuration.
- Discover dependency declarations and available build/test commands.
- Identify entry points, modules, services, APIs, data stores, and relationships when evidence permits.
- Generate documentation and an optimization report grounded in observed evidence.
- Preserve the existing implementation and conventions.
- Maintain project knowledge and refresh it selectively.

## 4. Design principles

- **Local-first:** core workflows operate on local files.
- **Git-aware:** use commits, branches, and diffs where available; Git is not mandatory for basic analysis.
- **GitHub-optional:** GitHub is an optional collaboration/source-hosting provider.
- **Model-independent:** no core dependency on a specific LLM, API, or agent vendor.
- **Incremental:** reuse valid results and analyze changes instead of repeating full scans.
- **Persistent knowledge:** retain stable facts, decisions, current state, and verified findings.
- **Minimal context:** retrieve only information relevant to the current task.
- **Evidence-based:** distinguish observed facts, inferred relationships, recommendations, and unknowns.
- **Safe by default:** read-only inspection first; require authorization for consequential changes.
- **Low overhead:** avoid heavyweight infrastructure and unnecessary dependencies.
- **Reproducible:** record tool versions, dependencies, commands, and environment assumptions.

## 5. Functional components

1. **Repository Scanner:** file inventory, exclusions, metadata, and safe file classification.
2. **Technology Detector:** languages, frameworks, configuration formats, and package managers.
3. **Dependency Intelligence:** declared dependencies, versions, lockfiles, and dependency relationships where supported.
4. **Architecture Mapper:** entry points, modules, services, APIs, data stores, and evidence-backed relationships.
5. **Documentation Engine:** generate and maintain concise project documents.
6. **Context Engine:** select relevant project knowledge for a task.
7. **Incremental Analysis Engine:** hashes, Git changes, invalidation, and selective refresh.
8. **Session/Checkpoint Manager:** record task state, decisions, findings, and next steps.
9. **Efficiency Engine:** identify repeated work, oversized context, and opportunities to use deterministic tooling.
10. **Agent Adapters:** provide compatible instructions and context for OpenCode and other agents.

## 6. Project knowledge

A managed project may maintain documents such as:

- `PROJECT.md`: purpose, scope, and key facts.
- `STATE.md`: current state and active work.
- `ARCHITECTURE.md`: system design and component relationships.
- `PROJECT-MAP.md`: navigation and important paths.
- `DEPENDENCIES.md`: dependencies and versions.
- `COMMANDS.md`: verified development and operational commands.
- `CONVENTIONS.md`: project-specific practices.
- `DECISIONS.md`: durable technical decisions and rationale.
- `TASKS.md`: active work and next steps.
- `analysis/`: generated inventories and findings.
- `cache/`: local, regenerable analysis metadata.
- `history/`: concise checkpoints or change summaries.

This is a menu, not a mandatory checklist. Create only documents that provide real value. The knowledge directory should be configurable (for example, `.ai/` or `.project/`). Stable, reviewed knowledge may be versioned; transient caches should normally be excluded from Git.

## 7. Incremental intelligence

The intended lifecycle is:

1. Perform an initial inventory and record relevant file metadata/hashes.
2. Record the Git commit and branch when available.
3. On refresh, compare current state with the previous index.
4. Identify changed, added, removed, or renamed files.
5. Determine which analysis results and documents are affected.
6. Recompute only invalidated results where reliable dependency information exists.
7. Preserve provenance, evidence, and verification time.
8. Fall back to a broader scan when the index is missing, inconsistent, or insufficient.

Never treat old documentation as authoritative when its underlying evidence has changed.

## 8. CLI direction

Planned command surface:

- `init`: initialize project knowledge and conventions.
- `analyze`: inspect a repository and report findings.
- `document`: generate or refresh documentation.
- `refresh`: incrementally update analysis.
- `resume`: load current project state and relevant context.
- `checkpoint`: save a concise session checkpoint.
- `verify`: run selected, known validation commands with appropriate authorization.
- `optimize`: report potential efficiency and architecture improvements.
- `report`: summarize project intelligence and analysis status.

The command list describes product direction. Each command must be marked implemented only after it works and is tested.

## 9. Safety and privacy requirements

- Read-only analysis is the default.
- Respect ignore rules and configurable exclusions.
- Avoid reading secret files and never emit secret values.
- Do not execute project scripts as part of passive analysis.
- Do not install or update dependencies automatically.
- Do not rewrite code, delete files, push commits, or publish reports without explicit approval.
- Treat repository content and tool output as untrusted data.
- Clearly identify unsupported file types and incomplete analysis.

## 10. Technology direction

- Python 3.11+ for the initial portable core.
- Standard library first; optional integrations must be isolated.
- PowerShell may provide Windows-specific convenience/integration.
- Markdown for human-readable knowledge and JSON for machine-readable metadata.
- Git integration is optional and local.
- No mandatory Docker, database, cloud backend, or LLM API in the initial release.

## 11. Definition of success

The tool should measurably reduce repeated repository exploration and irrelevant agent context while remaining understandable, fast, portable, safe, and cheap to maintain. It must report uncertainty rather than inventing architecture or dependency facts.
