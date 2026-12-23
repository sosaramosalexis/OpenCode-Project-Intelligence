use serde::Serialize;
use std::{path::{Path,PathBuf},process::{Command,Output}};

#[derive(Serialize)]
#[serde(rename_all="camelCase")]
pub struct Change { pub index_status:String, pub worktree_status:String, pub path:String }
#[derive(Serialize)]
#[serde(rename_all="camelCase")]
pub struct Status { pub repository_root:String, pub branch:Option<String>, pub upstream:Option<String>, pub ahead:u32, pub behind:u32, pub clean:bool, pub changes:Vec<Change>, pub raw_status:String }
#[derive(Serialize)]
#[serde(rename_all="camelCase")]
pub struct Commit { pub hash:String, pub short_hash:String, pub author:String, pub date:String, pub subject:String }

pub fn root(path:&Path)->Result<PathBuf,String>{
 let p=std::fs::canonicalize(path).map_err(|e|format!("Project folder unavailable: {e}"))?;
 let o=Command::new("git").arg("-C").arg(&p).args(["rev-parse","--show-toplevel"]).env("GIT_TERMINAL_PROMPT","0").output().map_err(|e|format!("Git unavailable; install Git and ensure it is on PATH: {e}"))?;
 if !o.status.success(){return Err("This folder is not inside a Git repository.".into())}
 std::fs::canonicalize(String::from_utf8_lossy(&o.stdout).trim()).map_err(|e|format!("Cannot resolve repository root: {e}"))
}
fn run(p:&Path,args:&[&str])->Result<Output,String>{
 let r=root(p)?; Command::new("git").arg("-C").arg(r).args(args).env("GIT_TERMINAL_PROMPT","0").output().map_err(|e|format!("Cannot start Git: {e}"))
}
fn checked(p:&Path,args:&[&str])->Result<String,String>{
 let o=run(p,args)?; if !o.status.success(){return Err(String::from_utf8_lossy(&o.stderr).trim().to_string())}
 Ok(String::from_utf8_lossy(&o.stdout).to_string())
}
fn safe_output(o:Output)->Result<String,String>{
 let s=format!("{}{}",String::from_utf8_lossy(&o.stdout),String::from_utf8_lossy(&o.stderr));
 let s=s.split_whitespace().map(|v|if let Some((scheme,rest))=v.split_once("://"){if let Some((_,host))=rest.rsplit_once('@'){format!("{scheme}://[credentials-redacted]@{host}")}else{v.into()}}else{v.into()}).collect::<Vec<String>>().join(" ");
 if o.status.success(){Ok(if s.is_empty(){"Operation completed.".into()}else{s})}else{Err(s)}
}
pub fn inspect(p:&Path)->Result<Status,String>{
 let r=root(p)?; let raw=checked(&r,&["status","--porcelain=v1","--branch","--untracked-files=all"])?;
 let(mut branch,mut upstream)=(None,None);let(mut ahead,mut behind)=(0,0);let mut changes=Vec::new();
 for l in raw.lines(){if let Some(h)=l.strip_prefix("## "){let(n,t)=h.split_once("...").unwrap_or((h,""));branch=Some(if let Some(rest)=n.strip_prefix("No commits yet on "){rest.into()}else{n.split(' ').next().unwrap_or(n).into()});if !t.is_empty(){let u=t.split_whitespace().next().unwrap_or(t);if !u.starts_with('['){upstream=Some(u.into())}if let Some(i)=t.find('['){if let Some(j)=t[i..].find(']'){for x in t[i+1..i+j].split(", "){if let Some(v)=x.strip_prefix("ahead "){ahead=v.parse().unwrap_or(0)}if let Some(v)=x.strip_prefix("behind "){behind=v.parse().unwrap_or(0)}}}}}}else if l.len()>=3{let b=l.as_bytes();changes.push(Change{index_status:String::from_utf8_lossy(&b[..1]).into(),worktree_status:String::from_utf8_lossy(&b[1..2]).into(),path:l[3..].split(" -> ").last().unwrap_or(&l[3..]).into()})}}
 Ok(Status{repository_root:r.to_string_lossy().into(),branch,upstream,ahead,behind,clean:changes.is_empty(),changes,raw_status:raw})
}
pub fn diff(p:&Path,staged:bool)->Result<String,String>{if staged{checked(p,&["diff","--cached","--no-ext-diff","--no-color"])}else{checked(p,&["diff","--no-ext-diff","--no-color"])}}
pub fn history(p:&Path)->Result<Vec<Commit>,String>{if !run(p,&["rev-parse","--verify","HEAD"])?.status.success(){return Ok(Vec::new())}Ok(checked(p,&["log","-n","40","--date=iso-strict","--pretty=format:%H%x09%h%x09%an%x09%ad%x09%s"])?.lines().filter_map(|l|{let mut f=l.splitn(5,'\t');Some(Commit{hash:f.next()?.into(),short_hash:f.next()?.into(),author:f.next()?.into(),date:f.next()?.into(),subject:f.next()?.into()})}).collect())}
pub fn fetch(p:&Path)->Result<String,String>{safe_output(run(p,&["fetch"])?)}
pub fn pull(p:&Path)->Result<String,String>{let s=inspect(p)?;if !s.clean{return Err("Pull blocked: commit or resolve local changes first. No working files were changed.".into())}if s.upstream.is_none(){return Err("Pull blocked: this branch has no upstream.".into())}safe_output(run(p,&["pull","--ff-only"])?)}
pub fn push(p:&Path)->Result<String,String>{if inspect(p)?.upstream.is_none(){return Err("Push blocked: this branch has no upstream.".into())}safe_output(run(p,&["push"])?)}
fn valid_branch(p:&Path,n:&str)->Result<(),String>{if n.trim().is_empty()||n.starts_with('-'){return Err("Invalid branch name.".into())}if !run(p,&["check-ref-format","--branch",n])?.status.success(){return Err("Git rejected this branch name.".into())}Ok(())}
pub fn branches(p:&Path)->Result<Vec<String>,String>{Ok(checked(p,&["branch","--format=%(refname:short)"])?.lines().map(str::trim).filter(|s|!s.is_empty()).map(str::to_string).collect())}
pub fn create_branch(p:&Path,n:&str)->Result<String,String>{valid_branch(p,n)?;if !inspect(p)?.clean{return Err("Cannot create a branch while local changes are present.".into())}checked(p,&["switch","-c",n])?;Ok(format!("Created and switched to {n}."))}
pub fn switch_branch(p:&Path,n:&str)->Result<String,String>{valid_branch(p,n)?;if !inspect(p)?.clean{return Err("Cannot switch branches while local changes are present.".into())}checked(p,&["switch","--",n])?;Ok(format!("Switched to {n}."))}
pub fn stage(p:&Path)->Result<String,String>{checked(p,&["add","--all"])?;Ok("Changes staged. Review the staged diff before committing.".into())}
pub fn unstage(p:&Path)->Result<String,String>{if run(p,&["rev-parse","--verify","HEAD"])?.status.success(){checked(p,&["reset","--mixed","HEAD","--","."])?;}else{checked(p,&["rm","--cached","-r","--ignore-unmatch","--","."])?;}Ok("Changes unstaged; working files were preserved.".into())}
pub fn commit(p:&Path,m:&str)->Result<String,String>{if m.trim().is_empty(){return Err("Commit message cannot be empty.".into())}if diff(p,true)?.trim().is_empty(){return Err("Nothing is staged. Stage and review changes first.".into())}checked(p,&["commit","-m",m])?;Ok("Commit created.".into())}
pub fn clone_repo(url:&str,dest:&str)->Result<String,String>{if url.trim().is_empty(){return Err("Repository URL is required.".into())}if url.contains("://")&&url.split("://").nth(1).unwrap_or("").contains('@'){return Err("Do not embed credentials in URLs; use Git Credential Manager or SSH agent.".into())}let p=Path::new(dest);if p.components().any(|part|matches!(part,std::path::Component::ParentDir)){return Err("Clone destination cannot contain parent-directory traversal.".into())}if p.file_name().is_none(){return Err("Choose a valid clone destination folder.".into())}if let Some(parent)=p.parent(){if !parent.is_dir(){return Err("Clone destination parent folder does not exist.".into())}}if p.exists()&&std::fs::read_dir(p).map_err(|e|e.to_string())?.next().is_some(){return Err("Clone destination must be absent or empty.".into())}let o=Command::new("git").args(["clone","--",url,dest]).env("GIT_TERMINAL_PROMPT","0").output().map_err(|e|e.to_string())?;safe_output(o)}
#[cfg(test)]mod tests{use super::*;use std::{fs,process::Command};use tempfile::tempdir;fn init(p:&Path){let o=Command::new("git").arg("-C").arg(p).args(["init","-b","main"]).output().unwrap();assert!(o.status.success())}
#[test]fn reports_untracked_file(){let d=tempdir().unwrap();init(d.path());fs::write(d.path().join("a.txt"),"x").unwrap();let s=inspect(d.path()).unwrap();assert!(!s.clean);assert_eq!(s.changes[0].path,"a.txt")}
#[test]fn blocks_pull_on_dirty_tree_without_data_loss(){let d=tempdir().unwrap();init(d.path());fs::write(d.path().join("keep"),"data").unwrap();assert!(pull(d.path()).unwrap_err().contains("Pull blocked"));assert_eq!(fs::read_to_string(d.path().join("keep")).unwrap(),"data")}
#[test]fn refuses_option_like_branch(){let d=tempdir().unwrap();init(d.path());assert!(valid_branch(d.path(),"--delete").is_err())}

