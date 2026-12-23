use sha2::{Digest, Sha256};
use std::{env, fs, path::{Path, PathBuf}};

fn hash_file(path: &Path) -> Result<String, String> {
    use std::io::{BufReader, Read};
    let file = fs::File::open(path).map_err(|e| format!("{}: {e}", path.display()))?;
    let mut reader = BufReader::new(file);
    let mut hasher = Sha256::new();
    let mut buffer = [0u8; 1024 * 1024];
    loop {
        let n = reader.read(&mut buffer).map_err(|e| format!("{}: {e}", path.display()))?;
        if n == 0 { break; }
        hasher.update(&buffer[..n]);
    }
    Ok(hasher.finalize().iter().map(|b| format!("{b:02x}")).collect())
}
fn collect(path: &Path, root: &Path, out: &mut Vec<(String, String, u64)>) -> Result<(), String> {
    let entries = fs::read_dir(path).map_err(|e| format!("{}: {e}", path.display()))?;
    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let p = entry.path();
        let name = entry.file_name().to_string_lossy().to_string();
        if name.starts_with('.') { continue; }
        if p.is_dir() { collect(&p, root, out)?; }
        else if p.is_file() {
            let rel = p.strip_prefix(root).map_err(|e| e.to_string())?.to_string_lossy().replace('\\', "/");
            let len = fs::metadata(&p).map_err(|e| e.to_string())?.len();
            out.push((rel, hash_file(&p)?, len));
        }
    }
    Ok(())
}
fn main() {
    let mut args = env::args().skip(1);
    let folder = match args.next() { Some(v) => PathBuf::from(v), None => { eprintln!("usage: midas-hash <model-folder>"); std::process::exit(2); } };
    let root = match folder.canonicalize() { Ok(v) if v.is_dir() => v, _ => { eprintln!("folder does not exist or is not a directory"); std::process::exit(2); } };
    let mut files = Vec::new();
    if let Err(e) = collect(&root, &root, &mut files) { eprintln!("hash error: {e}"); std::process::exit(1); }
    files.sort_by(|a, b| a.0.cmp(&b.0));
    if files.is_empty() { eprintln!("no regular files found"); std::process::exit(2); }
    let mut total = 0u64; let mut tree = Sha256::new();
    for (rel, digest, size) in &files { total += size; tree.update(rel.as_bytes()); tree.update([0]); tree.update(digest.as_bytes()); tree.update([0]); }
    let root_hash = tree.finalize().iter().map(|b| format!("{b:02x}")).collect::<String>();
    println!("{{\"algorithm\":\"SHA-256\",\"files\":{},\"bytes\":{},\"manifest_root\":\"{}\",\"entries\":[", files.len(), total, root_hash);
    for (i,(rel,digest,size)) in files.iter().enumerate() {
        let comma = if i+1 == files.len() { "" } else { "," };
        let escaped = rel.replace('\\', "\\\\").replace('"', "\\\"");
        println!("  {{\"path\":\"{}\",\"bytes\":{},\"sha256\":\"{}\"}}{}", escaped, size, digest, comma);
    }
    println!("]}}\n");
}
