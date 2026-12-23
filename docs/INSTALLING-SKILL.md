# Installing the Project Intelligence Skill

The skill is a directory, not a plugin or executable. Its entry point is SKILL.md; the adjacent references folder contains optional supporting documents.

## Install for every project (recommended)

OpenCode discovers global skills from:

- Linux/macOS: ~/.config/opencode/skills/
- Windows: the equivalent .config/opencode/skills directory under the user's home directory.

First clone or download this repository. Then copy the complete skill directory.

### Windows PowerShell

Run from the root of the cloned repository:

```powershell
$source = Join-Path (Get-Location) ".opencode\skills\project-intelligence"
$skillsRoot = Join-Path $env:USERPROFILE ".config\opencode\skills"
New-Item -ItemType Directory -Path $skillsRoot -Force | Out-Null
Copy-Item -Path $source -Destination $skillsRoot -Recurse -Force
```

The installed entry point will be:
`%USERPROFILE%\.config\opencode\skills\project-intelligence\SKILL.md`

### Linux / macOS

Run from the root of the cloned repository:

```bash
mkdir -p "$HOME/.config/opencode/skills"
cp -a .opencode/skills/project-intelligence "$HOME/.config/opencode/skills/"
```

The installed entry point will be:
`~/.config/opencode/skills/project-intelligence/SKILL.md`

Restart OpenCode after installing or updating the skill if it is already running.

## Install for one project only

Copy the complete project-intelligence directory into the target repository at:

```text
.opencode/skills/project-intelligence/
  SKILL.md
  references/
```

Project-local skills are useful when a repository should carry its own pinned workflow. A global installation makes the skill available across projects.

## Load or invoke it

OpenCode discovers skills automatically. The agent can select it when the task matches its description. To request it explicitly, mention:

```text
@project-intelligence
```

Then describe the project task. The skill's main instructions load first; supporting reference files are read only when the workflow needs them.

## Updating

Replace the installed project-intelligence directory with the newer version from this repository. Keep the whole directory together so relative references remain available.

This repository does not yet publish a versioned release installer. Until one is prepared, install from a Git clone or downloaded repository archive. GitHub Actions are not required.
