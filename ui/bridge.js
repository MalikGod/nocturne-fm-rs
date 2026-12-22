(() => {
  'use strict';

  const hasTauri = Boolean(window.__TAURI__ && window.__TAURI__.core);
  const invoke = hasTauri ? window.__TAURI__.core.invoke : null;
  const listen = hasTauri && window.__TAURI__.event ? window.__TAURI__.event.listen : null;
  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('nocturne-fm-rs-v22') : null;

  let pcmWs = null;
  let pcmPort = 0;

  async function ensurePcmSocket() {
    if (!hasTauri) return null;
    if (pcmWs && pcmWs.readyState === WebSocket.OPEN) return pcmWs;
    if (!pcmPort) {
      try { pcmPort = await invoke('get_pcm_ws_port'); } catch { return null; }
    }
    if (!pcmPort) return null;
    return new Promise((resolve) => {
      try {
        const ws = new WebSocket(`ws://127.0.0.1:${pcmPort}`);
        ws.binaryType = 'arraybuffer';
        ws.onopen = () => { pcmWs = ws; resolve(ws); };
        ws.onerror = () => resolve(null);
        ws.onclose = () => { if (pcmWs === ws) pcmWs = null; };
      } catch {
        resolve(null);
      }
    });
  }

  window.NocturneBridge = {
    isDesktop: hasTauri,
    runtimeLabel: hasTauri ? 'Rust · Tauri v2' : 'Web Preview',

    async getConfig() {
      if (hasTauri) {
        try { return await invoke('get_config'); } catch { return {}; }
      }
      try { return JSON.parse(localStorage.getItem('nocturne_rs_v22_cfg') || '{}'); } catch { return {}; }
    },

    async saveConfig(patch) {
      if (hasTauri) {
        try { return await invoke('save_config', { patch }); } catch { return patch; }
      }
      const cur = await this.getConfig();
      const merged = Object.assign({}, cur, patch);
      try { localStorage.setItem('nocturne_rs_v22_cfg', JSON.stringify(merged)); } catch {}
      return merged;
    },

    async pickAudioFiles(multi = false) {
      if (hasTauri) {
        try { return await invoke('pick_audio_files', { multi }); } catch { return []; }
      }
      return new Promise((resolve) => {
        const inp = document.getElementById('hiddenAudioPicker');
        if (!inp) return resolve([]);
        let settled = false;
        const finish = (list) => {
          if (settled) return;
          settled = true;
          inp.removeEventListener('cancel', onCancel);
          resolve(list);
        };
        const onCancel = () => finish([]);
        inp.value = '';
        inp.multiple = multi;
        inp.onchange = () => {
          const list = Array.from(inp.files || []).map(f => ({
            name: f.name,
            path: '',
            url: URL.createObjectURL(f)
          }));
          finish(list);
        };
        inp.addEventListener('cancel', onCancel, { once: true });
        inp.click();
      });
    },

    async registerAudioPaths(paths) {
      if (!hasTauri || !paths || !paths.length) return {};
      try { return await invoke('register_audio_paths', { paths }); } catch { return {}; }
    },

    async sendPcmChunk(int16Buffer) {
      if (!hasTauri) return;
      const ws = await ensurePcmSocket();
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(int16Buffer);
      }
    },

    async clearPcm() {
      if (hasTauri) {
        try { await invoke('pcm_clear'); } catch {}
      }
    },

    discord: {
      async status() {
        if (!hasTauri) return { connected: false, botTag: '', guilds: [], daveE2ee: true };
        return invoke('discord_status');
      },
      async connect(token) {
        if (!hasTauri) throw new Error('Conexão Discord disponível no app desktop Rust (Tauri v2).');
        return invoke('discord_connect', { token });
      },
      async disconnect() {
        if (!hasTauri) return { connected: false, botTag: '', guilds: [], daveE2ee: true };
        return invoke('discord_disconnect');
      },
      async join(guildId, channelId) {
        if (!hasTauri) throw new Error('Disponível no app desktop Rust.');
        return invoke('discord_join', { guildId, channelId });
      },
      async leave() {
        if (!hasTauri) return { connected: false, botTag: '', guilds: [], daveE2ee: true };
        return invoke('discord_leave');
      },
      async playUrl(url, fadeMs = 1500) {
        if (!hasTauri) throw new Error('Stream Songbird/yt-dlp disponível no app desktop Rust.');
        return invoke('discord_play_url', { url, fadeMs });
      },
      async stopYt(fadeMs = 600) {
        if (!hasTauri) return;
        try { await invoke('discord_stop_yt', { fadeMs }); } catch {}
      }
    },

    deck: {
      async toggle() {
        if (hasTauri) return invoke('toggle_deck');
        return false;
      },
      async setPin(pinned) {
        if (hasTauri) return invoke('set_deck_pin', { pinned });
      },
      async syncState(snapshot) {
        if (hasTauri) {
          try { await invoke('sync_deck_state', { snapshot }); } catch {}
        } else if (bc) {
          bc.postMessage({ type: 'state', payload: snapshot });
        }
      },
      async getState() {
        if (hasTauri) {
          try { return await invoke('get_deck_state'); } catch { return {}; }
        }
        return {};
      },
      async sendAction(action) {
        if (hasTauri) {
          try { await invoke('deck_action', { action }); } catch {}
        } else if (bc) {
          bc.postMessage({ type: 'action', payload: action });
        }
      },
      onState(cb) {
        if (listen) listen('deck:state', (e) => cb(e.payload));
        else if (bc) bc.addEventListener('message', (e) => { if (e.data?.type === 'state') cb(e.data.payload); });
      },
      onAction(cb) {
        if (listen) listen('deck:action', (e) => cb(e.payload));
        else if (bc) bc.addEventListener('message', (e) => { if (e.data?.type === 'action') cb(e.data.payload); });
      },
      onClosed(cb) {
        if (listen) listen('deck:closed', () => cb());
      }
    },

    async openAuxTool(tool) {
      if (hasTauri) return invoke('open_aux_tool', { tool });
      const map = {
        escudo: 'tools/escudo-vivo-v5.html',
        gatilhos: 'tools/banco-micro-gatilhos-v5.html',
        fabrica: 'tools/fabrica-artefatos-v5.html',
        mapa: 'tools/mapa-relacoes-v5.html'
      };
      if (map[tool]) window.open(map[tool], '_blank');
    },

    async registerHotkeys(map) {
      if (hasTauri) {
        try { return await invoke('register_hotkeys', { map }); } catch { return { registered: [], failed: [] }; }
      }
      return { registered: [], failed: [] };
    },

    onHotkey(cb) {
      if (listen) listen('hotkey:fired', (e) => cb(e.payload));
    }
  };
})();
