import { useCallback, useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

type Project = {
  id: string;
  name: string;
  path: string;
  available: boolean;
};

type Notice = { kind: "success" | "error"; message: string };

function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setProjects(await invoke<Project[]>("list_projects"));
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
      setNotice({ kind: "success", message: `Added ${project.name}` });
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
      setNotice({ kind: "success", message: `Relinked ${updated.name}` });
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
      setProjects((current) => current.filter((item) => item.id !== project.id));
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
        <div className="brand"><span className="brand-mark">PH</span><div><strong>Project Hub</strong><small>Local project control center</small></div></div>
        <div className="top-actions"><span className="local-indicator"><i /> Local workspace</span><button className="primary" onClick={() => void addProject()} disabled={busy}>＋ Add project</button></div>
      </header>

      <section className="welcome">
        <div><p className="eyebrow">WORKSPACE</p><h1>Your projects, in one place.</h1><p className="muted">Register existing repositories and manage their local workspaces. Your files stay where they are.</p></div>
        <div className="count"><strong>{projects.length.toString().padStart(2, "0")}</strong><span>registered projects</span></div>
      </section>

      {notice && <div className={`notice ${notice.kind}`} role="status">{notice.message}<button onClick={() => setNotice(null)} aria-label="Dismiss">×</button></div>}

      <section className="section-heading"><div><h2>Project workspace</h2><p className="muted">Local folders registered with this Hub</p></div><button className="secondary" onClick={() => void refresh()} disabled={loading || busy}>↻ Refresh</button></section>

      {loading ? <div className="empty"><div className="spinner" /><p>Loading project registry…</p></div> :
        projects.length === 0 ? <div className="empty"><div className="empty-icon">⌂</div><h3>No projects registered</h3><p>Add an existing project folder to get started. Registration does not move or modify project files.</p><button className="primary" onClick={() => void addProject()} disabled={busy}>＋ Add your first project</button></div> :
        <div className="project-grid">{projects.map((project) => <article className="project-card" key={project.id}>
          <div className="card-top"><div className="project-icon">▣</div><span className={`project-status ${project.available ? "available" : "missing"}`}>{project.available ? "Available" : "Folder missing"}</span></div>
          <h3>{project.name}</h3><p className="path" title={project.path}>{project.path}</p>
          <div className="card-actions"><button className="primary small" onClick={() => void openProject(project)} disabled={busy || !project.available}>Open folder</button><button className="secondary small" onClick={() => void relinkProject(project)} disabled={busy}>Relink</button><button className="icon-button" onClick={() => void unregisterProject(project)} disabled={busy} title="Unregister; files are kept">⋯</button></div>
        </article>)}</div>
      }

      <footer><span>Project Hub 0.1.0 · Local-first</span><span>Git operations and task runner are introduced in upcoming checkpoints.</span></footer>
    </main>
  );
}

export default App;