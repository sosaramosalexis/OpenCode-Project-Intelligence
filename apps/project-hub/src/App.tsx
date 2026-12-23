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

function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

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
        <div className="top-actions">
          <span className="local-indicator"><i /> Local workspace</span>
          <button className="primary" onClick={() => void addProject()} disabled={busy}>＋ Add project</button>
        </div>
      </header>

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

      <footer><span>Project Hub 0.2.0 · Local-first</span><span>Workspace detection and per-project mode switching are implemented; other modules are added only when functional.</span></footer>
    </main>
  );
}

export default App;
