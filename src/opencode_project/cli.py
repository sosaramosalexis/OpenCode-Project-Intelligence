"""Initial deterministic command-line interface."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

from opencode_project import __version__

DEFAULT_EXCLUDED_DIRS = {
    ".git", ".hg", ".svn", ".venv", "venv", "__pycache__",
    "node_modules", ".pytest_cache", ".mypy_cache", ".ruff_cache",
    "dist", "build",
}


def build_inventory(root: Path) -> dict[str, Any]:
    """Return a basic file inventory without reading file contents."""
    root = root.expanduser().resolve()
    if not root.exists():
        raise FileNotFoundError(f"Project path does not exist: {root}")
    if not root.is_dir():
        raise NotADirectoryError(f"Project path is not a directory: {root}")

    files: list[dict[str, Any]] = []
    extension_counts: dict[str, int] = {}
    for path in sorted(root.rglob("*")):
        if any(part in DEFAULT_EXCLUDED_DIRS for part in path.relative_to(root).parts):
            continue
        if path.is_symlink() or not path.is_file():
            continue
        relative = path.relative_to(root).as_posix()
        suffix = path.suffix.lower() or "[no extension]"
        extension_counts[suffix] = extension_counts.get(suffix, 0) + 1
        try:
            size = path.stat().st_size
        except OSError:
            size = None
        files.append({"path": relative, "size_bytes": size, "extension": suffix})

    return {
        "schema_version": 1,
        "root": str(root),
        "file_count": len(files),
        "extension_counts": dict(sorted(extension_counts.items())),
        "files": files,
        "notes": [
            "Metadata-only inventory; file contents are not read.",
            "This initial scanner uses built-in exclusions only.",
            "No source files were modified.",
        ],
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="opencode-project",
        description="Local-first project inventory and intelligence toolkit.",
    )
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    subparsers = parser.add_subparsers(dest="command")

    analyze_parser = subparsers.add_parser(
        "analyze", help="Print a basic read-only repository file inventory."
    )
    analyze_parser.add_argument("path", nargs="?", default=".", help="Project directory.")
    analyze_parser.add_argument(
        "--json", action="store_true", help="Emit machine-readable JSON (default output)."
    )

    args = parser.parse_args(argv)
    if args.command == "analyze":
        try:
            result = build_inventory(Path(args.path))
        except (OSError, ValueError) as exc:
            parser.error(str(exc))
        print(json.dumps(result, indent=2, ensure_ascii=False))
        return 0

    parser.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
