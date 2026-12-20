use serde_json::{json, Value};
use std::fs;
use std::path::PathBuf;

pub fn config_path() -> PathBuf {
    let base = dirs::config_dir().unwrap_or_else(|| PathBuf::from("."));
    base.join("nocturne-fm").join("nocturne-config.json")
}

pub fn load_config() -> Value {
    let path = config_path();
    match fs::read_to_string(&path) {
        Ok(raw) => serde_json::from_str(&raw).unwrap_or_else(|_| json!({})),
        Err(_) => json!({}),
    }
}

pub fn save_config(patch: Value) -> Result<Value, String> {
    let mut current = load_config();
    if let (Some(dst), Some(src)) = (current.as_object_mut(), patch.as_object()) {
        for (k, v) in src {
            dst.insert(k.clone(), v.clone());
        }
    } else {
        current = patch;
    }

    let path = config_path();
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Erro criando pasta config: {e}"))?;
    }
    let serialized =
        serde_json::to_string_pretty(&current).map_err(|e| format!("Erro serializando config: {e}"))?;
    fs::write(&path, serialized).map_err(|e| format!("Erro salvando config: {e}"))?;
    Ok(current)
}
