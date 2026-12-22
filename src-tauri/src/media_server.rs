use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::{Arc, RwLock};
use tokio::io::{AsyncReadExt, AsyncSeekExt, AsyncWriteExt};
use tokio::net::TcpListener;

/// Allowlisted local audio file server on 127.0.0.1:0 with CORS + HTTP 206 Range support
/// so Web Audio API can play & seek persisted user audio files across restarts without CORS tainting.
#[derive(Clone, Default)]
pub struct MediaRegistry {
    files: Arc<RwLock<HashMap<String, PathBuf>>>,
}

impl MediaRegistry {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn register(&self, path: &Path) -> String {
        let canonical = path.to_path_buf();
        let key = hash_path(&canonical);
        if let Ok(mut map) = self.files.write() {
            map.insert(key.clone(), canonical);
        }
        key
    }

    pub fn get(&self, key: &str) -> Option<PathBuf> {
        self.files.read().ok().and_then(|m| m.get(key).cloned())
    }
}

fn hash_path(p: &Path) -> String {
    let s = p.to_string_lossy();
    let mut h: u64 = 0xcbf29ce484222325;
    for b in s.as_bytes() {
        h ^= *b as u64;
        h = h.wrapping_mul(0x100000001b3);
    }
    format!("{h:016x}")
}

fn mime_for(path: &Path) -> &'static str {
    match path
        .extension()
        .and_then(|e| e.to_str())
        .map(|s| s.to_ascii_lowercase())
        .as_deref()
    {
        Some("mp3") => "audio/mpeg",
        Some("wav") => "audio/wav",
        Some("ogg") | Some("oga") | Some("opus") => "audio/ogg",
        Some("flac") => "audio/flac",
        Some("m4a") | Some("mp4") => "audio/mp4",
        Some("webm") => "audio/webm",
        Some("aac") => "audio/aac",
        _ => "application/octet-stream",
    }
}

