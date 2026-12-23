# Development and Verification Reference

## Baseline
- Python 3.11 or newer for the reference CLI.
- Git is recommended, not mandatory for basic development.
- No mandatory runtime dependencies.

## Engineering conventions
- Prefer the standard library.
- Use type hints for public functions and pathlib for filesystem paths.
- Keep modules focused; avoid speculative abstractions.
- Separate deterministic analysis from optional AI interpretation.
- Treat repository files as untrusted input.
- Keep generated cache data separate from reviewed project knowledge.
- Add tests for behavior changes and document unsupported cases.

## Verification discipline
1. Identify the smallest relevant tests/checks.
2. Run only checks appropriate to changed behavior.
3. Record exact commands and actual outcomes.
4. Do not claim checks that were not run.
5. Update roadmap status only when implementation and tests or a documented verification method support completion.

## Reference CLI currently documented
opencode-project analyze . reports basic metadata inventory (paths, sizes, extensions). It does not imply full dependency, architecture, or context-engine functionality.