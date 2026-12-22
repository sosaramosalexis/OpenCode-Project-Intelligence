# Design Decisions

This file records durable architectural choices. Revisit a decision when new evidence justifies doing so; do not silently reverse it.

## D-001 — Local-first core

**Decision:** Core analysis operates on local repositories and does not require a hosted service.

**Reason:** Portability, privacy, predictable cost, and offline use.

## D-002 — GitHub is optional

**Decision:** GitHub may be used for collaboration or repository access, but it is not a core dependency. Local folders and other Git hosts remain valid inputs.

**Reason:** Avoid vendor lock-in and support local/private projects.

## D-003 — Model/provider independence

**Decision:** The core data model and workflows must not depend on a specific LLM or coding agent.

**Reason:** Users should be able to reuse project knowledge across tools and providers.

## D-004 — Deterministic-first analysis

**Decision:** Use ordinary code for inventories, hashes, file comparisons, manifest parsing, and other deterministic work. Use AI only when interpretation or synthesis adds value.

**Reason:** Lower cost, repeatability, and fewer hallucinated technical facts.

## D-005 — Read-only analysis by default

**Decision:** Initial analysis reports findings without changing source files or executing repository scripts.

**Reason:** Safety and trust when inspecting unknown repositories.

## D-006 — Lightweight Python core

**Decision:** Start with Python 3.11+ and the standard library; isolate platform-specific integrations.

**Reason:** Portability and low operational overhead.

## D-007 — Adapt the template, do not impose it

**Decision:** This repository is a reference template. Projects may adopt only the documents, folders, and conventions that suit their needs.

**Reason:** A universal baseline should improve projects rather than force unrelated projects into one shape.
