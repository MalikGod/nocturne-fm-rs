use futures_util::StreamExt;
use std::collections::VecDeque;
use std::io::{self, Read, Seek, SeekFrom};
use std::sync::{Arc, Condvar, Mutex};
use symphonia::core::io::MediaSource;
use tokio::net::TcpListener;
use tokio_tungstenite::accept_async;

/// Stereo 48 kHz f32 PCM ring buffer (~600ms capacity to absorb jitter without lag)
const MAX_PCM_BYTES: usize = 48_000 * 2 * 4 * 6 / 10;

#[derive(Clone)]
pub struct PcmHub {
    inner: Arc<(Mutex<PcmState>, Condvar)>,
}

struct PcmState {
    buf: VecDeque<u8>,
    active: bool,
}

impl PcmHub {
    pub fn new() -> Self {
        Self {
            inner: Arc::new((
                Mutex::new(PcmState {
                    buf: VecDeque::with_capacity(MAX_PCM_BYTES),
                    active: true,
                }),
                Condvar::new(),
            )),
        }
    }

    /// Push incoming s16le 48kHz stereo PCM bytes from Web Audio Worklet, converting to f32le for Songbird RawAdapter
    pub fn push_s16le(&self, bytes: &[u8]) {
        let (lock, cv) = &*self.inner;
        let mut st = lock.lock().unwrap();
        let samples = bytes.len() / 2;
        for i in 0..samples {
            let s16 = i16::from_le_bytes([bytes[i * 2], bytes[i * 2 + 1]]);
            let f = (s16 as f32) / 32768.0;
            for b in f.to_le_bytes() {
                st.buf.push_back(b);
            }
        }
        while st.buf.len() > MAX_PCM_BYTES {
            st.buf.pop_front();
        }
        cv.notify_all();
    }

    pub fn clear(&self) {
        let (lock, _) = &*self.inner;
        if let Ok(mut st) = lock.lock() {
            st.buf.clear();
        }
    }

    pub fn reader(&self) -> PcmReader {
        PcmReader {
            hub: self.clone(),
        }
    }
}

pub struct PcmReader {
    hub: PcmHub,
}

impl Read for PcmReader {
    fn read(&mut self, out: &mut [u8]) -> io::Result<usize> {
        let (lock, cv) = &*self.hub.inner;
        let mut st = lock.lock().unwrap();
        if st.buf.is_empty() && st.active {
            let (guard, _) = cv
                .wait_timeout(st, std::time::Duration::from_millis(20))
                .unwrap();
            st = guard;
        }
        if st.buf.is_empty() {
            // Emit clean silence frame (zeros) so Songbird never drops the voice stream
            let n = out.len().min(3840 * 2);
            out[..n].fill(0);
            return Ok(n);
        }
        let n = out.len().min(st.buf.len());
        for slot in out.iter_mut().take(n) {
            *slot = st.buf.pop_front().unwrap_or(0);
        }
        Ok(n)
    }
}

impl Seek for PcmReader {
    fn seek(&mut self, _pos: SeekFrom) -> io::Result<u64> {
        Err(io::Error::new(
            io::ErrorKind::Unsupported,
            "live PCM stream is not seekable",
        ))
    }
}

impl MediaSource for PcmReader {
    fn is_seekable(&self) -> bool {
        false
    }

    fn byte_len(&self) -> Option<u64> {
        None
    }
}

/// Start local binary WebSocket PCM ingress server on 127.0.0.1:0 (returns chosen port)
pub async fn spawn_pcm_ws_server(hub: PcmHub) -> Result<u16, String> {
    let listener = TcpListener::bind("127.0.0.1:0")
        .await
        .map_err(|e| format!("Falha ao abrir porta WS PCM: {e}"))?;
    let port = listener
        .local_addr()
        .map_err(|e| format!("Erro obtendo porta WS PCM: {e}"))?
        .port();

    tokio::spawn(async move {
        while let Ok((stream, _)) = listener.accept().await {
            let hub_clone = hub.clone();
            tokio::spawn(async move {
                if let Ok(mut ws) = accept_async(stream).await {
                    while let Some(Ok(msg)) = ws.next().await {
                        if msg.is_binary() {
                            hub_clone.push_s16le(&msg.into_data());
                        }
                    }
                }
            });
        }
    });

    Ok(port)
}
