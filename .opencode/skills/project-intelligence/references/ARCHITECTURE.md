# Architecture Reference

The intended design is a small local core with optional integrations at its edges.

## Logical layers
1. CLI/user interface.
2. Application workflows (analyze, initialize, refresh, resume, report).
3. Deterministic analysis core (inventory, supported config parsing, hashes, repository-state comparison).
4. Knowledge store (Markdown plus versioned JSON metadata; configurable location).
5. Adapters (Git, coding agents, optional providers).

The deterministic core must remain useful without an LLM. Models may interpret evidence or draft documents but must not replace deterministic facts such as paths, declared versions, hashes, or exit codes.

## Data flow
Local repository → scanner/detectors → evidence records → knowledge/index → context selection and documentation → agent adapter/human reports.

## Knowledge and cache
Reviewed facts and decisions may be committed. Regenerable indexes/caches should be separate and ignored by default. Findings should identify evidence paths and source revision/time. Never treat stale summaries as current truth.

## Portability
Target Python 3.11+ and the standard library. Isolate platform-specific behavior. No required Docker, database, hosted backend, or model API.