pub async fn spawn_media_server(reg: MediaRegistry) -> Result<u16, String> {
    let listener = TcpListener::bind("127.0.0.1:0")
        .await
        .map_err(|e| format!("Falha ao abrir servidor de mídia local: {e}"))?;
    let port = listener
        .local_addr()
        .map_err(|e| format!("Erro obtendo porta de mídia: {e}"))?
        .port();

    tokio::spawn(async move {
        while let Ok((mut stream, _)) = listener.accept().await {
            let reg_c = reg.clone();
            tokio::spawn(async move {
                let mut req_buf = [0u8; 4096];
                let n = match stream.read(&mut req_buf).await {
                    Ok(n) if n > 0 => n,
                    _ => return,
                };
                let req = String::from_utf8_lossy(&req_buf[..n]);
                let mut lines = req.lines();
                let first = lines.next().unwrap_or("");
                let mut parts = first.split_whitespace();
                let method = parts.next().unwrap_or("");
                let target = parts.next().unwrap_or("");

                if method == "OPTIONS" {
                    let resp = "HTTP/1.1 204 No Content\r\nAccess-Control-Allow-Origin: *\r\nAccess-Control-Allow-Methods: GET, HEAD, OPTIONS\r\nAccess-Control-Allow-Headers: Range\r\nAccess-Control-Expose-Headers: Content-Range, Content-Length, Accept-Ranges\r\nConnection: close\r\n\r\n";
                    let _ = stream.write_all(resp.as_bytes()).await;
                    return;
                }
                if method != "GET" && method != "HEAD" {
                    let _ = stream.write_all(b"HTTP/1.1 405 Method Not Allowed\r\nConnection: close\r\n\r\n").await;
                    return;
                }

                let key = target.trim_start_matches('/').split('?').next().unwrap_or("");
                let Some(path) = reg_c.get(key) else {
                    let _ = stream.write_all(b"HTTP/1.1 404 Not Found\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n").await;
                    return;
                };

                let mut file = match tokio::fs::File::open(&path).await {
                    Ok(f) => f,
                    Err(_) => {
                        let _ = stream.write_all(b"HTTP/1.1 404 Not Found\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n").await;
                        return;
                    }
                };
                let total_len = match file.metadata().await {
                    Ok(m) => m.len(),
                    Err(_) => return,
                };
                let mime = mime_for(&path);

                let range_hdr = lines
                    .find(|l| l.to_ascii_lowercase().starts_with("range:"))
                    .and_then(|l| l.split_once(':'))
                    .map(|(_, v)| v.trim().to_string());

                let (start, end, is_partial) = if let Some(r) = range_hdr {
                    if let Some(spec) = r.strip_prefix("bytes=") {
                        let first_spec = spec.split(',').next().unwrap_or("").trim();
                        if let Some((a, b)) = first_spec.split_once('-') {
                            let a = a.trim();
                            let b = b.trim();
                            if total_len == 0 {
                                let resp = "HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */0\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n";
                                let _ = stream.write_all(resp.as_bytes()).await;
                                return;
                            }
                            if a.is_empty() {
                                // Suffix range: bytes=-N (last N bytes)
                                match b.parse::<u64>() {
                                    Ok(suffix) if suffix > 0 => {
                                        let s = total_len.saturating_sub(suffix);
                                        (s, total_len - 1, true)
                                    }
                                    _ => {
                                        let resp = format!("HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */{total_len}\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n");
                                        let _ = stream.write_all(resp.as_bytes()).await;
                                        return;
                                    }
                                }
                            } else if let Ok(s) = a.parse::<u64>() {
                                if s >= total_len {
                                    let resp = format!("HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */{total_len}\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n");
                                    let _ = stream.write_all(resp.as_bytes()).await;
                                    return;
                                }
                                let e = if b.is_empty() {
                                    total_len - 1
                                } else {
                                    match b.parse::<u64>() {
                                        Ok(v) => v.min(total_len - 1),
                                        Err(_) => total_len - 1,
                                    }
                                };
                                if s <= e {
                                    (s, e, true)
                                } else {
                                    let resp = format!("HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */{total_len}\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n");
                                    let _ = stream.write_all(resp.as_bytes()).await;
                                    return;
                                }
                            } else {
                                (0, total_len.saturating_sub(1), false)
                            }
                        } else {
                            (0, total_len.saturating_sub(1), false)
                        }
                    } else {
                        (0, total_len.saturating_sub(1), false)
                    }
                } else {
                    (0, total_len.saturating_sub(1), false)
                };

                let chunk_len = if total_len == 0 { 0 } else { end - start + 1 };
                let header = if is_partial {
                    format!(
                        "HTTP/1.1 206 Partial Content\r\nContent-Type: {mime}\r\nContent-Length: {chunk_len}\r\nContent-Range: bytes {start}-{end}/{total_len}\r\nAccept-Ranges: bytes\r\nAccess-Control-Allow-Origin: *\r\nAccess-Control-Expose-Headers: Content-Range, Content-Length, Accept-Ranges\r\nConnection: close\r\n\r\n"
                    )
                } else {
                    format!(
                        "HTTP/1.1 200 OK\r\nContent-Type: {mime}\r\nContent-Length: {chunk_len}\r\nAccept-Ranges: bytes\r\nAccess-Control-Allow-Origin: *\r\nAccess-Control-Expose-Headers: Content-Range, Content-Length, Accept-Ranges\r\nConnection: close\r\n\r\n"
                    )
                };

                if stream.write_all(header.as_bytes()).await.is_err() {
                    return;
                }
                if method == "HEAD" || chunk_len == 0 {
                    return;
                }
                if start > 0 && file.seek(std::io::SeekFrom::Start(start)).await.is_err() {
                    return;
                }
                let mut remaining = chunk_len;
                let mut buf = vec![0u8; 64 * 1024];
                while remaining > 0 {
                    let to_read = (remaining as usize).min(buf.len());
                    match file.read(&mut buf[..to_read]).await {
                        Ok(0) => break,
                        Ok(r) => {
                            if stream.write_all(&buf[..r]).await.is_err() {
                                break;
                            }
                            remaining -= r as u64;
                        }
                        Err(_) => break,
                    }
                }
            });
        }
    });

    Ok(port)
}
