use serde::{Deserialize, Serialize};
use std::{
    fs,
    io::Write,
    path::{Path, PathBuf},
    process::Command,
};
use tauri::{AppHandle, Manager};
use tempfile::NamedTempFile;
use uuid::Uuid;

mod git;

const REGISTRY_SCHEMA_VERSION: u32 = 2;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
enum WorkspaceMode {
    General,
    Gaming,
}

impl Default for WorkspaceMode {
    fn default() -> Self {
        Self::General
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Project {
    id: String,
    name: String,
    path: String,
    #[serde(default)]
    mode_override: Option<WorkspaceMode>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct ProjectView {
    id: String,
    name: String,
    path: String,
    available: bool,
    workspace_mode: WorkspaceMode,
    mode_override: Option<WorkspaceMode>,
    mode_source: &'static str,
}

impl From<&Project> for ProjectView {
    fn from(project: &Project) -> Self {
        let available = Path::new(&project.path).is_dir();
        let detected = detect_workspace_mode(Path::new(&project.path));
        let workspace_mode = project.mode_override.unwrap_or(detected);
        Self {
            id: project.id.clone(),
            name: project.name.clone(),
            path: project.path.clone(),
            available,
            workspace_mode,
            mode_override: project.mode_override,
            mode_source: if project.mode_override.is_some() { "user" } else { "detected" },
        }
    }
}

#[derive(Debug, Default, Serialize, Deserialize)]
struct Registry {
    schema_version: u32,
    projects: Vec<Project>,
}

fn detect_workspace_mode(path: &Path) -> WorkspaceMode {
    if path.join("project.godot").is_file() {
        WorkspaceMode::Gaming
    } else {
        WorkspaceMode::General
    }
}

fn registry_path(app: &AppHandle) -> Result<PathBuf, String> {
    let directory = app.path().app_data_dir().map_err(|e| format!("Cannot resolve application data directory: {e}"))?;
    fs::create_dir_all(&directory).map_err(|e| format!("Cannot create application data directory: {e}"))?;
    Ok(directory.join("projects.json"))
}

fn load_registry(app: &AppHandle) -> Result<Registry, String> {
    let path = registry_path(app)?;
    if !path.exists() {
        return Ok(Registry { schema_version: REGISTRY_SCHEMA_VERSION, projects: Vec::new() });
    }
    let bytes = fs::read(&path).map_err(|e| format!("Cannot read project registry: {e}"))?;
    let mut registry: Registry = serde_json::from_slice(&bytes)
        .map_err(|e| format!("Project registry is invalid JSON: {e}. The original file was left untouched."))?;
    match registry.schema_version {
        1 => {
            // Version 1 projects gain an optional mode override. Keep it unset so
            // project type is detected without changing any project files.
            registry.schema_version = REGISTRY_SCHEMA_VERSION;
            save_registry(app, &registry)?;
        }
        REGISTRY_SCHEMA_VERSION => {}
        version => return Err(format!("Unsupported project registry schema version: {version}")),
    }
    registry.projects.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    Ok(registry)
}

fn save_registry(app: &AppHandle, registry: &Registry) -> Result<(), String> {
    let path = registry_path(app)?;
    let parent = path.parent().ok_or("Invalid registry path")?;
    let bytes = serde_json::to_vec_pretty(registry).map_err(|e| format!("Cannot serialize project registry: {e}"))?;
    let mut temporary = NamedTempFile::new_in(parent).map_err(|e| format!("Cannot create temporary registry file: {e}"))?;
    temporary.write_all(&bytes).map_err(|e| format!("Cannot write temporary registry file: {e}"))?;
    temporary.as_file().sync_all().map_err(|e| format!("Cannot flush temporary registry file: {e}"))?;
    temporary.persist(&path).map_err(|e| format!("Cannot replace project registry: {}", e.error))?;
    Ok(())
}

fn canonical_directory(value: &str) -> Result<PathBuf, String> {
    let path = Path::new(value);
    let canonical = fs::canonicalize(path).map_err(|e| format!("Cannot access selected folder: {e}"))?;
    if !canonical.is_dir() {
        return Err("The selected path is not a directory.".into());
    }
    Ok(canonical)
}

fn project_name(path: &Path) -> String {
    path.file_name().and_then(|name| name.to_str()).filter(|name| !name.is_empty()).unwrap_or("Untitled project").to_string()
}


#[tauri::command] fn git_inspect(path:String)->Result<git::Status,String>{git::inspect(Path::new(&path))}
#[tauri::command] fn git_diff(path:String,staged:bool)->Result<String,String>{git::diff(Path::new(&path),staged)}
#[tauri::command] fn git_history(path:String)->Result<Vec<git::Commit>,String>{git::history(Path::new(&path))}
#[tauri::command] fn git_fetch(path:String)->Result<String,String>{git::fetch(Path::new(&path))}
#[tauri::command] fn git_pull(path:String)->Result<String,String>{git::pull(Path::new(&path))}
#[tauri::command] fn git_push(path:String)->Result<String,String>{git::push(Path::new(&path))}
#[tauri::command] fn git_branches(path:String)->Result<Vec<String>,String>{git::branches(Path::new(&path))}
#[tauri::command] fn git_create_branch(path:String,name:String)->Result<String,String>{git::create_branch(Path::new(&path),&name)}
#[tauri::command] fn git_switch_branch(path:String,name:String)->Result<String,String>{git::switch_branch(Path::new(&path),&name)}
#[tauri::command] fn git_stage(path:String)->Result<String,String>{git::stage(Path::new(&path))}
#[tauri::command] fn git_unstage(path:String)->Result<String,String>{git::unstage(Path::new(&path))}
#[tauri::command] fn git_commit(path:String,message:String)->Result<String,String>{git::commit(Path::new(&path),&message)}
#[tauri::command] fn git_clone(url:String,destination:String)->Result<String,String>{git::clone_repo(&url,&destination)}

#[tauri::command]
fn list_projects(app: AppHandle) -> Result<Vec<ProjectView>, String> {
    let registry = load_registry(&app)?;
    Ok(registry.projects.iter().map(ProjectView::from).collect())
}

#[tauri::command]
fn add_project(app: AppHandle, path: String) -> Result<ProjectView, String> {
    let canonical = canonical_directory(&path)?;
    let normalized = canonical.to_string_lossy().to_string();
    let mut registry = load_registry(&app)?;
    if registry.projects.iter().any(|project| project.path == normalized) {
        return Err("This folder is already registered.".into());
    }
    let project = Project {
        id: Uuid::new_v4().to_string(),
        name: project_name(&canonical),
        path: normalized,
        mode_override: None,
    };
    registry.projects.push(project.clone());
    registry.projects.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    save_registry(&app, &registry)?;
    Ok(ProjectView::from(&project))
}

#[tauri::command]
fn set_project_mode(app: AppHandle, id: String, mode: Option<WorkspaceMode>) -> Result<ProjectView, String> {
    let mut registry = load_registry(&app)?;
    let project = registry.projects.iter_mut().find(|project| project.id == id)
        .ok_or("Project registration was not found.")?;
    project.mode_override = mode;
    let updated = project.clone();
    save_registry(&app, &registry)?;
    Ok(ProjectView::from(&updated))
}

#[tauri::command]
fn unregister_project(app: AppHandle, id: String) -> Result<(), String> {
    let mut registry = load_registry(&app)?;
    let original_len = registry.projects.len();
    registry.projects.retain(|project| project.id != id);
    if registry.projects.len() == original_len {
        return Err("Project registration was not found.".into());
    }
    save_registry(&app, &registry)
}

#[tauri::command]
fn relink_project(app: AppHandle, id: String, path: String) -> Result<ProjectView, String> {
    let canonical = canonical_directory(&path)?;
    let normalized = canonical.to_string_lossy().to_string();
    let mut registry = load_registry(&app)?;
    if registry.projects.iter().any(|project| project.id != id && project.path == normalized) {
        return Err("Another project is already registered at this folder.".into());
    }
    let project = registry.projects.iter_mut().find(|project| project.id == id)
        .ok_or("Project registration was not found.")?;
    project.path = normalized;
    project.name = project_name(&canonical);
    let updated = project.clone();
    save_registry(&app, &registry)?;
    Ok(ProjectView::from(&updated))
}

#[tauri::command]
fn open_project(path: String) -> Result<(), String> {
    let canonical = canonical_directory(&path)?;
    #[cfg(target_os = "windows")]
    let mut command = {
        let mut cmd = Command::new("explorer.exe");
        cmd.arg(&canonical);
        cmd
    };
    #[cfg(target_os = "linux")]
    let mut command = {
        let mut cmd = Command::new("xdg-open");
        cmd.arg(&canonical);
        cmd
    };
    #[cfg(target_os = "macos")]
    let mut command = {
        let mut cmd = Command::new("open");
        cmd.arg(&canonical);
        cmd
    };
    command.spawn().map_err(|e| format!("Could not open the project folder: {e}"))?;
    Ok(())
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            list_projects,
            add_project,
            set_project_mode,
            unregister_project,
            relink_project,
            open_project, git_inspect, git_diff, git_history, git_fetch, git_pull, git_push, git_branches, git_create_branch, git_switch_branch, git_stage, git_unstage, git_commit, git_clone
        ])
        .run(tauri::generate_context!())
        .expect("error while running Project Hub");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn project_name_uses_directory_name() {
        let path = Path::new("/workspace/ExampleGame");
        assert_eq!(project_name(path), "ExampleGame");
    }

    #[test]
    fn project_name_has_fallback_for_root() {
        let path = Path::new("/");
        assert_eq!(project_name(path), "Untitled project");
    }

    #[test]
    fn godot_project_is_detected_as_gaming() {
        let directory = tempfile::tempdir().expect("temporary directory");
        fs::write(directory.path().join("project.godot"), "config_version=5").expect("write marker");
        assert_eq!(detect_workspace_mode(directory.path()), WorkspaceMode::Gaming);
    }

    #[test]
    fn ordinary_project_defaults_to_general() {
        let directory = tempfile::tempdir().expect("temporary directory");
        assert_eq!(detect_workspace_mode(directory.path()), WorkspaceMode::General);
    }

    #[test]
    fn old_registry_projects_load_without_mode_override() {
        let encoded = br#"{ "schema_version": 1, "projects": [{ "id": "old", "name": "Old", "path": "/tmp/old" }] }"#;
        let decoded: Registry = serde_json::from_slice(encoded).expect("deserialize old registry");
        assert_eq!(decoded.schema_version, 1);
        assert_eq!(decoded.projects[0].mode_override, None);
    }

    #[test]
    fn registry_round_trips_mode_override() {
        let registry = Registry {
            schema_version: REGISTRY_SCHEMA_VERSION,
            projects: vec![Project {
                id: "test-id".into(),
                name: "Demo".into(),
                path: "/workspace/demo".into(),
                mode_override: Some(WorkspaceMode::Gaming),
            }],
        };
        let encoded = serde_json::to_vec(&registry).expect("serialize registry");
        let decoded: Registry = serde_json::from_slice(&encoded).expect("deserialize registry");
        assert_eq!(decoded.schema_version, REGISTRY_SCHEMA_VERSION);
        assert_eq!(decoded.projects.len(), 1);
        assert_eq!(decoded.projects[0].mode_override, Some(WorkspaceMode::Gaming));
    }

    #[test]
    fn registry_rejects_unknown_schema_version() {
        let encoded = br#"{ "schema_version": 99, "projects": [] }"#;
        let decoded: Registry = serde_json::from_slice(encoded).expect("deserialize registry");
        assert_ne!(decoded.schema_version, REGISTRY_SCHEMA_VERSION);
    }
}
