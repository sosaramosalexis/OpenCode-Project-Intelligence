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

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Project {
    id: String,
    name: String,
    path: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct ProjectView {
    id: String,
    name: String,
    path: String,
    available: bool,
}

impl From<&Project> for ProjectView {
    fn from(project: &Project) -> Self {
        Self {
            id: project.id.clone(),
            name: project.name.clone(),
            path: project.path.clone(),
            available: Path::new(&project.path).is_dir(),
        }
    }
}

#[derive(Debug, Default, Serialize, Deserialize)]
struct Registry {
    schema_version: u32,
    projects: Vec<Project>,
}

fn registry_path(app: &AppHandle) -> Result<PathBuf, String> {
    let directory = app.path().app_data_dir().map_err(|e| format!("Cannot resolve application data directory: {e}"))?;
    fs::create_dir_all(&directory).map_err(|e| format!("Cannot create application data directory: {e}"))?;
    Ok(directory.join("projects.json"))
}

fn load_registry(app: &AppHandle) -> Result<Registry, String> {
    let path = registry_path(app)?;
    if !path.exists() {
        return Ok(Registry { schema_version: 1, projects: Vec::new() });
    }
    let bytes = fs::read(&path).map_err(|e| format!("Cannot read project registry: {e}"))?;
    let mut registry: Registry = serde_json::from_slice(&bytes)
        .map_err(|e| format!("Project registry is invalid JSON: {e}. The original file was left untouched."))?;
    if registry.schema_version != 1 {
        return Err(format!("Unsupported project registry schema version: {}", registry.schema_version));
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
    };
    registry.projects.push(project.clone());
    registry.projects.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    save_registry(&app, &registry)?;
    Ok(ProjectView::from(&project))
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
            unregister_project,
            relink_project,
            open_project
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
    fn registry_round_trips_json() {
        let registry = Registry {
            schema_version: 1,
            projects: vec![Project {
                id: "test-id".into(),
                name: "Demo".into(),
                path: "/workspace/demo".into(),
            }],
        };
        let encoded = serde_json::to_vec(&registry).expect("serialize registry");
        let decoded: Registry = serde_json::from_slice(&encoded).expect("deserialize registry");
        assert_eq!(decoded.schema_version, 1);
        assert_eq!(decoded.projects.len(), 1);
        assert_eq!(decoded.projects[0].id, "test-id");
        assert_eq!(decoded.projects[0].name, "Demo");
    }

    #[test]
    fn registry_rejects_unknown_schema_version() {
        let encoded = br#"{ "schema_version": 99, "projects": [] }"#;
        let decoded: Registry = serde_json::from_slice(encoded).expect("deserialize registry");
        assert_ne!(decoded.schema_version, 1);
    }
}
