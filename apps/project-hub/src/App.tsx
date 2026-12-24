import { useCallback, useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

type WorkspaceMode = "general" | "gaming";
type Project = {
  id: string;
  name: string;
  path: string;
  available: boolean;
  workspaceMode: WorkspaceMode;
  modeOverride: WorkspaceMode | null;
  modeSource: "user" | "detected";
};

type Notice = { kind: "success" | "error"; message: string };
type GitStatus = { repositoryRoot: string; branch: string | null; upstream: string | null; ahead: number; behind: number; clean: boolean; changes: { indexStatus: string; worktreeStatus: string; path: string }[]; rawStatus: string };
type GitCommit = { hash: string; shortHash: string; author: string; date: string; subject: string };
type HubView = "dashboard" | "settings" | "about";

function App() {
  const [activeView, setActiveView] = useState<HubView>("dashboard");
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [gitStatus, setGitStatus] = useState<GitStatus | null>(null);
  const [gitError, setGitError] = useState("");
  const [gitBranches, setGitBranches] = useState<string[]>([]);
  const [gitDiff, setGitDiff] = useState("");
  const [gitStagedDiff, setGitStagedDiff] = useState("");
  const [cloneUrl, setCloneUrl] = useState("");
  const [cloneFolder, setCloneFolder] = useState("");
  const [cloneParent, setCloneParent] = useState("");
  const [gitHistory, setGitHistory] = useState<GitCommit[]>([]);
  const [branchName, setBranchName] = useState("");
  const [commitMessage, setCommitMessage] = useState("");
  const [gitBusy, setGitBusy] = useState(false);

  const activeProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId) ?? null,
    [projects, activeProjectId],
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const next = await invoke<Project[]>("list_projects");
      setProjects(next);
      setActiveProjectId((current) =>
        current && next.some((project) => project.id === current)
          ? current
          : next[0]?.id ?? "",
      );
    } catch (error) {
      setNotice({ kind: "error", message: String(error) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const refreshGit = useCallback(async () => {
    if (!activeProject?.available) { setGitStatus(null); setGitError(""); setGitBranches([]); setGitDiff(""); setGitStagedDiff(""); setGitHistory([]); return; }
    try {
      const [status, branches, diff, stagedDiff, history] = await Promise.all([
        invoke<GitStatus>("git_inspect", { path: activeProject.path }),
        invoke<string[]>("git_branches", { path: activeProject.path }),
        invoke<string>("git_diff", { path: activeProject.path, staged: false }),
        invoke<string>("git_diff", { path: activeProject.path, staged: true }),
        invoke<GitCommit[]>("git_history", { path: activeProject.path }),
      ]);
      setGitStatus(status); setGitError(""); setGitBranches(branches); setGitDiff(diff); setGitStagedDiff(stagedDiff); setGitHistory(history);
    } catch (error) { setGitStatus(null); setGitError(String(error)); setGitBranches([]); setGitDiff(""); setGitStagedDiff(""); }
  }, [activeProject]);

  useEffect(() => { void refreshGit(); }, [refreshGit]);


  async function copyText(value: string, label: string) {
    if (!value) {
      setNotice({ kind: "error", message: `Nothing to copy for ${label.toLowerCase()}.` });
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      setNotice({ kind: "success", message: `${label} copied to clipboard.` });
    } catch (error) {
      setNotice({ kind: "error", message: `Could not copy ${label.toLowerCase()}: ${String(error)}` });
    }
  }


  async function cloneRepository() {
    if (!cloneUrl.trim() || !cloneParent || !cloneFolder.trim()) return;
    const separator = cloneParent.includes("\\") ? "\\" : "/";
    const destination = cloneParent.replace(/[\\/]+$/, "") + separator + cloneFolder.trim();
    setGitBusy(true); setNotice(null);
    try {
      const result = await invoke<string>("git_clone", { url: cloneUrl.trim(), destination });
      const project = await invoke<Project>("add_project", { path: destination });
      setProjects((current) => [...current, project]);
      setActiveProjectId(project.id);
      setCloneUrl(""); setCloneFolder(""); setCloneParent("");
      setNotice({ kind: "success", message: result + " Project registered in the Hub." });
    } catch (error) { setNotice({ kind: "error", message: String(error) }); }
    finally { setGitBusy(false); }
  }

  async function chooseCloneParent() {
    const selected = await open({ directory: true, multiple: false, title: "Choose where to clone the repository" });
    if (typeof selected === "string") setCloneParent(selected);
  }

  async function runGit(action: string, args: Record<string, unknown> = {}) {
    if (!activeProject) return;
    setGitBusy(true); setNotice(null);
    try {
      const result = await invoke<string>(action, { path: activeProject.path, ...args });
      setNotice({ kind: "success", message: result });
      await refreshGit();
    } catch (error) { setNotice({ kind: "error", message: String(error) }); }
    finally { setGitBusy(false); }
  }


  async function addProject() {
    const selected = await open({ directory: true, multiple: false, title: "Select a project folder" });
    if (typeof selected !== "string") return;
    setBusy(true);
    setNotice(null);
    try {
      const project = await invoke<Project>("add_project", { path: selected });
      setProjects((current) => [...current, project]);
      setActiveProjectId(project.id);
      setNotice({ kind: "success", message: `Added ${project.name} · ${project.workspaceMode === "gaming" ? "Gaming" : "General"} workspace detected` });
    } catch (error) {
      setNotice({ kind: "error", message: String(error) });
    } finally {
      setBusy(false);
    }
  }

  async function changeWorkspaceMode(value: string) {
    if (!activeProject) return;
    const mode = value === "auto" ? null : value as WorkspaceMode;
    setBusy(true);
    setNotice(null);
    try {
      const updated = await invoke<Project>("set_project_mode", { id: activeProject.id, mode });
      setProjects((current) => current.map((project) => project.id === updated.id ? updated : project));
      setNotice({
        kind: "success",
        message: mode
          ? `${updated.name} now opens in ${updated.workspaceMode === "gaming" ? "Gaming" : "General"} workspace`
          : `${updated.name} now follows automatic project detection`,
      });
    } catch (error) {
      setNotice({ kind: "error", message: String(error) });
    } finally {
      setBusy(false);
    }
  }

  async function openProject(project: Project) {
    setBusy(true);
    setNotice(null);
    try {
      await invoke("open_project", { path: project.path });
      setNotice({ kind: "success", message: `Opened ${project.name} in the system file manager` });
    } catch (error) {
      setNotice({ kind: "error", message: String(error) });
    } finally {
      setBusy(false);
    }
  }

  async function relinkProject(project: Project) {
    const selected = await open({ directory: true, multiple: false, title: `Locate ${project.name}` });
    if (typeof selected !== "string") return;
    setBusy(true);
    setNotice(null);
    try {
      const updated = await invoke<Project>("relink_project", { id: project.id, path: selected });
      setProjects((current) => current.map((item) => item.id === updated.id ? updated : item));
      setNotice({ kind: "success", message: `Relinked ${updated.name}; workspace mode re-evaluated` });
    } catch (error) {
      setNotice({ kind: "error", message: String(error) });
    } finally {
      setBusy(false);
    }
  }

  async function unregisterProject(project: Project) {
    if (!window.confirm(`Remove ${project.name} from this Hub? The project files will NOT be deleted.`)) return;
    setBusy(true);
    setNotice(null);
    try {
      await invoke("unregister_project", { id: project.id });
      const remaining = projects.filter((item) => item.id !== project.id);
      setProjects(remaining);
      if (activeProjectId === project.id) setActiveProjectId(remaining[0]?.id ?? "");
      setNotice({ kind: "success", message: `Removed ${project.name} from the Hub. Files were kept.` });
    } catch (error) {
      setNotice({ kind: "error", message: String(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">PH</span><div><strong>Project Hub</strong><small>One hub · Multiple workspaces</small></div></div>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={activeView === "dashboard" ? "nav-button active" : "nav-button"} onClick={() => setActiveView("dashboard")}>Projects</button>
          <button className={activeView === "settings" ? "nav-button active" : "nav-button"} onClick={() => setActiveView("settings")}>Settings</button>
          <button className={activeView === "about" ? "nav-button active" : "nav-button"} onClick={() => setActiveView("about")}>About</button>
        </nav>
        <div className="top-actions">
          <span className="local-indicator"><i /> Local workspace</span>
          {activeView === "dashboard" && <button className="primary" onClick={() => void addProject()} disabled={busy}>＋ Add project</button>}
        </div>
      </header>

      {activeView === "dashboard" ? <>
      <section className="workspace-bar">
        <div className="switcher-field project-switcher">
          <label htmlFor="active-project">ACTIVE PROJECT</label>
          <select id="active-project" value={activeProjectId} onChange={(event) => setActiveProjectId(event.target.value)} disabled={loading || projects.length === 0}>
            {projects.length === 0 ? <option value="">No project selected</option> : projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
          </select>
        </div>
        <div className="switcher-field mode-switcher">
          <label htmlFor="workspace-mode">WORKSPACE MODE</label>
          <select id="workspace-mode" value={activeProject?.modeOverride ?? "auto"} onChange={(event) => void changeWorkspaceMode(event.target.value)} disabled={busy || !activeProject}>
            <option value="auto">Auto · {activeProject?.workspaceMode === "gaming" ? "Gaming detected" : "General detected"}</option>
            <option value="general">General</option>
            <option value="gaming">Gaming</option>
          </select>
        </div>
        <div className="mode-summary">
          <span className={`mode-mark ${activeProject?.workspaceMode ?? "general"}`}>{activeProject?.workspaceMode === "gaming" ? "G" : "P"}</span>
          <div><strong>{activeProject?.workspaceMode === "gaming" ? "Gaming workspace" : "General workspace"}</strong><small>{activeProject?.modeSource === "user" ? "Manual project setting" : "Automatically detected"}</small></div>
        </div>
      </section>

      <section className="welcome">
        <div>
          <p className="eyebrow">{activeProject?.workspaceMode === "gaming" ? "GAMING WORKSPACE" : "PROJECT WORKSPACE"}</p>
          <h1>{activeProject ? activeProject.name : "Your projects, in one place."}</h1>
          <p className="muted">{activeProject?.workspaceMode === "gaming"
            ? "This project is using the Gaming workspace. Shared project management stays in this Hub; compatible game tools will be added as real modules."
            : "Register and manage unrelated local repositories from one dashboard. Your project files stay where they are."}</p>
        </div>
        <div className="count"><strong>{projects.length.toString().padStart(2, "0")}</strong><span>registered projects</span></div>
      </section>

      {notice && <div className={`notice ${notice.kind}`} role="status">{notice.message}<button onClick={() => setNotice(null)} aria-label="Dismiss">×</button></div>}


      <section className="git-panel">

        <div className="git-card clone-card">
          <h3>Clone repository</h3>
          <p className="muted">Uses your existing Git Credential Manager or SSH agent. Do not put passwords or tokens in the URL.</p>
          <input value={cloneUrl} onChange={(event) => setCloneUrl(event.target.value)} placeholder="https://github.com/owner/repository.git or git@github.com:owner/repository.git" />
          <div className="branch-create"><input value={cloneFolder} onChange={(event) => setCloneFolder(event.target.value)} placeholder="Folder name" /><button className="secondary small" onClick={() => void chooseCloneParent()} disabled={gitBusy}>Choose location</button></div>
          {cloneParent && <p className="muted">Parent folder: {cloneParent}</p>}
          <button className="primary small" onClick={() => void cloneRepository()} disabled={gitBusy || !cloneUrl.trim() || !cloneFolder.trim() || !cloneParent}>Clone and register</button>
        </div>

      </section>
      {activeProject && activeProject.available && <section className="git-panel">
        <div className="section-heading"><div><h2>Git repository</h2><p className="muted">Real repository state and explicitly initiated Git operations</p></div><button className="secondary" onClick={() => void refreshGit()} disabled={gitBusy}>Refresh Git</button></div>
        {!gitStatus ? <div className="empty compact"><p>{gitError || "Git status unavailable. Confirm Git is installed and this project belongs to a repository."}</p></div> : <>
          <div className="git-summary">
            <div><small>BRANCH</small><strong>{gitStatus.branch ?? "Detached HEAD"}</strong></div>
            <div><small>UPSTREAM</small><strong>{gitStatus.upstream ?? "Not configured"}</strong></div>
            <div><small>REMOTE STATUS</small><strong>{gitStatus.ahead} ahead · {gitStatus.behind} behind</strong></div>
            <div><small>WORKING TREE</small><strong>{gitStatus.clean ? "Clean" : gitStatus.changes.length + " changed file(s)"}</strong></div>
          </div>
          <div className="git-actions">
            <button className="secondary small" onClick={() => void runGit("git_fetch")} disabled={gitBusy}>Fetch</button>
            <button className="secondary small" onClick={() => { if (window.confirm("Pull with --ff-only? Local changes block this operation.")) void runGit("git_pull"); }} disabled={gitBusy || !gitStatus.upstream}>Pull (fast-forward only)</button>
            <button className="secondary small" onClick={() => { if (window.confirm("Push this branch to its configured upstream?")) void runGit("git_push"); }} disabled={gitBusy || !gitStatus.upstream}>Push</button>
            <button className="secondary small" onClick={() => { if (window.confirm("Stage all current changes? Review the diff before committing.")) void runGit("git_stage"); }} disabled={gitBusy || gitStatus.clean}>Stage all changes</button>
            <button className="secondary small" onClick={() => { if (window.confirm("Unstage all changes? Working files will be preserved.")) void runGit("git_unstage"); }} disabled={gitBusy}>Unstage all</button>
          </div>
          <div className="git-grid">
            <div className="git-card">
              <h3>Changes</h3>
              {gitStatus.changes.length === 0 ? <p className="muted">No uncommitted changes.</p> : <ul className="git-change-list">{gitStatus.changes.map((change) => <li key={change.path}><code>{change.indexStatus}{change.worktreeStatus}</code><span>{change.path}</span><button className="copy-button" onClick={() => void copyText(change.path, "File path")} title="Copy file path" aria-label={`Copy path for ${change.path}`}>Copy</button></li>)}</ul>}
              <div className="git-subheading"><h3>Unstaged diff</h3><button className="copy-button" onClick={() => void copyText(gitDiff, "Unstaged diff")} disabled={!gitDiff}>Copy diff</button></div>
              <pre className="git-output">{gitDiff || "No unstaged diff."}</pre>
              <div className="git-subheading"><h3>Staged diff (review before commit)</h3><button className="copy-button" onClick={() => void copyText(gitStagedDiff, "Staged diff")} disabled={!gitStagedDiff}>Copy diff</button></div>
              <pre className="git-output">{gitStagedDiff || "No staged diff."}</pre>
            </div>
            <div className="git-card">
              <h3>Branches</h3>
              <div className="branch-create"><input value={branchName} onChange={(event) => setBranchName(event.target.value)} placeholder="New branch name" /><button className="secondary small" disabled={gitBusy || !branchName.trim() || !gitStatus.clean} onClick={() => void runGit("git_create_branch", { name: branchName }).then(() => setBranchName(""))}>Create</button></div>
              <select className="branch-select" value={gitStatus.branch ?? ""} onChange={(event) => { if (window.confirm("Switch to " + event.target.value + "? Local changes must be committed first.")) void runGit("git_switch_branch", { name: event.target.value }); }} disabled={gitBusy || !gitStatus.clean}>
                {gitBranches.map((branch) => <option key={branch} value={branch}>{branch}</option>)}
              </select>
              <div className="branch-copy-list" aria-label="Copy branch names">{gitBranches.map((branch) => <div key={branch}><code>{branch}</code><button className="copy-button" onClick={() => void copyText(branch, "Branch name")} title={`Copy branch ${branch}`}>Copy</button></div>)}</div>
              <h3>Commit staged changes</h3>
              <textarea value={commitMessage} onChange={(event) => setCommitMessage(event.target.value)} placeholder="Commit message" rows={3} />
              <button className="primary small" disabled={gitBusy || !commitMessage.trim()} onClick={() => { if (window.confirm("Create a commit from staged changes? Review staged changes first.")) void runGit("git_commit", { message: commitMessage }).then(() => setCommitMessage("")); }}>Commit staged</button>
              <h3>Recent history</h3>
              <ul className="git-history">{gitHistory.slice(0, 8).map((item) => <li key={item.hash}><code>{item.shortHash}</code><span>{item.subject}</span><small>{item.author} · {item.date}</small><button className="copy-button history-copy" onClick={() => void copyText(`Commit: ${item.hash}\nSubject: ${item.subject}\nAuthor: ${item.author}\nDate: ${item.date}`, "Commit details")} title={`Copy commit ${item.shortHash}`}>Copy</button></li>)}</ul>
            </div>
          </div>
        </>}
      </section>}

      <section className="section-heading"><div><h2>Project workspace</h2><p className="muted">Select a project to change its active workspace</p></div><button className="secondary" onClick={() => void refresh()} disabled={loading || busy}>↻ Refresh</button></section>

      {loading ? <div className="empty"><div className="spinner" /><p>Loading project registry…</p></div> :
        projects.length === 0 ? <div className="empty"><div className="empty-icon">⌂</div><h3>No projects registered</h3><p>Add an existing project folder to get started. Registration does not move or modify project files.</p><button className="primary" onClick={() => void addProject()} disabled={busy}>＋ Add your first project</button></div> :
        <div className="project-grid">{projects.map((project) => <article className={`project-card ${activeProjectId === project.id ? "active" : ""}`} key={project.id}>
          <div className="card-top"><div className="project-icon">▣</div><span className={`project-status ${project.available ? "available" : "missing"}`}>{project.available ? "Available" : "Folder missing"}</span></div>
          <div className="project-title-row"><h3>{project.name}</h3>{activeProjectId === project.id && <span className="active-label">ACTIVE</span>}</div>
          <div className="project-mode">{project.workspaceMode === "gaming" ? "Gaming workspace" : "General workspace"} <span>· {project.modeSource === "user" ? "manual" : "detected"}</span></div>
          <p className="path" title={project.path}>{project.path}</p>
          <div className="card-actions">
            <button className="primary small" onClick={() => void openProject(project)} disabled={busy || !project.available}>Open folder</button>
            {activeProjectId !== project.id && <button className="secondary small" onClick={() => setActiveProjectId(project.id)} disabled={busy}>Make active</button>}
            <button className="secondary small" onClick={() => void relinkProject(project)} disabled={busy}>Relink</button>
            <button className="icon-button" onClick={() => void unregisterProject(project)} disabled={busy} title="Unregister; files are kept">⋯</button>
          </div>
        </article>)}</div>
      }

      </> : activeView === "settings" ? <SettingsPage /> : <AboutPage />}

      <footer><span>Project Hub · Local-first</span><span>Workspace detection and per-project mode switching are implemented; other modules are added only when functional.</span></footer>
    </main>
  );
}

function SettingsPage() {
  return (
    <section className="settings-page">
      <div className="page-heading"><p className="eyebrow">PREFERENCES</p><h1>Settings</h1><p className="muted">Configure how Project Hub works on this computer.</p></div>
      <article className="settings-card">
        <div className="settings-card-heading"><div><h2>Hub updates</h2><p className="muted">Keep Project Hub itself up to date.</p></div><span className="status-pill pending">Release channel setup</span></div>
        <div className="settings-detail"><span>Update source</span><strong>Official GitHub Releases</strong></div>
        <div className="settings-detail"><span>Installed version</span><strong>0.1.0</strong></div>
        <p className="settings-note">The in-app updater is not enabled yet. Before it can install updates safely, the project needs a signed release channel, artifact verification, staged installation, and rollback support. No unsigned or unverified installer will be applied.</p>
        <p className="muted">Development source updates will remain a separate workflow from updating the installed application.</p>
      </article>
    </section>
  );
}

function AboutPage() {
  return (
    <section className="settings-page">
      <div className="page-heading"><p className="eyebrow">PROJECT INFORMATION</p><h1>About Project Hub</h1><p className="muted">One local-first hub for multiple project workspaces.</p></div>
      <article className="settings-card about-card">
        <div className="about-brand"><span className="brand-mark">PH</span><div><h2>Project Hub</h2><p className="muted">Universal Project Hub</p></div></div>
        <div className="settings-detail"><span>Version</span><strong>0.1.0</strong></div>
        <div className="settings-detail"><span>Platform</span><strong>Windows 10/11 x64</strong></div>
        <div className="settings-detail"><span>Architecture</span><strong>Tauri 2 · React · Rust</strong></div>
        <div className="settings-detail"><span>Source repository</span><a href="https://github.com/sosaramosalexis/OpenCode-Project-Intelligence" target="_blank" rel="noreferrer">Open on GitHub ↗</a></div>
        <p className="settings-note">Project registrations and workspace settings are stored locally. Your project folders remain in their original locations.</p>
      </article>
    </section>
  );
}

export default App;
