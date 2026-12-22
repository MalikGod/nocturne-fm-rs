mod config;
mod discord;
mod media_server;
mod pcm_stream;

use discord::{DiscordBridge, DiscordStatus};
use media_server::{spawn_media_server, MediaRegistry};
use pcm_stream::{spawn_pcm_ws_server, PcmHub};
use serde::Serialize;
use serde_json::{json, Value};
use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, State, WebviewUrl, WebviewWindowBuilder, WindowEvent};
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};

struct AppState {
    pcm_hub: PcmHub,
    ws_port: u16,
    media_reg: MediaRegistry,
    media_port: u16,
    discord: Arc<DiscordBridge>,
    deck_snapshot: Mutex<Value>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct PickedAudio {
    name: String,
    path: String,
    url: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct HotkeyResult {
    registered: Vec<String>,
    failed: Vec<String>,
}

#[tauri::command]
fn get_pcm_ws_port(state: State<'_, AppState>) -> u16 {
    state.ws_port
}

#[tauri::command]
fn get_config() -> Value {
    config::load_config()
}

#[tauri::command]
fn save_config(patch: Value) -> Result<Value, String> {
    config::save_config(patch)
}

#[tauri::command]
async fn pick_audio_files(
    app: AppHandle,
    state: State<'_, AppState>,
    multi: bool,
) -> Result<Vec<PickedAudio>, String> {
    let (tx, rx) = tokio::sync::oneshot::channel::<Vec<PathBuf>>();
    let builder = app
        .dialog()
        .file()
        .set_title("Selecionar arquivo(s) de áudio")
        .add_filter(
            "Áudio",
            &["mp3", "wav", "ogg", "flac", "m4a", "webm", "aac", "opus"],
        );

    if multi {
        builder.pick_files(move |opt| {
            let paths = opt
                .unwrap_or_default()
                .into_iter()
                .filter_map(|fp| fp.into_path().ok())
                .collect();
            let _ = tx.send(paths);
        });
    } else {
        builder.pick_file(move |opt| {
            let paths = opt
                .and_then(|fp| fp.into_path().ok())
                .map(|p| vec![p])
                .unwrap_or_default();
            let _ = tx.send(paths);
        });
    }

    if state.media_port == 0 {
        return Err("Servidor local de mídia indisponível.".into());
    }
    let paths = rx.await.unwrap_or_default();
    let mut out = Vec::with_capacity(paths.len());
    for p in paths {
        let key = state.media_reg.register(&p);
        let name = p
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("audio")
            .to_string();
        let url = format!("http://127.0.0.1:{}/{}", state.media_port, key);
        out.push(PickedAudio {
            name,
            path: p.to_string_lossy().to_string(),
            url,
        });
    }
    Ok(out)
}

#[tauri::command]
async fn register_audio_paths(
    state: State<'_, AppState>,
    paths: Vec<String>,
) -> Result<HashMap<String, String>, String> {
    let mut resolved = HashMap::new();
    if state.media_port == 0 {
        return Ok(resolved);
    }
    for raw in paths {
        let pb = PathBuf::from(&raw);
        let exists = tokio::fs::metadata(&pb)
            .await
            .map(|m| m.is_file())
            .unwrap_or(false);
        if exists {
            let key = state.media_reg.register(&pb);
            resolved.insert(raw, format!("http://127.0.0.1:{}/{}", state.media_port, key));
        }
    }
    Ok(resolved)
}

#[tauri::command]
async fn discord_connect(state: State<'_, AppState>, token: String) -> Result<DiscordStatus, String> {
    state.discord.connect(token).await
}

#[tauri::command]
async fn discord_disconnect(state: State<'_, AppState>) -> Result<DiscordStatus, String> {
    state.discord.disconnect().await;
    Ok(state.discord.status().await)
}

#[tauri::command]
async fn discord_status(state: State<'_, AppState>) -> Result<DiscordStatus, String> {
    Ok(state.discord.status().await)
}

#[tauri::command]
async fn discord_join(
    state: State<'_, AppState>,
    guild_id: String,
    channel_id: String,
) -> Result<DiscordStatus, String> {
    state.discord.join_channel(guild_id, channel_id).await
}

#[tauri::command]
async fn discord_leave(state: State<'_, AppState>) -> Result<DiscordStatus, String> {
    state.discord.leave_channel().await
}

#[tauri::command]
async fn discord_play_url(
    state: State<'_, AppState>,
    url: String,
    fade_ms: Option<u64>,
) -> Result<String, String> {
    state.discord.play_yt_url(url, fade_ms).await
}

#[tauri::command]
async fn discord_stop_yt(state: State<'_, AppState>, fade_ms: Option<u64>) -> Result<(), String> {
    state.discord.stop_yt_smooth(fade_ms.unwrap_or(600)).await;
    Ok(())
}

#[tauri::command]
fn pcm_clear(state: State<'_, AppState>) {
    state.pcm_hub.clear();
}

/// Async command avoids Windows WebView2 main-thread deadlock when building a new window
#[tauri::command]
async fn toggle_deck(app: AppHandle) -> Result<bool, String> {
    if let Some(win) = app.get_webview_window("deck") {
        let _ = win.close();
        return Ok(false);
    }
    let win = WebviewWindowBuilder::new(&app, "deck", WebviewUrl::App("deck.html".into()))
        .title("Nocturne FM · Mini-Deck 4x4")
        .inner_size(378.0, 468.0)
        .resizable(true)
        .always_on_top(true)
        .decorations(false)
        .visible(true)
        .build()
        .map_err(|e| format!("Erro abrindo Mini-Deck: {e}"))?;
    let _ = win.set_focus();
    Ok(true)
}

#[tauri::command]
fn set_deck_pin(app: AppHandle, pinned: bool) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("deck") {
        win.set_always_on_top(pinned)
            .map_err(|e| format!("Erro fixando janela: {e}"))?;
    }
    Ok(())
}

#[tauri::command]
fn sync_deck_state(
    app: AppHandle,
    state: State<'_, AppState>,
    snapshot: Value,
) -> Result<(), String> {
    if let Ok(mut guard) = state.deck_snapshot.lock() {
        *guard = snapshot.clone();
    }
    let _ = app.emit("deck:state", snapshot);
    Ok(())
}

#[tauri::command]
fn get_deck_state(state: State<'_, AppState>) -> Value {
    state
        .deck_snapshot
        .lock()
        .map(|g| g.clone())
        .unwrap_or_else(|_| json!({}))
}

#[tauri::command]
fn deck_action(app: AppHandle, action: Value) -> Result<(), String> {
    app.emit("deck:action", action)
        .map_err(|e| format!("Erro enviando ação do deck: {e}"))
}

/// Async command avoids Windows WebView2 main-thread deadlock when detaching V5 tools
#[tauri::command]
async fn open_aux_tool(app: AppHandle, tool: String) -> Result<(), String> {
    let (file, title) = match tool.as_str() {
        "escudo" => ("tools/escudo-vivo-v5.html", "FER-06 · Escudo Vivo V5"),
        "gatilhos" => ("tools/banco-micro-gatilhos-v5.html", "FER-05 · Micro-Gatilhos V5"),
        "fabrica" => ("tools/fabrica-artefatos-v5.html", "FER-01 · Fábrica de Artefatos V5"),
        "mapa" => ("tools/mapa-relacoes-v5.html", "FER-02 · Mapa de Relações Sandbox V5"),
        _ => return Err("Ferramenta desconhecida.".into()),
    };
    let label = format!("tool-{tool}");
    if let Some(win) = app.get_webview_window(&label) {
        let _ = win.show();
        let _ = win.unminimize();
        let _ = win.set_focus();
        return Ok(());
    }
    let win = WebviewWindowBuilder::new(&app, &label, WebviewUrl::App(file.into()))
        .title(title)
        .inner_size(1160.0, 780.0)
        .resizable(true)
        .visible(true)
        .build()
        .map_err(|e| format!("Erro destacando {title}: {e}"))?;
    let _ = win.set_focus();
    Ok(())
}

fn normalize_accel(raw: &str) -> String {
    raw.split('+')
        .map(|part| {
            let p = part.trim();
            match p.to_ascii_lowercase().as_str() {
                "ctrl" | "control" | "cmdorctrl" | "commandorcontrol" => {
                    "CommandOrControl".to_string()
                }
                "alt" | "option" => "Alt".to_string(),
                "shift" => "Shift".to_string(),
                "super" | "meta" | "win" => "Super".to_string(),
                "space" => "Space".to_string(),
                other if other.len() == 1 => other.to_ascii_uppercase(),
                other
                    if other.starts_with('f')
                        && other.len() <= 3
                        && other[1..].chars().all(|c| c.is_ascii_digit()) =>
                {
                    other.to_ascii_uppercase()
                }
                _ => p.to_string(),
            }
        })
        .filter(|s| !s.is_empty())
        .collect::<Vec<_>>()
        .join("+")
}

#[tauri::command]
fn register_hotkeys(app: AppHandle, map: HashMap<String, String>) -> Result<HotkeyResult, String> {
    let gs = app.global_shortcut();
    let _ = gs.unregister_all();
    let mut registered = Vec::new();
    let mut failed = Vec::new();

    let mut ordered: Vec<(String, String)> = map.into_iter().collect();
    ordered.sort_by_key(|(k, _)| match k.as_str() {
        "duck" => (0u8, k.clone()),
        "panic" => (1u8, k.clone()),
        "deck" => (2u8, k.clone()),
        _ => (3u8, k.clone()),
    });

    for (action_id, accel) in ordered {
        let norm = normalize_accel(&accel);
        if norm.is_empty() {
            continue;
        }
        let act = action_id.clone();
        match gs.on_shortcut(norm.as_str(), move |handle, _shortcut, event| {
            if event.state() == ShortcutState::Pressed {
                let _ = handle.emit("hotkey:fired", act.clone());
            }
        }) {
            Ok(_) => registered.push(action_id),
            Err(_) => failed.push(format!("{action_id} ({accel})")),
        }
    }
    Ok(HotkeyResult { registered, failed })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let pcm_hub = PcmHub::new();
    let media_reg = MediaRegistry::new();
    let discord = Arc::new(DiscordBridge::new(pcm_hub.clone()));

    let rt = tokio::runtime::Runtime::new().expect("Tokio runtime");
    let ws_port = rt
        .block_on(spawn_pcm_ws_server(pcm_hub.clone()))
        .unwrap_or(0);
    let media_port = rt
        .block_on(spawn_media_server(media_reg.clone()))
        .unwrap_or(0);
    std::thread::spawn(move || {
        rt.block_on(std::future::pending::<()>());
    });

    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .manage(AppState {
            pcm_hub,
            ws_port,
            media_reg,
            media_port,
            discord,
            deck_snapshot: Mutex::new(json!({})),
        })
        .setup(|app| {
            let show_i = MenuItem::with_id(app, "show", "Abrir Nocturne - TTRPG Solutions", true, None::<&str>)?;
            let panic_i = MenuItem::with_id(app, "panic", "Parar Todo o Áudio", true, None::<&str>)?;
            let quit_i = MenuItem::with_id(app, "quit", "Sair do Nocturne", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_i, &panic_i, &quit_i])?;

            let mut tray = TrayIconBuilder::new()
                .menu(&menu)
                .tooltip("Nocturne - TTRPG Solutions")
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(w) = app.get_webview_window("main") {
                            let _ = w.show();
                            let _ = w.unminimize();
                            let _ = w.set_focus();
                        }
                    }
                    "panic" => {
                        let _ = app.emit("hotkey:fired", "panic");
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(w) = app.get_webview_window("main") {
                            let _ = w.show();
                            let _ = w.unminimize();
                            let _ = w.set_focus();
                        }
                    }
                });

            if let Some(icon) = app.default_window_icon().cloned() {
                tray = tray.icon(icon);
            }
            tray.build(app)?;
            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() == "main" {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window.hide();
                }
            } else if window.label() == "deck" {
                if matches!(event, WindowEvent::CloseRequested { .. } | WindowEvent::Destroyed) {
                    let _ = window.app_handle().emit("deck:closed", true);
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            get_pcm_ws_port,
            get_config,
            save_config,
            pick_audio_files,
            register_audio_paths,
            discord_connect,
            discord_disconnect,
            discord_status,
            discord_join,
            discord_leave,
            discord_play_url,
            discord_stop_yt,
            pcm_clear,
            toggle_deck,
            set_deck_pin,
            sync_deck_state,
            get_deck_state,
            deck_action,
            open_aux_tool,
            register_hotkeys
        ])
        .run(tauri::generate_context!())
        .expect("Erro ao iniciar Nocturne - TTRPG Solutions (Rust / Tauri v2)");
}