#[test]fn unstage_works_before_first_commit(){let d=tempdir().unwrap();init(d.path());fs::write(d.path().join("new.txt"),"keep").unwrap();let o=Command::new("git").arg("-C").arg(d.path()).args(["add","new.txt"]).output().unwrap();assert!(o.status.success());unstage(d.path()).unwrap();assert_eq!(fs::read_to_string(d.path().join("new.txt")).unwrap(),"keep");assert!(!inspect(d.path()).unwrap().clean)}
#[test]fn history_is_empty_before_first_commit(){let d=tempdir().unwrap();init(d.path());assert!(history(d.path()).unwrap().is_empty())}
#[test]fn local_bare_remote_fetch_pull_and_push_work(){let base=tempdir().unwrap();let remote=base.path().join("remote.git");let a=base.path().join("a");let b=base.path().join("b");let o=Command::new("git").args(["init","--bare","--initial-branch=main"]).arg(&remote).output().unwrap();assert!(o.status.success());let o=Command::new("git").args(["clone"]).arg(&remote).arg(&a).output().unwrap();assert!(o.status.success());let cfg=|p:&Path,args:&[&str]|{let o=Command::new("git").arg("-C").arg(p).args(args).output().unwrap();assert!(o.status.success(),"{}",String::from_utf8_lossy(&o.stderr))};cfg(&a,&["config","user.name","Hub Test"]);cfg(&a,&["config","user.email","hub@test.invalid"]);fs::write(a.join("shared.txt"),"one").unwrap();cfg(&a,&["add","shared.txt"]);cfg(&a,&["commit","-m","initial"]);cfg(&a,&["push","-u","origin","main"]);let o=Command::new("git").args(["clone"]).arg(&remote).arg(&b).output().unwrap();assert!(o.status.success());cfg(&b,&["config","user.name","Hub Test"]);cfg(&b,&["config","user.email","hub@test.invalid"]);fs::write(b.join("shared.txt"),"two").unwrap();cfg(&b,&["commit","-am","remote update"]);cfg(&b,&["push"]);assert!(fetch(&a).is_ok());assert!(pull(&a).is_ok());assert_eq!(fs::read_to_string(a.join("shared.txt")).unwrap(),"two");fs::write(a.join("shared.txt"),"three").unwrap();cfg(&a,&["commit","-am","local update"]);assert!(push(&a).is_ok())}
#[test]fn ff_only_conflict_preserves_local_commit_and_file(){let base=tempdir().unwrap();let remote=base.path().join("remote.git");let a=base.path().join("a");let b=base.path().join("b");let o=Command::new("git").args(["init","--bare","--initial-branch=main"]).arg(&remote).output().unwrap();assert!(o.status.success());let o=Command::new("git").args(["clone"]).arg(&remote).arg(&a).output().unwrap();assert!(o.status.success());let cfg=|p:&Path,args:&[&str]|{let o=Command::new("git").arg("-C").arg(p).args(args).output().unwrap();assert!(o.status.success(),"{}",String::from_utf8_lossy(&o.stderr))};cfg(&a,&["config","user.name","Hub Test"]);cfg(&a,&["config","user.email","hub@test.invalid"]);fs::write(a.join("shared.txt"),"base").unwrap();cfg(&a,&["add","shared.txt"]);cfg(&a,&["commit","-m","initial"]);cfg(&a,&["push","-u","origin","main"]);let o=Command::new("git").args(["clone"]).arg(&remote).arg(&b).output().unwrap();assert!(o.status.success());cfg(&b,&["config","user.name","Hub Test"]);cfg(&b,&["config","user.email","hub@test.invalid"]);fs::write(a.join("shared.txt"),"remote").unwrap();cfg(&a,&["commit","-am","remote change"]);cfg(&a,&["push"]);fs::write(b.join("shared.txt"),"local").unwrap();cfg(&b,&["commit","-am","local change"]);let err=pull(&b).unwrap_err();assert!(err.contains("Not possible to fast-forward")||err.contains("fast-forward"));assert_eq!(fs::read_to_string(b.join("shared.txt")).unwrap(),"local");assert!(checked(&b,&["rev-parse","--verify","HEAD"]).is_ok())}
#[test]fn unstage_keeps_working_file(){let d=tempdir().unwrap();init(d.path());let cfg=|args:&[&str]|{let o=Command::new("git").arg("-C").arg(d.path()).args(args).output().unwrap();assert!(o.status.success())};fs::write(d.path().join("a"),"one").unwrap();cfg(&["add","a"]);cfg(&["-c","user.name=Test","-c","user.email=test@invalid","commit","-m","init"]);fs::write(d.path().join("a"),"two").unwrap();cfg(&["add","a"]);unstage(d.path()).unwrap();assert_eq!(fs::read_to_string(d.path().join("a")).unwrap(),"two")}
}