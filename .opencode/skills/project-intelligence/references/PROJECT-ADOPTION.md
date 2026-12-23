# Project Initialization and Adoption

This procedure is the operational workflow for an explicit request such as "Apply Project Intelligence to this project", "Initialize Project Intelligence", or "Adopt the Project Intelligence workflow".

An explicit adoption request authorizes the agent to inspect the repository and make ordinary, non-destructive documentation and project-instruction changes needed to establish the workflow. It is not merely a request for an audit, report, or proposed plan. Do the work in the current repository and report what was actually changed. Do not ask the user to approve each routine documentation file.

## 1. Establish the repository baseline

1. Read applicable agent instructions (including root and relevant nested AGENTS.md files), README files, manifests, and the existing documentation index.
2. Inspect the top-level tree and targeted subdirectories. Identify the language, frameworks, build system, runtime, entry points, tests, deployment model, and repository conventions from evidence.
3. Check Git status and current changes when Git is available. Never overwrite or discard user changes.
4. Identify existing documentation and knowledge systems before creating anything. Look for architecture notes, decisions, developer guides, runbooks, task state, changelogs, and project-specific agent instructions.
5. Record uncertainty explicitly. Do not infer that a feature, command, deployment path, or test works merely because documentation mentions it.

Keep the inspection proportional. Do not recursively read the entire repository or run expensive commands without a concrete reason.

## 2. Design the smallest useful knowledge system

Adapt to the project rather than forcing a standard directory layout.

- Preserve and improve existing documentation where it already serves the purpose.
- Prefer the repository's established documentation location and naming conventions.
- If a suitable root AGENTS.md exists, update it carefully rather than adding competing instruction files.
- If no suitable agent instructions exist, create a concise root AGENTS.md that tells future agents how to work in this repository and points to the project's knowledge index.
- If the project has no durable knowledge index, create a small one in an appropriate existing documentation area (for example docs/PROJECT-INTELLIGENCE.md or .ai/INDEX.md). Choose one location, not both.
- Add detailed notes only when useful and supported by evidence. Typical subjects include architecture, development commands, decisions, and current state; not every project needs separate files for all of them.
- Do not duplicate the README, package manifest, source code, or existing documentation. Link to authoritative files instead.
- Do not add empty placeholder documents, generic boilerplate, or a large template hierarchy.

The resulting entry point should explain where the authoritative project knowledge lives and how to keep it current.

## 3. Capture verified project knowledge

Document only what inspection supports:

- Project purpose and current scope.
- Technology stack and important versions, where verified.
- Main entry points, major components, and their responsibilities.
- Important data/configuration locations and external integrations, without recording secret values.
- Exact useful commands for setup, development, build, tests, run, and deployment. Mark commands as documented but unverified if they were not executed.
- Existing architectural constraints and durable decisions, with evidence or source paths.
- Testing strategy and known limitations.
- Current state, active work, blockers, and the next useful action only when these can be established.

Prefer concise summaries with links to source paths. Distinguish facts, assumptions, and unknowns. Do not invent project goals, architecture, commands, or test results.

## 4. Make the adoption changes

Apply the chosen structure directly:

1. Create or carefully update the root AGENTS.md when needed. Keep it operational and concise: project-specific rules, critical commands, safety constraints, and links to the knowledge index.
2. Create or update one knowledge index that describes the project and links to relevant authoritative documents.
3. Update existing architecture/development/decision documents only where there are verified gaps or stale information.
4. Add a current-state checkpoint only if the repository has active work that can be established from current evidence. Do not fabricate a roadmap or task state.
5. Ensure the README remains user-facing; do not turn it into a duplicate agent manual.
6. Preserve all unrelated files and existing user work.

Routine documentation and instruction changes are part of adoption. Ask first only when a proposed change is destructive, irreversible, security-sensitive, externally visible, changes product behavior, or conflicts with an explicit project constraint.

## 5. Verify and report

Perform proportionate verification:

- Review the final diff and ensure links and paths point to real files.
- Validate formatting or run documentation checks if the repository provides inexpensive relevant checks.
- Run code tests only if code changed or a specific adoption claim requires them.
- Do not install dependencies or execute unknown scripts merely to complete documentation adoption.
- State exactly what was inspected, created, updated, not verified, and left unresolved.

Finish with a concise adoption report:
- detected project type and stack;
- knowledge structure selected and why;
- files created or updated;
- commands/checks actually run and outcomes;
- important unknowns or blockers;
- suggested next action.

Do not claim full adoption if essential repository areas could not be inspected. In that case, complete the safe portion and clearly identify the remaining gap.
