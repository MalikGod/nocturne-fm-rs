(() => {
  'use strict';

  const B = window.NocturneBridge;

  const ICON_PATHS = {
    sound: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    rain: '<path d="M16 13a4 4 0 0 0-8 0"/><line x1="8" y1="17" x2="7" y2="20"/><line x1="12" y1="17" x2="11" y2="20"/><line x1="16" y1="17" x2="15" y2="20"/>',
    wind: '<path d="M3 9h12a3 3 0 1 0-3-3"/><path d="M3 14h15a2.5 2.5 0 1 1-2.5 2.5"/><path d="M3 19h8"/>',
    bolt: '<polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/>',
    flame: '<path d="M12 2.5c2 3 5.5 5.2 5.5 9.8a5.5 5.5 0 1 1-11 0c0-2.5 1.3-4.7 2.8-6.4.1 1.6 1 2.7 2.1 2.7-.2-2 .1-4.1.6-6.1z"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    star: '<polygon points="12 2.5 14.9 8.6 21.5 9.5 16.7 14.1 17.9 20.8 12 17.6 6.1 20.8 7.3 14.1 2.5 9.5 9.1 8.6 12 2.5"/>',
    pillar: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-8M12 21v-8M15 21v-8"/>',
    city: '<rect x="3" y="8" width="6" height="13"/><rect x="11" y="4" width="6" height="17"/><rect x="17" y="11" width="4" height="10"/>',
    door: '<rect x="5" y="3" width="14" height="18" rx="1"/><circle cx="15" cy="12" r="1" fill="currentColor"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/>',
    crow: '<path d="M20 7l-4 1-4 4-6 1-3 4 5-1 3 3 4-4 2-4 3-4z"/>',
    radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l9-5"/><circle cx="8.5" cy="14" r="2"/><line x1="14" y1="12" x2="18" y2="12"/><line x1="14" y1="16" x2="18" y2="16"/>',
    pulse: '<polyline points="2 12 6 12 9 5 13 19 16 10 18 12 22 12"/>',
    heart: '<path d="M12 20.5s-7.5-4.6-9-9.2A5 5 0 0 1 12 6.8a5 5 0 0 1 9 4.5c-1.5 4.6-9 9.2-9 9.2z"/>',
    blood: '<path d="M12 2.5C12 2.5 5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5z"/>',
    skull: '<path d="M12 3a7 7 0 0 0-7 7c0 2.4 1.2 4.3 3 5.4V19h8v-3.6c1.8-1.1 3-3 3-5.4a7 7 0 0 0-7-7z"/><circle cx="9.5" cy="10.5" r="1.2"/><circle cx="14.5" cy="10.5" r="1.2"/>',
    dagger: '<path d="M19 5l-9 9M14 4l6 6M9 13l-5 6 6-5"/>',
    crosshair: '<circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>',
    shield: '<path d="M12 2.5L4.5 6v5.5c0 5 3.3 8.8 7.5 10 4.2-1.2 7.5-5 7.5-10V6L12 2.5z"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
    glass: '<polygon points="12 3 4 9 7 21 17 21 20 9"/><polyline points="12 3 10 12 15 15 17 21"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    car: '<path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/>',
    crowd: '<circle cx="9" cy="8" r="2.5"/><path d="M4 19c0-3 2.2-5 5-5s5 2 5 5"/><circle cx="16.5" cy="9" r="2"/><path d="M15.5 14.3c2.4.4 4.5 2 4.5 4.7"/>',
    water: '<path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
    clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    key: '<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H21M17 12v3M20 12v2.5"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><line x1="8" y1="7" x2="16" y2="7"/>',
    radar: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1.2" fill="currentColor"/>',
    mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/>',
    stop: '<rect x="5" y="5" width="14" height="14" rx="1.5" fill="currentColor" stroke="none"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6" y="4" width="4" height="16" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" fill="currentColor" stroke="none"/>',
    loop: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    file: '<path d="M14 2.5H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5z"/><polyline points="14 2.5 14 8.5 20 8.5"/>',
    map: '<circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><line x1="10.6" y1="7.7" x2="6.8" y2="15.8"/><line x1="13.4" y1="7.7" x2="17.2" y2="15.8"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>'
  };

  const ICON_CHOICES = [
    'sound', 'music', 'rain', 'wind', 'bolt', 'flame', 'moon', 'star',
    'pillar', 'city', 'door', 'phone', 'crow', 'radio', 'pulse', 'heart',
    'blood', 'skull', 'dagger', 'crosshair', 'shield', 'eye', 'glass', 'bell',
    'car', 'crowd', 'water', 'clock', 'key', 'book', 'radar', 'mic'
  ];

  const COLOR_CHOICES = ['#a81f31', '#d7aa6b', '#5ea379', '#6f94b8', '#c47a42', '#7a5496'];

  function ico(key, size = 14) {
    const body = ICON_PATHS[key] || ICON_PATHS.sound;
    return `<svg class="ico" style="width:${size}px;height:${size}px" viewBox="0 0 24 24">${body}</svg>`;
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function fmtSec(sec) {
    if (!isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function cleanTitle(name, maxLen = 20) {
    return String(name || 'Áudio').replace(/\.[^.]+$/, '').trim().slice(0, maxLen) || 'Áudio';
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  const state = {
    tab: 'studio',
    vizMode: 'wave',
    ytFadeSec: 1.6,
    ducking: false,
    monitor: true,
    activePreset: null,
    clockMinutes: 21 * 60,
    clockRunning: false,
    presets: [],
    ambs: [],
    pads: [],
    ytFavorites: [],
    tracks: [],
    activeTrackId: null,
    playingPads: new Set()
  };

  let engine = null;
  let clockInterval = null;
  let cmdSel = 0;
  let editCtx = null;

  function nextFreePadHotkey() {
    const used = new Set(state.pads.map(p => String(p.hotkey || '').toLowerCase()));
    for (let i = 1; i <= 9; i++) {
      const candidate = `Ctrl+Shift+${i}`;
      if (!used.has(candidate.toLowerCase())) return candidate;
    }
    return '';
  }

  function exportableState() {
    return {
      schema: 'nocturne-fm-v22',
      presets: state.presets,
      ambs: state.ambs.map(({ id, icon, label, path, fileName, volume }) => ({
        id, icon, label, path: path || '', fileName: fileName || '', volume: Number(volume || 0)
      })),
      pads: state.pads.map(({ id, icon, label, path, fileName, loop, volume, hotkey }) => ({
        id, icon, label, path: path || '', fileName: fileName || '', loop: Boolean(loop), volume: Number(volume ?? 0.9), hotkey: hotkey || ''
      })),
      tracks: state.tracks.map(({ id, name, path }) => ({ id, name, path: path || '' })),
      ytFavorites: state.ytFavorites,
      ytFadeSec: state.ytFadeSec
    };
  }

  function saveState() {
    B.saveConfig(exportableState());
  }

  async function hydrateAudioPaths() {
    if (!B.isDesktop) return;
    const paths = [];
    state.ambs.forEach(a => { if (a.path) paths.push(a.path); });
    state.pads.forEach(p => { if (p.path) paths.push(p.path); });
    state.tracks.forEach(t => { if (t.path) paths.push(t.path); });
    if (!paths.length) return;
    const resolved = await B.registerAudioPaths([...new Set(paths)]);
    state.ambs.forEach(a => { if (a.path && resolved[a.path]) a.url = resolved[a.path]; });
    state.pads.forEach(p => { if (p.path && resolved[p.path]) p.url = resolved[p.path]; });
    state.tracks.forEach(t => { if (t.path && resolved[t.path]) t.url = resolved[t.path]; });
  }

  async function syncGlobalHotkeys(notifyErrors = false) {
    const hkMap = {
      duck: 'Ctrl+Shift+D',
      panic: 'Ctrl+Shift+S',
      deck: 'Ctrl+Shift+M'
    };
    state.pads.forEach(p => {
      if (p.hotkey && p.hotkey.trim()) hkMap[`pad:${p.id}`] = p.hotkey.trim();
    });
    const res = await B.registerHotkeys(hkMap);
    if (notifyErrors && res && Array.isArray(res.failed) && res.failed.length) {
      showToast(`Atalho não registrado: ${res.failed[0]}`);
    }
  }

  function syncDeck() {
    const snap = {
      ducking: state.ducking,
      activePreset: state.activePreset,
      presets: state.presets.slice(0, 6).map(p => ({ id: p.id, icon: p.icon, label: p.label })),
      pads: state.pads.slice(0, 14).map(p => ({
        id: p.id, icon: p.icon, label: p.label, hotkey: p.hotkey, playing: state.playingPads.has(p.id)
      }))
    };
    B.deck.syncState(snap);
    renderWebDeck(snap);
  }

  /* ===== NAVIGATION & IFRAME SHORTCUT FORWARDING ===== */
  function attachIframeKeyForward(frame) {
    if (!frame || frame._hkBound) return;
    frame._hkBound = true;
    frame.addEventListener('load', () => {
      try {
        const win = frame.contentWindow;
        if (!win) return;
        win.addEventListener('keydown', (e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            window.focus();
            openCmd();
            return;
          }
          if (e.altKey && !e.ctrlKey && !e.shiftKey) {
            const map = { '0': 'studio', '1': 'escudo', '2': 'gatilhos', '3': 'fabrica', '4': 'mapa' };
            if (map[e.key]) {
              e.preventDefault();
              window.focus();
              switchTab(map[e.key]);
              return;
            }
          }
          if (matchesAccel(e, 'Ctrl+Shift+D')) { e.preventDefault(); runHotkeyAction('duck', toggleDuck); return; }
          if (matchesAccel(e, 'Ctrl+Shift+S')) { e.preventDefault(); runHotkeyAction('panic', panicStop); return; }
          if (matchesAccel(e, 'Ctrl+Shift+M')) { e.preventDefault(); runHotkeyAction('deck', () => document.getElementById('btnMiniDeck').click()); }
        });
      } catch (_) {}
    });
  }

  function switchTab(tab) {
    state.tab = tab;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.id === `tab-${tab}`));
    const isTool = ['escudo', 'gatilhos', 'fabrica', 'mapa'].includes(tab);
    document.getElementById('mainArea').classList.toggle('tool-mode', isTool);
    if (isTool) {
      const frame = document.querySelector(`#tab-${tab} .tool-frame`);
      if (frame) {
        attachIframeKeyForward(frame);
        if (!frame.getAttribute('src')) {
          frame.setAttribute('src', frame.dataset.src);
        }
      }
    }
  }

  /* ===== RENDERERS ===== */
  function renderPresets() {
    const grid = document.getElementById('presetGrid');
    if (!state.presets.length) {
      grid.innerHTML = `
        <div class="empty-stage">
          ${ico('star', 22)}
          <strong>Nenhum preset criado ainda</strong>
          <span>Ajuste suas ambiências (ou vincule um YouTube) e salve presets com título e ícone próprios para trocar o clima em 1 clique.</span>
          <div class="empty-cta-row">
            <button type="button" class="btn btn-sm btn-primary" data-empty-preset>+ Criar Primeiro Preset</button>
          </div>
        </div>
      `;
      return;
    }
    grid.innerHTML = state.presets.map(p => {
      const count = Object.keys(p.ambs || {}).length;
      return `
        <div class="snap-card ${state.activePreset === p.id ? 'active' : ''}" style="--snap-accent:${esc(p.color || '#a81f31')}" data-preset="${p.id}">
          <span class="snap-ico">${ico(p.icon, 16)}</span>
          <div class="snap-meta">
            <div class="snap-name">${esc(p.label)}</div>
            <div class="snap-sub">${count} ${count === 1 ? 'CAMADA' : 'CAMADAS'}${p.ytUrl ? ' · YT' : ''}</div>
          </div>
          <button type="button" class="card-edit-btn" data-edit-preset="${p.id}" title="Editar preset">${ico('edit', 12)}</button>
        </div>
      `;
    }).join('');
  }

  function renderMixer() {
    const wrap = document.getElementById('ambMixer');
    if (!state.ambs.length) {
      wrap.innerHTML = `
        <div class="empty-stage">
          ${ico('wind', 22)}
          <strong>Mixer de ambiências vazio</strong>
          <span>Envie seus próprios arquivos reais de chuva, vento, cidade ou sala (MP3, WAV, OGG, FLAC) para misturar em loop.</span>
          <div class="empty-cta-row">
            <button type="button" class="btn btn-sm btn-primary" data-empty-amb>+ Adicionar Som</button>
          </div>
        </div>
      `;
      return;
    }
    wrap.innerHTML = state.ambs.map(a => {
      const on = a.volume > 0.01 && Boolean(a.url);
      const pct = Math.round((a.volume || 0) * 100);
      return `
        <div class="ch-strip ${on ? 'on' : ''}" data-amb-strip="${a.id}">
          <div class="ch-head-row">
            <button type="button" class="ch-led-btn" data-amb-toggle="${a.id}" title="Ligar / Mutar ${esc(a.label)}">
              <span>${on ? 'ON' : 'OFF'}</span>
              <span class="ch-led"></span>
            </button>
            <button type="button" class="card-edit-btn" data-edit-amb="${a.id}" title="Editar ambiência">${ico('edit', 11)}</button>
          </div>
          <div class="fader-stage">
            <div class="fader-meter"><div class="fader-meter-bar" data-amb-meter="${a.id}" style="height:${on ? pct : 0}%"></div></div>
            <input type="range" class="v-fader" orient="vertical" min="0" max="1" step="0.02" value="${a.volume || 0}" data-amb-vol="${a.id}" aria-label="${esc(a.label)}" />
          </div>
          <span class="ch-val" data-amb-val="${a.id}">${pct}%</span>
          <div class="ch-name" title="${esc(a.fileName || a.label)}">${ico(a.icon, 14)}<span>${esc(a.label)}</span></div>
        </div>
      `;
    }).join('');
  }

  function renderSoundboard() {
    const grid = document.getElementById('soundboardGrid');
    if (!state.pads.length) {
      grid.innerHTML = `
        <div class="empty-stage">
          ${ico('sound', 22)}
          <strong>Soundboard limpo</strong>
          <span>Suba seus próprios efeitos sonoros reais e personalize cada botão com nome, ícone e atalho global.</span>
          <div class="empty-cta-row">
            <button type="button" class="btn btn-sm btn-primary" data-empty-pad-up>+ Subir Áudio(s)</button>
            <button type="button" class="btn btn-sm" data-empty-pad-new>+ Novo Pad</button>
          </div>
        </div>
      `;
      return;
    }
    grid.innerHTML = state.pads.map(p => {
      const playing = state.playingPads.has(p.id);
      const ledCls = p.url ? 'ready' : 'missing';
      const ledTip = p.url ? (p.fileName || 'Áudio pronto') : 'Sem arquivo de áudio — clique no botão de upload';
      return `
        <div class="sd-key ${playing ? 'playing' : ''}" data-pad="${p.id}">
          <div class="sd-top">
            <span class="sd-hk" data-pad-hk="${p.id}" title="Editar atalho">${esc(p.hotkey || 'Sem atalho')}</span>
            <div style="display:flex;align-items:center;gap:4px;">
              <button type="button" class="card-edit-btn" data-edit-pad="${p.id}" title="Editar pad">${ico('edit', 11)}</button>
              <span class="sd-led ${ledCls}" title="${esc(ledTip)}"></span>
            </div>
          </div>
          <div class="sd-body">
            <span class="sd-ico">${ico(p.icon, 16)}</span>
            <div class="sd-meta">
              <span class="sd-lbl">${esc(p.label)}</span>
              <span class="sd-file">${esc(p.fileName || 'Clique em subir áudio')}</span>
            </div>
          </div>
          <div class="sd-footer">
            <input type="range" class="sd-vol" min="0" max="1" step="0.02" value="${p.volume ?? 0.9}" data-pad-vol="${p.id}" />
            <button type="button" class="icon-btn ${p.loop ? 'on' : ''}" data-pad-loop="${p.id}" title="Loop ON/OFF">${ico('loop', 11)}</button>
            <button type="button" class="icon-btn" data-pad-up="${p.id}" title="Selecionar / Trocar áudio">${ico('upload', 11)}</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderYtFavs() {
    const grid = document.getElementById('ytFavGrid');
    if (!grid) return;
    if (!state.ytFavorites.length) {
      grid.innerHTML = `<div class="muted-note">Nenhum favorito salvo ainda — cole um link acima e clique em <strong>+ Favoritar</strong>.</div>`;
      return;
    }
    grid.innerHTML = state.ytFavorites.map(f => `
      <div class="yt-fav-card">
        <div class="yt-fav-info">
          <div class="yt-fav-title">${esc(f.title)}</div>
          <div class="yt-fav-url">${esc(f.url)}</div>
        </div>
        <div class="yt-fav-acts">
          <button type="button" class="btn btn-sm btn-primary" data-yt-play="${f.id}" title="Enviar ao Discord com crossfade">${ico('play', 11)}</button>
          <button type="button" class="icon-btn" data-yt-prev="${f.id}" title="Prévia local">${ico('eye', 12)}</button>
          <button type="button" class="icon-btn" data-yt-del="${f.id}" title="Remover">×</button>
        </div>
      </div>
    `).join('');
  }

  function renderTracks() {
    const list = document.getElementById('trackList');
    if (!state.tracks.length) {
      list.innerHTML = `<div class="muted-note" style="padding:14px;text-align:center;">Nenhuma música carregada. Clique em <strong>+ Subir Músicas</strong> para montar sua playlist com crossfade.</div>`;
      return;
    }
    list.innerHTML = state.tracks.map(t => `
      <div class="track-row ${state.activeTrackId === t.id ? 'active' : ''}">
        <button type="button" class="btn btn-sm btn-primary" data-tr-play="${t.id}">${ico('play', 11)}</button>
        <span style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(t.name)}</span>
        <span class="mono-val">${state.activeTrackId === t.id ? 'NO AR' : (t.url ? '' : 'REANEXAR')}</span>
        <button type="button" class="icon-btn" data-tr-del="${t.id}" title="Remover">×</button>
      </div>
    `).join('');
  }

  function renderDiscord(st) {
    const led = document.getElementById('discordLed');
    const short = document.getElementById('discordStatusShort');
    const badge = document.getElementById('discordFullBadge');
    const wrap = document.getElementById('discordChannelsWrap');
    led.classList.toggle('on', Boolean(st && st.connected));
    short.textContent = st?.channelName ? st.channelName.slice(0, 12) : (st?.connected ? 'Online' : 'Discord');
    badge.textContent = st?.connected ? `${st.botTag}${st.channelName ? ' · ' + st.channelName : ' · Escolha um canal'}` : 'Desconectado';
    if (!st || !st.connected) { wrap.innerHTML = ''; return; }
    wrap.innerHTML = (st.guilds || []).map(g => `
      <div>
        <div class="mono-val" style="margin-bottom:5px;">${esc(g.guildName)}</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${(g.channels || []).map(c => `
            <button type="button" class="btn btn-sm ${st.channelId === c.id ? 'btn-primary' : ''}" data-join-g="${g.guildId}" data-join-c="${c.id}">
              ${ico('sound', 12)} ${esc(c.name)}
            </button>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  function renderWebDeck(snap) {
    const grid = document.getElementById('webDeckGrid');
    if (!grid) return;
    const items = [
      { ico: 'mic', lbl: 'Duck', cls: snap.ducking ? 'on' : '', act: { type: 'duck' } },
      { ico: 'stop', lbl: 'Parar', cls: 'crimson', act: { type: 'panic' } },
      ...(snap.presets || []).slice(0, 6).map(p => ({ ico: p.icon, lbl: p.label, cls: snap.activePreset === p.id ? 'on' : '', act: { type: 'preset', id: p.id } })),
      ...(snap.pads || []).slice(0, 14).map(p => ({ ico: p.icon, lbl: p.label, cls: p.playing ? 'crimson' : '', act: { type: 'pad', id: p.id } }))
    ].slice(0, 16);
    while (items.length < 16) items.push({ empty: true });

    grid.innerHTML = items.map((it, idx) => it.empty ? `
      <div class="wdf-btn empty"><span>—</span></div>
    ` : `
      <button type="button" class="wdf-btn ${it.cls}" data-wdf="${idx}">
        ${ico(it.ico, 17)}<span>${esc(it.lbl)}</span>
      </button>
    `).join('');

    grid.querySelectorAll('[data-wdf]').forEach((b) => {
      const idx = Number(b.dataset.wdf);
      b.addEventListener('click', () => { if (items[idx]?.act) runDeckAction(items[idx].act); });
    });
  }

  function updateClock() {
    const m = ((state.clockMinutes % 1440) + 1440) % 1440;
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    const el = document.getElementById('clockDisplay');
    el.innerHTML = `${hh}<span class="clock-colon">:</span>${mm}`;
    el.classList.toggle('late', m >= 23 * 60 + 30 || m < 60);
  }

  /* ===== JSON BACKUP ===== */
  function exportBackup() {
    const blob = new Blob([JSON.stringify(exportableState(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nocturne-ttrpg-solutions-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast('Backup JSON exportado (sem token Discord).');
  }

  function importBackup() {
    const inp = document.getElementById('hiddenJsonPicker');
    inp.value = '';
    inp.onchange = async () => {
      const f = inp.files?.[0];
      if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        if (Array.isArray(data.presets)) state.presets = data.presets;
        if (Array.isArray(data.ambs)) state.ambs = data.ambs;
        if (Array.isArray(data.pads)) state.pads = data.pads;
        if (Array.isArray(data.tracks)) state.tracks = data.tracks;
        if (Array.isArray(data.ytFavorites)) state.ytFavorites = data.ytFavorites;
        if (typeof data.ytFadeSec === 'number') state.ytFadeSec = data.ytFadeSec;
        await hydrateAudioPaths();
        saveState();
        await syncGlobalHotkeys(true);
        renderPresets(); renderMixer(); renderSoundboard(); renderTracks(); renderYtFavs(); syncDeck();
        showToast('Backup da mesa restaurado com sucesso.');
      } catch {
        showToast('Arquivo JSON inválido.');
      }
    };
    inp.click();
  }

  /* ===== INLINE EDITOR (PRESETS, AMBIÊNCIAS & PADS) ===== */
  function openEditor(kind, id) {
    const list = kind === 'preset' ? state.presets : kind === 'amb' ? state.ambs : state.pads;
    const item = list.find(x => x.id === id);
    if (!item) return;

    editCtx = {
      kind,
      id,
      icon: item.icon || 'sound',
      color: item.color || '#a81f31',
      pendingAudio: null,
      pendingAmbs: null
    };

    const titles = { preset: 'Editar Preset', amb: 'Editar Ambiência', pad: 'Editar Pad' };
    document.getElementById('editModalTitle').textContent = `${titles[kind]} · ${item.label}`;
    const body = document.getElementById('editModalBody');
    const favOpts = state.ytFavorites.map(f => `<option value="${esc(f.url)}">${esc(f.title)}</option>`).join('');

    body.innerHTML = `
      <div class="edit-field">
        <label>Título / Nome</label>
        <input type="text" class="inp" id="edName" value="${esc(item.label)}" />
      </div>
      <div class="edit-field">
        <label>Escolher Ícone (${ICON_CHOICES.length} opções)</label>
        <div class="ico-picker" id="edIcoPicker">
          ${ICON_CHOICES.map(k => `<button type="button" class="ico-pick-btn ${editCtx.icon === k ? 'on' : ''}" data-ed-ico="${k}" title="${k}">${ico(k, 15)}</button>`).join('')}
        </div>
      </div>
      ${kind === 'preset' ? `
        <div class="edit-field">
          <label>Cor do Preset</label>
          <div class="swatch-row" id="edColorPicker">
            ${COLOR_CHOICES.map(c => `<button type="button" class="swatch-btn ${editCtx.color === c ? 'on' : ''}" style="background:${c}" data-ed-col="${c}"></button>`).join('')}
          </div>
        </div>
        <div class="edit-field">
          <label>URL do YouTube vinculada (opcional · auto-crossfade no Discord)</label>
          <input type="url" class="inp" id="edYtUrl" list="edYtFavList" value="${esc(item.ytUrl || '')}" placeholder="Cole URL ou escolha um favorito salvo" />
          <datalist id="edYtFavList">${favOpts}</datalist>
        </div>
        <button type="button" class="btn btn-sm" id="btnCaptureMix">Capturar Mix de Ambiências Atual neste Preset</button>
      ` : ''}
      ${kind === 'amb' || kind === 'pad' ? `
        <div class="edit-field">
          <label>Arquivo de Áudio</label>
          <div class="edit-audio-box">
            <span class="edit-audio-name" id="edAudioLbl">${esc(item.fileName || 'Nenhum arquivo selecionado')}</span>
            <button type="button" class="btn btn-sm" id="btnEdPickAudio">${ico('upload', 12)} Escolher…</button>
          </div>
        </div>
      ` : ''}
      ${kind === 'pad' ? `
        <div class="edit-field">
          <label>Atalho Global (recomendado: Ctrl+Shift+1..9)</label>
          <input type="text" class="inp" id="edHotkey" value="${esc(item.hotkey || '')}" placeholder="Ex: Ctrl+Shift+1" />
        </div>
      ` : ''}
    `;

    body.querySelector('#edIcoPicker').addEventListener('click', (e) => {
      const b = e.target.closest('[data-ed-ico]');
      if (!b) return;
      editCtx.icon = b.dataset.edIco;
      body.querySelectorAll('[data-ed-ico]').forEach(x => x.classList.toggle('on', x === b));
    });

    const cp = body.querySelector('#edColorPicker');
    if (cp) {
      cp.addEventListener('click', (e) => {
        const b = e.target.closest('[data-ed-col]');
        if (!b) return;
        editCtx.color = b.dataset.edCol;
        cp.querySelectorAll('[data-ed-col]').forEach(x => x.classList.toggle('on', x === b));
      });
    }

    const cap = body.querySelector('#btnCaptureMix');
    if (cap) {
      cap.addEventListener('click', () => {
        const activeAmbs = {};
        state.ambs.forEach(a => { if (a.volume > 0.01) activeAmbs[a.id] = a.volume; });
        editCtx.pendingAmbs = activeAmbs;
        showToast('Mix atual capturado — clique em Salvar para confirmar.');
      });
    }

    const pickBtn = body.querySelector('#btnEdPickAudio');
    if (pickBtn) {
      pickBtn.addEventListener('click', async () => {
        const f = (await B.pickAudioFiles(false))[0];
        if (!f) return;
        editCtx.pendingAudio = f;
        document.getElementById('edAudioLbl').textContent = f.name;
        const nameInp = document.getElementById('edName');
        if (nameInp && /^Pad \d+$/i.test(nameInp.value.trim())) {
          nameInp.value = cleanTitle(f.name, 18);
        }
      });
    }

    document.getElementById('editBackdrop').hidden = false;
    setTimeout(() => document.getElementById('edName')?.focus(), 10);
  }

  function closeEditor() {
    editCtx = null;
    document.getElementById('editBackdrop').hidden = true;
  }

  /* ===== AUDIO ACTIONS ===== */
  async function setAmbience(id, vol) {
    const a = state.ambs.find(x => x.id === id);
    if (!a) return;
    a.volume = Math.max(0, Math.min(1, vol));
    if (a.url) {
      await engine.setAmbienceLayer(a.id, a.url, a.volume);
    } else if (a.volume > 0.01) {
      showToast(`Reanexe o arquivo de áudio de "${a.label}" no lápis de edição.`);
    }
    const strip = document.querySelector(`[data-amb-strip="${id}"]`);
    if (strip) {
      const on = a.volume > 0.01 && Boolean(a.url);
      const pct = Math.round(a.volume * 100);
      strip.classList.toggle('on', on);
      const val = strip.querySelector(`[data-amb-val="${id}"]`);
      if (val) val.textContent = `${pct}%`;
      const ledBtn = strip.querySelector(`[data-amb-toggle="${id}"] span:first-child`);
      if (ledBtn) ledBtn.textContent = on ? 'ON' : 'OFF';
      const fader = strip.querySelector(`[data-amb-vol="${id}"]`);
      if (fader) fader.value = a.volume;
      const bar = strip.querySelector(`[data-amb-meter="${id}"]`);
      if (bar) bar.style.height = `${on ? pct : 0}%`;
    }
  }

  async function streamYoutube(url, label = '') {
    try {
      const msg = await B.discord.playUrl(url, Math.round(state.ytFadeSec * 1000));
      showToast(label ? `Crossfade YT (${label})` : msg);
    } catch (err) {
      showToast(String(err));
    }
  }

  async function applyPreset(id) {
    const p = state.presets.find(x => x.id === id);
    if (!p) return;
    state.activePreset = p.id;
    for (const a of state.ambs) {
      const targetVol = p.ambs && p.ambs[a.id] !== undefined ? p.ambs[a.id] : 0;
      await setAmbience(a.id, targetVol);
    }
    if (p.ytUrl && B.isDesktop) {
      streamYoutube(p.ytUrl, p.label);
    }
    renderPresets();
    syncDeck();
    showToast(`Preset ativo: ${p.label}`);
  }

  async function triggerPad(id) {
    const p = state.pads.find(x => x.id === id);
    if (!p) return;
    if (!p.url) {
      showToast(`Selecione um áudio para "${p.label}" primeiro.`);
      openEditor('pad', p.id);
      return;
    }
    const keyEl = document.querySelector(`[data-pad="${id}"]`);
    if (keyEl) {
      keyEl.classList.remove('hit-pulse');
      void keyEl.offsetWidth;
      keyEl.classList.add('hit-pulse');
    }
    await engine.triggerPad(p);
    syncDeck();
  }

  async function addAmbienceFiles() {
    const files = await B.pickAudioFiles(true);
    if (!files.length) return;
    for (const f of files) {
      const id = `amb_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
      const entry = {
        id,
        icon: 'wind',
        label: cleanTitle(f.name, 14),
        path: f.path || '',
        fileName: f.name,
        url: f.url,
        volume: 0.45
      };
      state.ambs.push(entry);
      await engine.setAmbienceLayer(id, f.url, 0.45);
    }
    saveState();
    renderMixer();
    showToast(`${files.length} ambiência(s) adicionada(s).`);
  }

  async function uploadPadFiles() {
    const files = await B.pickAudioFiles(true);
    if (!files.length) return;
    let lastCreated = null;
    for (const f of files) {
      const created = {
        id: `pad_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        icon: 'sound',
        label: cleanTitle(f.name, 16),
        path: f.path || '',
        fileName: f.name,
        url: f.url,
        loop: false,
        volume: 0.9,
        hotkey: nextFreePadHotkey()
      };
      state.pads.push(created);
      lastCreated = created;
    }
    saveState();
    await syncGlobalHotkeys(true);
    renderSoundboard();
    syncDeck();
    showToast(`${files.length} pad(s) adicionado(s).`);
    if (files.length === 1 && lastCreated) openEditor('pad', lastCreated.id);
  }

  function createNewPad() {
    const n = state.pads.length + 1;
    const created = {
      id: `pad_${Date.now()}`,
      icon: 'sound',
      label: `Pad ${n}`,
      path: '',
      fileName: '',
      url: null,
      loop: false,
      volume: 0.9,
      hotkey: nextFreePadHotkey()
    };
    state.pads.push(created);
    saveState();
    syncGlobalHotkeys(false);
    renderSoundboard();
    syncDeck();
    openEditor('pad', created.id);
  }

  function createNewPreset() {
    const n = state.presets.length + 1;
    const activeAmbs = {};
    state.ambs.forEach(a => { if (a.volume > 0.01) activeAmbs[a.id] = a.volume; });
    const created = {
      id: `pre_${Date.now()}`,
      icon: 'star',
      label: `Preset ${n}`,
      color: COLOR_CHOICES[(n - 1) % COLOR_CHOICES.length],
      ambs: activeAmbs,
      ytUrl: ''
    };
    state.presets.push(created);
    saveState();
    renderPresets();
    syncDeck();
    openEditor('preset', created.id);
  }

  async function toggleDuck() {
    state.ducking = !state.ducking;
    await engine.setDucking(state.ducking);
    document.getElementById('btnDuck').classList.toggle('active-duck', state.ducking);
    syncDeck();
  }

  function panicStop() {
    engine.stopAll();
    B.clearPcm();
    B.discord.stopYt(400);
    state.playingPads.clear();
    state.activePreset = null;
    state.ambs.forEach(a => { a.volume = 0; });
    document.getElementById('btnPlayPause').innerHTML = ico('play', 13);
    renderPresets();
    renderMixer();
    renderSoundboard();
    syncDeck();
    showToast('Todo o áudio foi silenciado.');
  }

  function runDeckAction(act) {
    if (!act) return;
    if (act.type === 'duck') toggleDuck();
    else if (act.type === 'panic') panicStop();
    else if (act.type === 'preset') applyPreset(act.id);
    else if (act.type === 'pad') triggerPad(act.id);
  }

  /* ===== COMMAND PALETTE (CTRL+K) ===== */
  function buildCommands() {
    return [
      { label: 'Ir para Estúdio (Presets, Mixer & Soundboard)', cat: 'Navegação', ico: 'sound', run: () => switchTab('studio') },
      { label: 'Abrir Escudo Vivo V5 (Regras & 11 Disciplinas)', cat: 'Grimório', ico: 'shield', run: () => switchTab('escudo') },
      { label: 'Abrir Micro-Gatilhos de Improviso V5', cat: 'Grimório', ico: 'bolt', run: () => switchTab('gatilhos') },
      { label: 'Abrir Fábrica de Artefatos Diegéticos', cat: 'Grimório', ico: 'file', run: () => switchTab('fabrica') },
      { label: 'Abrir Mapa de Relações Sandbox', cat: 'Grimório', ico: 'map', run: () => switchTab('mapa') },
      { label: 'Criar Novo Preset', cat: 'Estúdio', ico: 'star', run: createNewPreset },
      { label: 'Adicionar Som ao Mixer de Ambiências', cat: 'Estúdio', ico: 'wind', run: addAmbienceFiles },
      { label: 'Adicionar Áudio(s) ao Soundboard', cat: 'Estúdio', ico: 'upload', run: uploadPadFiles },
      { label: 'Alternar Duck -12dB (Ctrl+Shift+D)', cat: 'Ação', ico: 'mic', run: toggleDuck },
      { label: 'Parar Todo o Áudio (Ctrl+Shift+S)', cat: 'Ação', ico: 'stop', run: panicStop },
      { label: 'Abrir / Fechar Mini-Deck 4×4 (Ctrl+Shift+M)', cat: 'Ação', ico: 'sound', run: () => document.getElementById('btnMiniDeck').click() },
      { label: 'Exportar Backup da Mesa (.json sem token)', cat: 'Backup', ico: 'upload', run: exportBackup },
      { label: 'Importar Backup da Mesa (.json)', cat: 'Backup', ico: 'file', run: importBackup },
      ...state.presets.map(p => ({ label: `Preset: ${p.label}`, cat: 'Preset', ico: p.icon, run: () => applyPreset(p.id) })),
      ...state.ytFavorites.map(f => ({ label: `YouTube Favorito: ${f.title}`, cat: 'YouTube', ico: 'play', run: () => streamYoutube(f.url, f.title) })),
      ...state.pads.map(p => ({ label: `Disparar Pad: ${p.label}`, cat: 'Soundboard', ico: p.icon, run: () => triggerPad(p.id) }))
    ];
  }

  function renderCmdList(query = '') {
    const q = query.trim().toLowerCase();
    const list = buildCommands().filter(c => !q || c.label.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q));
    cmdSel = Math.min(cmdSel, Math.max(0, list.length - 1));
    const el = document.getElementById('cmdList');
    el.innerHTML = list.map((c, i) => `
      <button type="button" class="cmd-item ${i === cmdSel ? 'sel' : ''}" data-cmd-idx="${i}">
        <span class="cmd-item-l">${ico(c.ico, 14)} <span>${esc(c.label)}</span></span>
        <span class="cmd-cat">${esc(c.cat)}</span>
      </button>
    `).join('') || `<div class="muted-note" style="padding:12px;text-align:center;">Nenhum comando encontrado.</div>`;
    el._items = list;
  }

  function openCmd() {
    const bd = document.getElementById('cmdBackdrop');
    const inp = document.getElementById('cmdInput');
    bd.hidden = false;
    inp.value = '';
    cmdSel = 0;
    renderCmdList('');
    setTimeout(() => inp.focus(), 10);
  }

  function closeCmd() {
    document.getElementById('cmdBackdrop').hidden = true;
  }

  /* ===== IN-WINDOW SHORTCUT MATCHING ===== */
  function matchesAccel(e, accel) {
    if (!accel) return false;
    const parts = accel.split('+').map(p => p.trim().toLowerCase()).filter(Boolean);
    if (!parts.length) return false;
    const needCtrl = parts.includes('ctrl') || parts.includes('control') || parts.includes('commandorcontrol');
    const needShift = parts.includes('shift');
    const needAlt = parts.includes('alt');
    const keyPart = parts.find(p => !['ctrl', 'control', 'commandorcontrol', 'shift', 'alt', 'super', 'meta'].includes(p));
    if (!keyPart) return false;
    if (Boolean(e.ctrlKey || e.metaKey) !== needCtrl) return false;
    if (Boolean(e.shiftKey) !== needShift) return false;
    if (Boolean(e.altKey) !== needAlt) return false;
    const evKey = String(e.key || '').toLowerCase();
    const evCode = String(e.code || '').toLowerCase();
    return evKey === keyPart || evCode === `digit${keyPart}` || evCode === `key${keyPart}`;
  }

  const _lastHkTs = new Map();
  function runHotkeyAction(key, fn) {
    const now = performance.now();
    if (now - (_lastHkTs.get(key) || 0) < 140) return;
    _lastHkTs.set(key, now);
    fn();
  }

  /* ===== DUAL VISUALIZER (WAVE / SPEC) ===== */
  function startVisualizer() {
    const canvas = document.getElementById('vizCanvas');
    const ctx = canvas.getContext('2d');
    const freqBuf = new Uint8Array(64);
    let silentFrames = 0;
    let lastIdle = 0;
    let lastMeterTs = 0;

    function draw(ts) {
      requestAnimationFrame(draw);
      const w = canvas.width, h = canvas.height, mid = h / 2;
      const lv = engine.getVuLevel();
      const wave = engine.getWaveformData();
      const active = Boolean(wave && lv > 0.005);

      if (!active) {
        silentFrames++;
        if (silentFrames > 18 && ts - lastIdle < 150) return;
        lastIdle = ts;
      } else {
        silentFrames = 0;
      }

      if (ts - lastMeterTs >= 60) {
        lastMeterTs = ts;
        state.ambs.forEach((a, idx) => {
          const bar = document.querySelector(`[data-amb-meter="${a.id}"]`);
          if (!bar) return;
          if (a.volume <= 0.01 || !a.url) { bar.style.height = '0%'; return; }
          const jitter = 0.85 + 0.15 * Math.sin(ts * 0.006 + idx * 1.9);
          bar.style.height = `${Math.min(100, Math.round(a.volume * 100 * jitter))}%`;
        });
      }

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();

      if (!active) {
        ctx.strokeStyle = 'rgba(146,141,131,0.34)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();
        return;
      }

      const strokeCol = '#d7aa6b';
      if (state.vizMode === 'spec' && engine.analyser) {
        engine.analyser.getByteFrequencyData(freqBuf);
        const bars = 24;
        const bw = (w - 28) / bars;
        ctx.fillStyle = strokeCol;
        for (let i = 0; i < bars; i++) {
          const val = freqBuf[i] / 255;
          const bh = Math.max(2, val * (h - 4));
          ctx.fillRect(4 + i * bw, h - 2 - bh, Math.max(2, bw - 2), bh);
        }
      } else {
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < wave.length; i++) {
          const x = (i / (wave.length - 1)) * w;
          const v = (wave[i] - 128) / 128;
          const y = Math.max(1.5, Math.min(h - 1.5, mid + v * (h * 0.58)));
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }

  /* ===== INIT ===== */
  async function init() {
    document.getElementById('runtimeBadge').textContent = `TTRPG SOLUTIONS · ${B.runtimeLabel.toUpperCase()}`;

    engine = new window.NocturneAudioEngine({
      onTrackProgress: (cur, dur) => {
        document.getElementById('rngSeek').value = dur ? Math.round((cur / dur) * 1000) : 0;
        document.getElementById('dockTime').textContent = `${fmtSec(cur)}/${fmtSec(dur)}`;
      },
      onTrackEnded: () => { document.getElementById('btnPlayPause').innerHTML = ico('play', 13); },
      onPadStateChange: (padId, playing) => {
        if (playing) state.playingPads.add(padId);
        else state.playingPads.delete(padId);
        const el = document.querySelector(`[data-pad="${padId}"]`);
        if (el) el.classList.toggle('playing', playing);
        syncDeck();
      }
    });

    const cfg = await B.getConfig();
    if (cfg && cfg.schema === 'nocturne-fm-v22') {
      if (Array.isArray(cfg.presets)) state.presets = cfg.presets;
      if (Array.isArray(cfg.ambs)) state.ambs = cfg.ambs.map(a => Object.assign({ volume: 0, url: null }, a, { volume: 0 }));
      if (Array.isArray(cfg.pads)) state.pads = cfg.pads.map(p => Object.assign({ loop: false, volume: 0.9, url: null }, p));
      if (Array.isArray(cfg.tracks)) state.tracks = cfg.tracks.map(t => Object.assign({ url: null }, t));
    }
    if (Array.isArray(cfg?.ytFavorites)) state.ytFavorites = cfg.ytFavorites;
    if (typeof cfg?.ytFadeSec === 'number') {
      state.ytFadeSec = cfg.ytFadeSec;
      document.getElementById('rngYtFade').value = state.ytFadeSec;
      document.getElementById('lblYtFade').textContent = `${state.ytFadeSec.toFixed(1)}s`;
    }
    if (cfg?.botToken) document.getElementById('inpBotToken').value = cfg.botToken;

    await hydrateAudioPaths();

    // Navigation
    document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    document.getElementById('btnQuickDiscord').addEventListener('click', () => switchTab('discord'));
    document.getElementById('btnExportBackup').addEventListener('click', exportBackup);
    document.getElementById('btnImportBackup').addEventListener('click', importBackup);

    // Inline Editor Modal
    document.getElementById('btnCloseEdit').addEventListener('click', closeEditor);
    document.getElementById('btnCancelEdit').addEventListener('click', closeEditor);
    document.getElementById('editBackdrop').addEventListener('click', (e) => { if (e.target.id === 'editBackdrop') closeEditor(); });
    document.getElementById('btnSaveEdit').addEventListener('click', async () => {
      if (!editCtx) return;
      const name = (document.getElementById('edName').value || '').trim();
      if (editCtx.kind === 'preset') {
        const p = state.presets.find(x => x.id === editCtx.id);
        if (p) {
          if (name) p.label = name;
          p.icon = editCtx.icon;
          p.color = editCtx.color;
          p.ytUrl = (document.getElementById('edYtUrl').value || '').trim();
          if (editCtx.pendingAmbs) p.ambs = editCtx.pendingAmbs;
        }
        saveState(); renderPresets(); syncDeck(); showToast('Preset atualizado.');
      } else if (editCtx.kind === 'amb') {
        const a = state.ambs.find(x => x.id === editCtx.id);
        if (a) {
          if (name) a.label = name;
          a.icon = editCtx.icon;
          if (editCtx.pendingAudio) {
            a.url = editCtx.pendingAudio.url;
            a.path = editCtx.pendingAudio.path || '';
            a.fileName = editCtx.pendingAudio.name;
            if (a.volume > 0.01) await engine.setAmbienceLayer(a.id, a.url, a.volume);
          }
        }
        saveState(); renderMixer(); showToast('Ambiência atualizada.');
      } else {
        const p = state.pads.find(x => x.id === editCtx.id);
        if (p) {
          if (name) p.label = name;
          p.icon = editCtx.icon;
          p.hotkey = (document.getElementById('edHotkey').value || '').trim();
          if (editCtx.pendingAudio) {
            engine.stopPad(p.id);
            p.url = editCtx.pendingAudio.url;
            p.path = editCtx.pendingAudio.path || '';
            p.fileName = editCtx.pendingAudio.name;
          }
        }
        saveState(); await syncGlobalHotkeys(true); renderSoundboard(); syncDeck(); showToast('Pad atualizado.');
      }
      closeEditor();
    });

    document.getElementById('btnDeleteEdit').addEventListener('click', async () => {
      if (!editCtx) return;
      if (editCtx.kind === 'preset') {
        state.presets = state.presets.filter(x => x.id !== editCtx.id);
        if (state.activePreset === editCtx.id) state.activePreset = null;
        saveState(); renderPresets(); syncDeck(); showToast('Preset excluído.');
      } else if (editCtx.kind === 'amb') {
        engine.removeAmbienceLayer(editCtx.id);
        state.ambs = state.ambs.filter(x => x.id !== editCtx.id);
        state.presets.forEach(pr => { if (pr.ambs && pr.ambs[editCtx.id] !== undefined) delete pr.ambs[editCtx.id]; });
        saveState(); renderMixer(); renderPresets(); showToast('Ambiência excluída.');
      } else {
        engine.stopPad(editCtx.id);
        state.pads = state.pads.filter(x => x.id !== editCtx.id);
        saveState(); await syncGlobalHotkeys(false); renderSoundboard(); syncDeck(); showToast('Pad excluído.');
      }
      closeEditor();
    });

    // Visualizer toggle
    document.getElementById('btnToggleViz').addEventListener('click', () => {
      state.vizMode = state.vizMode === 'wave' ? 'spec' : 'wave';
      document.getElementById('vizModeTag').textContent = state.vizMode.toUpperCase();
    });

    // Command Palette
    document.getElementById('btnOpenCmd').addEventListener('click', openCmd);
    document.getElementById('cmdBackdrop').addEventListener('click', (e) => { if (e.target.id === 'cmdBackdrop') closeCmd(); });
    document.getElementById('cmdInput').addEventListener('input', (e) => { cmdSel = 0; renderCmdList(e.target.value); });
    document.getElementById('cmdInput').addEventListener('keydown', (e) => {
      const list = document.getElementById('cmdList')._items || [];
      if (e.key === 'Escape') { closeCmd(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); cmdSel = (cmdSel + 1) % Math.max(1, list.length); renderCmdList(e.target.value); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); cmdSel = (cmdSel - 1 + Math.max(1, list.length)) % Math.max(1, list.length); renderCmdList(e.target.value); }
      else if (e.key === 'Enter' && list[cmdSel]) { e.preventDefault(); const fn = list[cmdSel].run; closeCmd(); fn(); }
    });
    document.getElementById('cmdList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cmd-idx]');
      const list = document.getElementById('cmdList')._items || [];
      if (btn && list[Number(btn.dataset.cmdIdx)]) {
        const fn = list[Number(btn.dataset.cmdIdx)].run;
        closeCmd();
        fn();
      }
    });

    // Keyboard shortcuts (local fallback + navigation)
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); return; }
      if (e.key === 'Escape') {
        if (!document.getElementById('editBackdrop').hidden) { closeEditor(); return; }
        if (!document.getElementById('cmdBackdrop').hidden) { closeCmd(); return; }
      }
      const inField = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable);
      if (e.altKey && !e.ctrlKey && !e.shiftKey) {
        const map = { '0': 'studio', '1': 'escudo', '2': 'gatilhos', '3': 'fabrica', '4': 'mapa' };
        if (map[e.key]) { e.preventDefault(); switchTab(map[e.key]); return; }
      }
      if (inField) return;
      if (matchesAccel(e, 'Ctrl+Shift+D')) { e.preventDefault(); runHotkeyAction('duck', toggleDuck); return; }
      if (matchesAccel(e, 'Ctrl+Shift+S')) { e.preventDefault(); runHotkeyAction('panic', panicStop); return; }
      if (matchesAccel(e, 'Ctrl+Shift+M')) { e.preventDefault(); runHotkeyAction('deck', () => document.getElementById('btnMiniDeck').click()); return; }
      for (const p of state.pads) {
        if (p.hotkey && matchesAccel(e, p.hotkey)) {
          e.preventDefault();
          runHotkeyAction(`pad:${p.id}`, () => triggerPad(p.id));
          return;
        }
      }
    });

    // Topbar actions
    document.getElementById('btnDuck').addEventListener('click', toggleDuck);
    document.getElementById('btnPanicStop').addEventListener('click', panicStop);
    document.getElementById('btnMonitor').addEventListener('click', () => {
      state.monitor = !state.monitor;
      engine.setLocalMonitor(state.monitor);
      document.getElementById('btnMonitor').classList.toggle('active-mon', state.monitor);
    });
    document.getElementById('btnMiniDeck').addEventListener('click', async () => {
      if (B.isDesktop) {
        try {
          const opened = await B.deck.toggle();
          document.getElementById('btnMiniDeck').classList.toggle('active-deck', Boolean(opened));
          setTimeout(syncDeck, 220);
        } catch (err) {
          showToast(String(err));
        }
      } else {
        const el = document.getElementById('webDeckFloat');
        el.classList.toggle('open');
        document.getElementById('btnMiniDeck').classList.toggle('active-deck', el.classList.contains('open'));
        syncDeck();
      }
    });
    document.getElementById('btnCloseWebDeck').addEventListener('click', () => {
      document.getElementById('webDeckFloat').classList.remove('open');
      document.getElementById('btnMiniDeck').classList.remove('active-deck');
    });

    // Presets
    document.getElementById('presetGrid').addEventListener('click', (e) => {
      if (e.target.closest('[data-empty-preset]')) { createNewPreset(); return; }
      const ed = e.target.closest('[data-edit-preset]');
      if (ed) { e.stopPropagation(); openEditor('preset', ed.dataset.editPreset); return; }
      const c = e.target.closest('[data-preset]');
      if (c) applyPreset(c.dataset.preset);
    });
    document.getElementById('btnAddPreset').addEventListener('click', createNewPreset);

    // Vertical Ambience Mixer
    document.getElementById('ambMixer').addEventListener('input', (e) => {
      if (e.target.dataset.ambVol) setAmbience(e.target.dataset.ambVol, Number(e.target.value));
    });
    document.getElementById('ambMixer').addEventListener('click', (e) => {
      if (e.target.closest('[data-empty-amb]')) { addAmbienceFiles(); return; }
      const ed = e.target.closest('[data-edit-amb]');
      if (ed) { e.stopPropagation(); openEditor('amb', ed.dataset.editAmb); return; }
      const t = e.target.closest('[data-amb-toggle]');
      if (!t) return;
      const a = state.ambs.find(x => x.id === t.dataset.ambToggle);
      if (a) setAmbience(a.id, a.volume > 0.01 ? 0 : 0.48);
    });
    document.getElementById('btnUploadAmb').addEventListener('click', addAmbienceFiles);

    // Soundboard Pads
    document.getElementById('soundboardGrid').addEventListener('click', async (e) => {
      if (e.target.closest('[data-empty-pad-up]')) { uploadPadFiles(); return; }
      if (e.target.closest('[data-empty-pad-new]')) { createNewPad(); return; }
      const ed = e.target.closest('[data-edit-pad]');
      if (ed) { e.stopPropagation(); openEditor('pad', ed.dataset.editPad); return; }
      const hk = e.target.closest('[data-pad-hk]');
      if (hk) { e.stopPropagation(); openEditor('pad', hk.dataset.padHk); return; }
      const lp = e.target.closest('[data-pad-loop]');
      if (lp) {
        e.stopPropagation();
        const p = state.pads.find(x => x.id === lp.dataset.padLoop);
        if (p) { p.loop = !p.loop; saveState(); renderSoundboard(); }
        return;
      }
      const up = e.target.closest('[data-pad-up]');
      if (up) {
        e.stopPropagation();
        const p = state.pads.find(x => x.id === up.dataset.padUp);
        const f = (await B.pickAudioFiles(false))[0];
        if (p && f) {
          engine.stopPad(p.id);
          p.url = f.url;
          p.path = f.path || '';
          p.fileName = f.name;
          if (/^Pad \d+$/i.test(p.label)) p.label = cleanTitle(f.name, 16);
          saveState(); renderSoundboard(); syncDeck();
        }
        return;
      }
      if (e.target.matches('input')) return;
      const card = e.target.closest('[data-pad]');
      if (card) triggerPad(card.dataset.pad);
    });
    document.getElementById('soundboardGrid').addEventListener('input', (e) => {
      if (e.target.dataset.padVol) {
        const p = state.pads.find(x => x.id === e.target.dataset.padVol);
        if (p) {
          p.volume = Number(e.target.value);
          engine.setPadVolume(p.id, p.volume);
        }
      }
    });
    document.getElementById('soundboardGrid').addEventListener('change', (e) => {
      if (e.target.dataset.padVol) saveState();
    });
    document.getElementById('btnUploadPads').addEventListener('click', uploadPadFiles);
    document.getElementById('btnAddPad').addEventListener('click', createNewPad);
    document.getElementById('rngSfxMaster').addEventListener('input', (e) => engine.setSfxMasterVolume(Number(e.target.value)));
    document.getElementById('rngMaster').addEventListener('input', (e) => engine.setMasterVolume(Number(e.target.value)));

    // Tracks
    document.getElementById('rngCrossfade').addEventListener('input', (e) => {
      const v = Number(e.target.value);
      engine.setCrossfade(v);
      document.getElementById('lblCrossfade').textContent = `${v.toFixed(1)}s`;
    });
    document.getElementById('btnLoopTrack').addEventListener('click', () => {
      const next = !engine.loopTrack;
      engine.setLoop(next);
      const b = document.getElementById('btnLoopTrack');
      b.classList.toggle('active-mon', next);
      b.textContent = next ? 'Loop ON' : 'Loop OFF';
    });
    document.getElementById('btnUploadTracks').addEventListener('click', async () => {
      const files = await B.pickAudioFiles(true);
      files.forEach(f => state.tracks.push({
        id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        name: f.name,
        path: f.path || '',
        url: f.url
      }));
      if (files.length) { saveState(); renderTracks(); showToast(`${files.length} faixa(s) pronta(s)`); }
    });
    document.getElementById('trackList').addEventListener('click', async (e) => {
      const pl = e.target.closest('[data-tr-play]');
      if (pl) {
        const t = state.tracks.find(x => x.id === pl.dataset.trPlay);
        if (t) {
          if (!t.url) { showToast('Arquivo não encontrado — remova e adicione novamente.'); return; }
          state.activeTrackId = t.id;
          await engine.playTrack(t);
          document.getElementById('dockTrackTitle').textContent = t.name;
          document.getElementById('btnPlayPause').innerHTML = ico('pause', 13);
          renderTracks();
        }
        return;
      }
      const del = e.target.closest('[data-tr-del]');
      if (del) {
        state.tracks = state.tracks.filter(x => x.id !== del.dataset.trDel);
        saveState(); renderTracks();
      }
    });
    document.getElementById('btnPlayPause').addEventListener('click', async () => {
      const playing = await engine.togglePlayPause();
      document.getElementById('btnPlayPause').innerHTML = ico(playing ? 'pause' : 'play', 13);
    });
    document.getElementById('rngSeek').addEventListener('input', (e) => engine.seekTrack(Number(e.target.value) / 1000));

    // YouTube / Web + Favoritos 1-Clique
    document.getElementById('rngYtFade').addEventListener('input', (e) => {
      state.ytFadeSec = Number(e.target.value);
      document.getElementById('lblYtFade').textContent = `${state.ytFadeSec.toFixed(1)}s`;
      saveState();
    });
    document.getElementById('btnStreamYtDiscord').addEventListener('click', async () => {
      const url = document.getElementById('inpWebUrl').value.trim();
      if (!url) return showToast('Cole uma URL do YouTube primeiro.');
      await streamYoutube(url);
    });
    document.getElementById('btnSaveYtFav').addEventListener('click', () => {
      const url = document.getElementById('inpWebUrl').value.trim();
      if (!url) return showToast('Cole uma URL antes de favoritar.');
      const title = document.getElementById('inpYtTitle').value.trim() || url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 26);
      state.ytFavorites.push({ id: `yt_${Date.now()}`, title, url });
      document.getElementById('inpYtTitle').value = '';
      saveState(); renderYtFavs(); showToast(`Favorito salvo: ${title}`);
    });
    document.getElementById('ytFavGrid').addEventListener('click', async (e) => {
      const pl = e.target.closest('[data-yt-play]');
      if (pl) {
        const f = state.ytFavorites.find(x => x.id === pl.dataset.ytPlay);
        if (f) await streamYoutube(f.url, f.title);
        return;
      }
      const pv = e.target.closest('[data-yt-prev]');
      if (pv) {
        const f = state.ytFavorites.find(x => x.id === pv.dataset.ytPrev);
        if (f) { document.getElementById('inpWebUrl').value = f.url; document.getElementById('btnOpenEmbed').click(); }
        return;
      }
      const dl = e.target.closest('[data-yt-del]');
      if (dl) {
        state.ytFavorites = state.ytFavorites.filter(x => x.id !== dl.dataset.ytDel);
        saveState(); renderYtFavs();
      }
    });
    document.getElementById('btnOpenEmbed').addEventListener('click', () => {
      const raw = document.getElementById('inpWebUrl').value.trim();
      if (!raw) return;
      let embedUrl = raw;
      const m = raw.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
      if (m) embedUrl = `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1`;
      document.getElementById('embedStage').innerHTML = `<iframe src="${esc(embedUrl)}" allow="autoplay; encrypted-media"></iframe>`;
    });
    document.querySelectorAll('[data-yt-preset]').forEach(b => b.addEventListener('click', () => {
      document.getElementById('inpWebUrl').value = b.dataset.ytPreset;
      document.getElementById('btnOpenEmbed').click();
    }));

    // Discord
    document.getElementById('btnConnectBot').addEventListener('click', async () => {
      const token = document.getElementById('inpBotToken').value.trim();
      if (!token) return showToast('Informe o token do bot Discord.');
      await B.saveConfig({ botToken: token });
      try {
        const st = await B.discord.connect(token);
        renderDiscord(st);
        showToast(`Bot conectado (Songbird DAVE E2EE): ${st.botTag}`);
      } catch (err) { showToast(String(err)); }
    });
    document.getElementById('btnDisconnectBot').addEventListener('click', async () => {
      renderDiscord(await B.discord.disconnect());
      showToast('Bot desconectado.');
    });
    document.getElementById('btnLeaveVoice').addEventListener('click', async () => {
      renderDiscord(await B.discord.leave());
      showToast('Saiu do canal de voz.');
    });
    document.getElementById('discordChannelsWrap').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-join-c]');
      if (!b) return;
      try {
        const st = await B.discord.join(b.dataset.joinG, b.dataset.joinC);
        renderDiscord(st);
        showToast(`No canal: ${st.channelName}`);
      } catch (err) { showToast(String(err)); }
    });

    // V5 Tools popout & reload
    document.querySelectorAll('[data-popout]').forEach(b => b.addEventListener('click', async () => {
      try {
        await B.openAuxTool(b.dataset.popout);
      } catch (err) {
        showToast(String(err));
      }
    }));
    document.querySelectorAll('[data-reload-tool]').forEach(b => b.addEventListener('click', () => {
      const f = document.querySelector(`#tab-${b.dataset.reloadTool} .tool-frame`);
      if (!f) return;
      if (f.getAttribute('src')) {
        try { f.contentWindow.location.reload(); } catch { f.src = f.dataset.src; }
      } else {
        f.setAttribute('src', f.dataset.src);
      }
    }));

    // Clock 31/12
    document.getElementById('btnClock5').addEventListener('click', () => { state.clockMinutes += 5; updateClock(); });
    document.getElementById('btnClock15').addEventListener('click', () => { state.clockMinutes += 15; updateClock(); });
    document.getElementById('btnClockToggle').addEventListener('click', () => {
      state.clockRunning = !state.clockRunning;
      document.getElementById('btnClockToggle').innerHTML = ico(state.clockRunning ? 'pause' : 'play', 13);
      clearInterval(clockInterval);
      if (state.clockRunning) clockInterval = setInterval(() => { state.clockMinutes++; updateClock(); }, 60000);
    });

    // Tauri Deck & Global Hotkeys
    B.deck.onAction(runDeckAction);
    if (B.deck.onClosed) {
      B.deck.onClosed(() => document.getElementById('btnMiniDeck').classList.remove('active-deck'));
    }
    B.onHotkey((act) => {
      if (act === 'duck') runHotkeyAction('duck', toggleDuck);
      else if (act === 'panic') runHotkeyAction('panic', panicStop);
      else if (act === 'deck') runHotkeyAction('deck', () => document.getElementById('btnMiniDeck').click());
      else if (act.startsWith('pad:')) runHotkeyAction(act, () => triggerPad(act.slice(4)));
    });
    await syncGlobalHotkeys(false);

    renderPresets();
    renderMixer();
    renderSoundboard();
    renderTracks();
    renderYtFavs();
    renderDiscord(await B.discord.status());
    updateClock();
    syncDeck();
    startVisualizer();
  }

  init();
})();
