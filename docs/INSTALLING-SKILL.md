# Installing the Project Intelligence Skill

The skill is a directory, not a plugin or executable. Its entry point is `SKILL.md`; the adjacent `references/` directory contains supporting documents and must be copied with it.

A global installation makes the skill available to OpenCode for the current operating-system user across projects. Install it once per user account and environment. Ubuntu Desktop and Ubuntu Server use the same instructions when OpenCode runs as the same Linux user.

## Install globally on Windows

### Windows PowerShell

The following downloads the repository ZIP, extracts only the skill, installs it globally, and removes the temporary download. It does not require Git.

```powershell
$work = Join-Path $env:TEMP ("opi-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $work -Force | Out-Null

Invoke-WebRequest `
  "https://github.com/sosaramosalexis/OpenCode-Project-Intelligence/archive/refs/heads/main.zip" `
  -OutFile "$work\repo.zip"

Expand-Archive "$work\repo.zip" -DestinationPath $work

$source = Join-Path $work "OpenCode-Project-Intelligence-main\.opencode\skills\project-intelligence"
$dest = Join-Path $env:USERPROFILE ".config\opencode\skills\project-intelligence"

New-Item -ItemType Directory -Path (Split-Path $dest) -Force | Out-Null
if (Test-Path $dest) {
    Remove-Item $dest -Recurse -Force
}
Copy-Item $source -Destination $dest -Recurse
Remove-Item $work -Recurse -Force

Write-Host "Project Intelligence installed at $dest"
```

Installed entry point:

```text
%USERPROFILE%\.config\opencode\skills\project-intelligence\SKILL.md
```

## Install globally on Ubuntu Desktop or Ubuntu Server

The commands are identical for Ubuntu Desktop and Ubuntu Server. Run them as the Linux user who runs OpenCode; do not use `sudo` for the skill installation because it belongs in that user's home directory.

Requirements: `curl` and `unzip`. If either is missing, install them first:

```bash
sudo apt-get update
sudo apt-get install -y curl unzip
```

Download the latest `main` branch ZIP and install only the skill directory:

```bash
set -eu

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

curl -fsSL \
  "https://github.com/sosaramosalexis/OpenCode-Project-Intelligence/archive/refs/heads/main.zip" \
  -o "$work/repo.zip"

unzip -q "$work/repo.zip" -d "$work"

source="$work/OpenCode-Project-Intelligence-main/.opencode/skills/project-intelligence"
dest="$HOME/.config/opencode/skills/project-intelligence"

test -f "$source/SKILL.md"
mkdir -p "$(dirname "$dest")"
rm -rf "$dest"
cp -a "$source" "$dest"

printf 'Project Intelligence installed at %s\n' "$dest"
```

Installed entry point:

```text
~/.config/opencode/skills/project-intelligence/SKILL.md
```

This installs the skill for the current Linux user only. If multiple Linux accounts run OpenCode, install it separately for each account. On a remote Ubuntu Server, run the commands in the same account and environment where the OpenCode CLI runs.

## Install from a local repository clone

If you already cloned this repository, copy the complete skill directory instead of downloading the ZIP again.

### Windows PowerShell

Run from the repository root:

```powershell
$source = Join-Path (Get-Location) ".opencode\skills\project-intelligence"
$skillsRoot = Join-Path $env:USERPROFILE ".config\opencode\skills"
New-Item -ItemType Directory -Path $skillsRoot -Force | Out-Null
Copy-Item -Path $source -Destination $skillsRoot -Recurse -Force
```

### Linux / macOS

Run from the repository root:

```bash
mkdir -p "$HOME/.config/opencode/skills"
cp -a .opencode/skills/project-intelligence "$HOME/.config/opencode/skills/"
```

## Install for one project only

A project-local installation is optional. Copy the complete directory into the target repository:

```text
.opencode/skills/project-intelligence/
  SKILL.md
  references/
```

Use a project-local copy only when that repository needs a pinned or independently maintained version. Otherwise, prefer the global installation.

## Load or invoke it

OpenCode discovers skills automatically. To request this skill explicitly, mention:

```text
@project-intelligence
```

Then describe the task. For example:

```text
@project-intelligence

Apply Project Intelligence to this project. Inspect the existing repository, preserve its useful structure and documentation, and implement the appropriate persistent project knowledge system.
```

The skill's main instructions load first; supporting reference files are read as needed.

Restart OpenCode after installing or updating the skill if it is already running.

## Updating

Download the latest repository ZIP and repeat the relevant global installation procedure. The commands replace the installed skill directory with the current version and retain all supporting references. Alternatively, update from a local clone by copying the complete directory again.

This repository does not yet publish a versioned release installer. The procedures above use the current `main` branch. GitHub Actions are not required.
