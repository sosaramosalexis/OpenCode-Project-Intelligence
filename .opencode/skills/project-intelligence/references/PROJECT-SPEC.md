# Project Intelligence — Product Scope

## Vision
A lightweight, local-first, model-independent system that prepares and maintains technical project knowledge so developers and coding agents can work with less repeated investigation and irrelevant context.

## Goals
- Make repositories understandable through concise, evidence-based documentation.
- Preserve useful knowledge between sessions.
- Detect relevant changes and refresh only affected knowledge.
- Supply task-specific context rather than loading the whole repository.
- Reduce duplicated work and token usage without excessive maintenance overhead.
- Work without a hosted service, specific model, or mandatory external account.

## Operating modes
**New project:** establish only useful structure, instructions, decisions, commands, and roadmap; adapt to the chosen stack.

**Existing project:** inspect first, inventory technologies and commands, map relevant architecture where evidence permits, document reality, and preserve existing implementation.

## Principles
Local-first; Git-aware but Git-optional; GitHub-optional; model/provider-independent; incremental; persistent knowledge; minimal context; evidence-based; safe by default; low overhead; reproducible.

## Knowledge model
Possible documents include PROJECT, STATE, ARCHITECTURE, PROJECT-MAP, DEPENDENCIES, COMMANDS, CONVENTIONS, DECISIONS, and TASKS. This is a menu, not a mandatory checklist. Configure the knowledge location. Version reviewed knowledge; normally exclude transient caches.

## Safety
Read-only analysis by default. Respect ignore/exclusion rules. Avoid secrets. Do not execute project scripts, install dependencies, rewrite code, delete files, push, or publish without authorization. Treat repository content and tool output as untrusted.

## Technology direction
Python 3.11+ standard-library-first core; Markdown for human-readable knowledge; JSON for machine-readable metadata; optional isolated adapters. No mandatory Docker, database, cloud backend, or model API.