#!/usr/bin/env bash
set -euo pipefail

REPOSITORY_ARCHIVE="https://github.com/sosaramosalexis/OpenCode-Project-Intelligence/archive/refs/heads/main.zip"
SKILL_RELATIVE_PATH="OpenCode-Project-Intelligence-main/.opencode/skills/project-intelligence"
SKILLS_DIR="${HOME}/.config/opencode/skills"
DESTINATION="${SKILLS_DIR}/project-intelligence"

for command_name in curl unzip; do
  if ! command -v "$command_name" >/dev/null 2>&1; then
    printf 'Error: required command not found: %s\n' "$command_name" >&2
    printf 'Ubuntu/Debian: sudo apt-get update && sudo apt-get install -y curl unzip\n' >&2
    exit 1
  fi
done

if [[ -z "${HOME:-}" || "$HOME" == "/" ]]; then
  printf 'Error: HOME is not set to a valid user home directory.\n' >&2
  exit 1
fi

WORK_DIR="$(mktemp -d)"
STAGED_DIR="${SKILLS_DIR}/.project-intelligence-staging-$$"
cleanup() {
  rm -rf "$WORK_DIR" "$STAGED_DIR"
}
trap cleanup EXIT

curl --fail --silent --show-error --location "$REPOSITORY_ARCHIVE" -o "$WORK_DIR/repository.zip"
unzip -q "$WORK_DIR/repository.zip" -d "$WORK_DIR"

SOURCE_DIR="${WORK_DIR}/${SKILL_RELATIVE_PATH}"
if [[ ! -f "${SOURCE_DIR}/SKILL.md" || ! -d "${SOURCE_DIR}/references" ]]; then
  printf 'Error: downloaded archive does not contain the expected Project Intelligence skill.\n' >&2
  exit 1
fi

mkdir -p "$SKILLS_DIR"
cp -a "$SOURCE_DIR" "$STAGED_DIR"

# Replace the installed copy only after the new copy has been downloaded and validated.
rm -rf "$DESTINATION"
mv "$STAGED_DIR" "$DESTINATION"

printf 'Project Intelligence installed successfully.\n'
printf 'Location: %s\n' "$DESTINATION"
printf 'Restart OpenCode to load the skill.\n'
