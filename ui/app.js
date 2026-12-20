(() => {
  'use strict';

  const B = window.NocturneBridge;

  const ICON_PATHS = {
    pillar: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-8M12 21v-8M15 21v-8"/>',
    city: '<rect x="3" y="8" width="6" height="13"/><rect x="11" y="4" width="6" height="17"/><rect x="17" y="11" width="4" height="10"/>',
    radar: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1.2" fill="currentColor"/>',
    blood: '<path d="M12 2.5C12 2.5 5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5z"/>',
    door: '<rect x="5" y="3" width="14" height="18" rx="1"/><circle cx="15" cy="12" r="1" fill="currentColor"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/>',
    crow: '<path d="M20 7l-4 1-4 4-6 1-3 4 5-1 3 3 4-4 2-4 3-4z"/>',
    radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l9-5"/><circle cx="8.5" cy="14" r="2"/><line x1="14" y1="12" x2="18" y2="12"/><line x1="14" y1="16" x2="18" y2="16"/>',
    pulse: '<polyline points="2 12 6 12 9 5 13 19 16 10 18 12 22 12"/>',
    crosshair: '<circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>',
    glass: '<polygon points="12 3 4 9 7 21 17 21 20 9"/><polyline points="12 3 10 12 15 15 17 21"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    rain: '<path d="M16 13a4 4 0 0 0-8 0"/><line x1="8" y1="17" x2="7" y2="20"/><line x1="12" y1="17" x2="11" y2="20"/><line x1="16" y1="17" x2="15" y2="20"/>',
    wind: '<path d="M3 9h12a3 3 0 1 0-3-3"/><path d="M3 14h15a2.5 2.5 0 1 1-2.5 2.5"/><path d="M3 19h8"/>',
    club: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    car: '<path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/>',
    water: '<path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
    sound: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>',
    mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/>',
    eerie: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
    stop: '<rect x="5" y="5" width="14" height="14" rx="1.5" fill="currentColor" stroke="none"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6" y="4" width="4" height="16" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" fill="currentColor" stroke="none"/>',
    loop: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    shield: '<path d="M12 2.5L4.5 6v5.5c0 5 3.3 8.8 7.5 10 4.2-1.2 7.5-5 7.5-10V6L12 2.5z"/>',
    bolt: '<polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/>',
    file: '<path d="M14 2.5H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5z"/><polyline points="14 2.5 14 8.5 20 8.5"/>',
    map: '<circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><line x1="10.6" y1="7.7" x2="6.8" y2="15.8"/><line x1="13.4" y1="7.7" x2="17.2" y2="15.8"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>'
  };

  const ICON_CHOICES = ['pillar', 'city', 'radar', 'blood', 'door', 'phone', 'crow', 'radio', 'pulse', 'crosshair', 'glass', 'bell', 'rain', 'wind', 'club', 'sound'];
  const COLOR_CHOICES = ['#a81f31', '#8f7245', '#587898', '#c48942', '#5ea379', '#6e4c85'];

  const LEGACY_EMOJI = {
    '🏛️': 'pillar', '🌃': 'city', '📡': 'radar', '🩸': 'blood', '🚪': 'door',
    '📳': 'phone', '🐦‍⬛': 'crow', '📻': 'radio', '🫀': 'pulse', '🔫': 'crosshair',
    '🪟': 'glass', '🔔': 'bell', '🌧️': 'rain', '🌬️': 'wind', '🪩': 'club',
    '🚗': 'car', '💧': 'water', '🔊': 'sound', '📁': 'file'
  };

  function ico(key, size = 14) {
    const k = LEGACY_EMOJI[key] || key;
    const body = ICON_PATHS[k] || ICON_PATHS.sound;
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

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  const DEFAULT_SNAPSHOTS = [
    { id: 's_elisio', icon: 'pillar', label: 'Elísio', color: '#8f7245', hunger: 1, ambs: { rain: 0.25 }, ytUrl: '' },
    { id: 's_rua', icon: 'city', label: 'Rua', color: '#587898', hunger: 2, ambs: { rain: 0.45, traffic: 0.35 }, ytUrl: '' },
    { id: 's_si', icon: 'radar', label: 'Radar SI', color: '#c48942', hunger: 3, ambs: { static: 0.35, wind: 0.3 }, ytUrl: '' },
    { id: 's_caca', icon: 'blood', label: 'Caça', color: '#b82538', hunger: 4, ambs: { club: 0.35, wind: 0.25 }, ytUrl: '' }
  ];

  const DEFAULT_AMBS = [
    { id: 'rain', icon: 'rain', label: 'Chuva', proc: true, volume: 0, url: null },
    { id: 'wind', icon: 'wind', label: 'Vento', proc: true, volume: 0, url: null },
    { id: 'club', icon: 'club', label: 'Clube', proc: true, volume: 0, url: null },
    { id: 'traffic', icon: 'car', label: 'Trânsito', proc: true, volume: 0, url: null },
    { id: 'sewer', icon: 'water', label: 'Esgoto', proc: true, volume: 0, url: null },
    { id: 'static', icon: 'radio', label: 'Estática', proc: true, volume: 0, url: null }
  ];

  const DEFAULT_PADS = [
    { id: 'pad1', icon: 'door', label: 'Batida', synth: 'knock', loop: false, volume: 0.9, hotkey: 'Ctrl+Alt+1', url: null, fileName: '' },
    { id: 'pad2', icon: 'phone', label: 'Celular', synth: 'phone', loop: false, volume: 0.85, hotkey: 'Ctrl+Alt+2', url: null, fileName: '' },
    { id: 'pad3', icon: 'crow', label: 'Corvos', synth: 'crow', loop: false, volume: 0.85, hotkey: 'Ctrl+Alt+3', url: null, fileName: '' },
    { id: 'pad4', icon: 'radio', label: 'Glitch', synth: 'glitch', loop: false, volume: 0.85, hotkey: 'Ctrl+Alt+4', url: null, fileName: '' },
    { id: 'pad5', icon: 'pulse', label: 'Pulso', synth: 'heart', loop: true, volume: 0.8, hotkey: 'Ctrl+Alt+5', url: null, fileName: '' },
    { id: 'pad6', icon: 'crosshair', label: 'Disparo', synth: 'gunshot', loop: false, volume: 0.9, hotkey: 'Ctrl+Alt+6', url: null, fileName: '' },
    { id: 'pad7', icon: 'glass', label: 'Vidro', synth: 'glass', loop: false, volume: 0.85, hotkey: 'Ctrl+Alt+7', url: null, fileName: '' },
    { id: 'pad8', icon: 'bell', label: 'Meia-Noite', synth: 'bell', loop: false, volume: 0.95, hotkey: 'Ctrl+Alt+8', url: null, fileName: '' }
  ];

  const state = {
    tab: 'studio',
    vizMode: 'wave',
    compactMode: false,
    ytFadeSec: 1.6,
    ducking: false,
    monitor: true,
    hungerLevel: 0,
    hungerMode: 'dsp',
    hungerUrl: null,
    hungerFileName: '',
    eerieMode: 'procedural',
    eerieActive: false,
    eerieRemaining: 0,
    eerieUrl: null,
    eerieFileName: '',
    activeSnap: null,
    clockMinutes: 21 * 60,
    clockRunning: false,
    snapshots: JSON.parse(JSON.stringify(DEFAULT_SNAPSHOTS)),
    ambs: JSON.parse(JSON.stringify(DEFAULT_AMBS)),
    pads: JSON.parse(JSON.stringify(DEFAULT_PADS)),
    ytFavorites: [],
    tracks: [],
    activeTrackId: null,
    playingPads: new Set()
  };

  let engine = null;
  let clockInterval = null;
  let cmdSel = 0;
  let editCtx = null;

  function pickLocalAudio(multi = false) {
    return new Promise((resolve) => {
      const inp = document.getElementById('hiddenAudioPicker');
      inp.value = '';
      inp.multiple = multi;
      inp.onchange = () => {
        const list = Array.from(inp.files || []).map(f => ({ name: f.name, url: URL.createObjectURL(f) }));
        resolve(list);
      };
      inp.click();
    });
  }

  function exportableState() {
    return {
      schema: 'nocturne-fm-v2-backup',
      snapshots: state.snapshots,
      pads: state.pads.map(({ id, icon, label, synth, loop, volume, hotkey, fileName }) => ({ id, icon, label, synth, loop, volume, hotkey, fileName })),
      ytFavorites: state.ytFavorites,
      ytFadeSec: state.ytFadeSec,
      hungerMode: state.hungerMode,
      eerieMode: state.eerieMode,
      compactMode: state.compactMode
    };
  }

  function saveState() {
    B.saveConfig(exportableState());
  }

  function syncDeck() {
    const snap = {
      ducking: state.ducking,
      eerieActive: state.eerieActive,
      eerieRemaining: state.eerieRemaining,
      hungerLevel: state.hungerLevel,
      activeSnap: state.activeSnap,
      snapshots: state.snapshots.slice(0, 4).map(s => ({ id: s.id, icon: s.icon, label: s.label })),
      pads: state.pads.slice(0, 8).map(p => ({
        id: p.id, icon: p.icon, label: p.label, hotkey: p.hotkey, playing: state.playingPads.has(p.id)
      }))
    };
    B.deck.syncState(snap);
    renderWebDeck(snap);
  }

  /* ===== NAVIGATION ===== */
  function switchTab(tab) {
    state.tab = tab;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.id === `tab-${tab}`));
    const isTool = ['escudo', 'gatilhos', 'fabrica', 'mapa'].includes(tab);
    document.getElementById('mainArea').classList.toggle('tool-mode', isTool);
    if (isTool) {
      const frame = document.querySelector(`#tab-${tab} .tool-frame`);
      if (frame && !frame.getAttribute('src')) {
        frame.setAttribute('src', frame.dataset.src);
      }
    }
  }

  /* ===== RENDERERS ===== */
  function renderHunger() {
    document.body.classList.toggle('hunger-4', state.hungerLevel === 4);
    document.body.classList.toggle('hunger-5', state.hungerLevel === 5);
    document.querySelectorAll('[data-h-top]').forEach(b => b.classList.toggle('on', Number(b.dataset.hTop) === state.hungerLevel));
    const wrap = document.getElementById('hungerBarBtns');
    wrap.innerHTML = [0, 1, 2, 3, 4, 5].map(n =>
      `<button type="button" class="hb-btn ${state.hungerLevel === n ? 'on' : ''}" data-h-set="${n}">F${n}</button>`
    ).join('');
  }

  function renderSnapshots() {
    const grid = document.getElementById('snapGrid');
    grid.innerHTML = state.snapshots.map(s => `
      <div class="snap-card ${state.activeSnap === s.id ? 'active' : ''}" style="--snap-accent:${esc(s.color)}" data-snap="${s.id}">
        <span class="snap-ico">${ico(s.icon, 15)}</span>
        <div class="snap-meta">
          <div class="snap-name">${esc(s.label)}</div>
          <div class="snap-sub">FOME ${s.hunger} · ${Object.keys(s.ambs || {}).length} CAM.${s.ytUrl ? ' · YT' : ''}</div>
        </div>
        <button type="button" class="card-edit-btn" data-edit-snap="${s.id}" title="Editar estado">${ico('edit', 12)}</button>
      </div>
    `).join('');
  }

  function renderMixer() {
    const wrap = document.getElementById('ambMixer');
    wrap.innerHTML = state.ambs.map(a => {
      const on = a.volume > 0.01;
      const pct = Math.round(a.volume * 100);
      return `
        <div class="ch-strip ${on ? 'on' : ''}" data-amb-strip="${a.id}">
          <button type="button" class="ch-led-btn" data-amb-toggle="${a.id}" title="Ligar / Mutar ${esc(a.label)}">
            <span>${on ? 'ON' : 'OFF'}</span>
            <span class="ch-led"></span>
          </button>
          <div class="fader-stage">
            <div class="fader-meter"><div class="fader-meter-bar" data-amb-meter="${a.id}" style="height:${pct}%"></div></div>
            <input type="range" class="v-fader" orient="vertical" min="0" max="1" step="0.02" value="${a.volume}" data-amb-vol="${a.id}" aria-label="${esc(a.label)}" />
          </div>
          <span class="ch-val" data-amb-val="${a.id}">${pct}%</span>
          <div class="ch-name">${ico(a.icon, 14)}<span>${esc(a.label)}</span></div>
        </div>
      `;
    }).join('');
  }

  function renderSoundboard() {
    const grid = document.getElementById('soundboardGrid');
    grid.innerHTML = state.pads.map(p => {
      const playing = state.playingPads.has(p.id);
      return `
        <div class="sd-key ${playing ? 'playing' : ''}" data-pad="${p.id}">
          <div class="sd-top">
            <span class="sd-hk" data-pad-hk="${p.id}" title="Editar atalho">${esc(p.hotkey || 'Atalho')}</span>
            <div style="display:flex;align-items:center;gap:4px;">
              <button type="button" class="card-edit-btn" data-edit-pad="${p.id}" title="Editar pad">${ico('edit', 11)}</button>
              <span class="sd-led ${p.url ? 'custom' : ''}" title="${p.url ? esc(p.fileName) : 'DSP embutido'}"></span>
            </div>
          </div>
          <div class="sd-body">
            <span class="sd-ico">${ico(p.icon, 16)}</span>
            <span class="sd-lbl">${esc(p.label)}</span>
          </div>
          <div class="sd-footer">
            <input type="range" class="sd-vol" min="0" max="1" step="0.02" value="${p.volume}" data-pad-vol="${p.id}" />
            <button type="button" class="icon-btn ${p.loop ? 'on' : ''}" data-pad-loop="${p.id}" title="Loop">${ico('loop', 11)}</button>
            <button type="button" class="icon-btn" data-pad-up="${p.id}" title="Subir áudio">${ico('upload', 11)}</button>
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
          <button type="button" class="icon-btn" data-yt-prev="${f.id}" title="Prévia local">${ico('eerie', 12)}</button>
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
        <span class="mono-val">${state.activeTrackId === t.id ? 'NO AR' : ''}</span>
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
      { ico: 'eerie', lbl: snap.eerieActive ? `${snap.eerieRemaining}s` : 'Eerie', cls: snap.eerieActive ? 'on' : '', act: { type: 'eerie' } },
      { ico: 'blood', lbl: `Fome ${snap.hungerLevel}`, cls: snap.hungerLevel > 0 ? 'crimson' : '', act: { type: 'hunger_cycle' } },
      { ico: 'stop', lbl: 'Parar', cls: 'crimson', act: { type: 'panic' } },
      ...snap.snapshots.map(s => ({ ico: s.icon, lbl: s.label, cls: snap.activeSnap === s.id ? 'on' : '', act: { type: 'snap', id: s.id } })),
      ...snap.pads.map(p => ({ ico: p.icon, lbl: p.label, cls: p.playing ? 'crimson' : '', act: { type: 'pad', id: p.id } }))
    ];
    grid.innerHTML = items.map((it, idx) => `
      <button type="button" class="wdf-btn ${it.cls}" data-wdf="${idx}">
        ${ico(it.ico, 17)}<span>${esc(it.lbl)}</span>
      </button>
    `).join('');
    grid.querySelectorAll('[data-wdf]').forEach((b, i) => b.addEventListener('click', () => runDeckAction(items[i].act)));
  }

  function updateClock() {
    const m = ((state.clockMinutes % 1440) + 1440) % 1440;
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    const el = document.getElementById('clockDisplay');
    el.innerHTML = `${hh}<span class="clock-colon">:</span>${mm}`;
    el.classList.toggle('late', m >= 23 * 60 + 30 || m < 60);
  }

  function updateEerieUi() {
    document.body.classList.toggle('eerie-active', state.eerieActive);
    document.getElementById('btnEerie').classList.toggle('active-eerie', state.eerieActive);
    document.getElementById('eerieBadge').textContent = state.eerieActive ? `${state.eerieRemaining}s` : '40s';
    document.getElementById('eerieProgFill').style.width = state.eerieActive ? `${((40 - state.eerieRemaining) / 40) * 100}%` : '0%';
    document.getElementById('btnEerieCard').innerHTML = `${ico('eerie', 14)} <span>${state.eerieActive ? `Cancelar (${state.eerieRemaining}s)` : 'Cortar Agora'}</span>`;
  }

  /* ===== COMPACT MODE, INLINE EDITOR & JSON BACKUP ===== */
  function applyCompactMode(on) {
    state.compactMode = Boolean(on);
    document.body.classList.toggle('compact-mode', state.compactMode);
    const btn = document.getElementById('btnCompact');
    if (btn) btn.classList.toggle('active-compact', state.compactMode);
  }

  function toggleCompact() {
    applyCompactMode(!state.compactMode);
    saveState();
    showToast(state.compactMode ? 'Modo Meia-Tela ativado (Alt+C)' : 'Modo Estúdio Completo');
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(exportableState(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nocturne-fm-mesa-backup.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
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
        if (Array.isArray(data.snapshots) && data.snapshots.length) state.snapshots = data.snapshots;
        if (Array.isArray(data.pads) && data.pads.length) state.pads = data.pads.map((p, i) => Object.assign({}, DEFAULT_PADS[i] || {}, p));
        if (Array.isArray(data.ytFavorites)) state.ytFavorites = data.ytFavorites;
        if (typeof data.ytFadeSec === 'number') state.ytFadeSec = data.ytFadeSec;
        if (typeof data.compactMode === 'boolean') applyCompactMode(data.compactMode);
        saveState();
        renderSnapshots(); renderSoundboard(); renderYtFavs(); syncDeck();
        showToast('Backup da mesa restaurado com sucesso.');
      } catch {
        showToast('Arquivo JSON inválido.');
      }
    };
    inp.click();
  }

  function openEditor(kind, id) {
    const item = kind === 'snap' ? state.snapshots.find(x => x.id === id) : state.pads.find(x => x.id === id);
    if (!item) return;
    editCtx = { kind, id, icon: item.icon || 'blood', color: item.color || '#a81f31' };
    document.getElementById('editModalTitle').textContent = kind === 'snap' ? `Editar Estado · ${item.label}` : `Editar Pad · ${item.label}`;
    const body = document.getElementById('editModalBody');
    const favOpts = state.ytFavorites.map(f => `<option value="${esc(f.url)}">${esc(f.title)}</option>`).join('');
    body.innerHTML = `
      <div class="edit-field">
        <label>Nome</label>
        <input type="text" class="inp" id="edName" value="${esc(item.label)}" />
      </div>
      <div class="edit-field">
        <label>Ícone Linear</label>
        <div class="ico-picker" id="edIcoPicker">
          ${ICON_CHOICES.map(k => `<button type="button" class="ico-pick-btn ${editCtx.icon === k ? 'on' : ''}" data-ed-ico="${k}">${ico(k, 14)}</button>`).join('')}
        </div>
      </div>
      ${kind === 'snap' ? `
        <div class="edit-field">
          <label>Cor da Barra</label>
          <div class="swatch-row" id="edColorPicker">
            ${COLOR_CHOICES.map(c => `<button type="button" class="swatch-btn ${editCtx.color === c ? 'on' : ''}" style="background:${c}" data-ed-col="${c}"></button>`).join('')}
          </div>
        </div>
        <div class="edit-field">
          <label>Fome (0–5)</label>
          <input type="number" class="inp" id="edHunger" min="0" max="5" value="${Number(item.hunger ?? 0)}" />
        </div>
        <div class="edit-field">
          <label>URL do YouTube vinculada (opcional · auto-crossfade no Discord)</label>
          <input type="url" class="inp" id="edYtUrl" list="edYtFavList" value="${esc(item.ytUrl || '')}" placeholder="Cole URL ou escolha um favorito salvo" />
          <datalist id="edYtFavList">${favOpts}</datalist>
        </div>
        <button type="button" class="btn btn-sm" id="btnCaptureMix">Capturar Mix de Ambiências Atual neste Estado</button>
      ` : `
        <div class="edit-field">
          <label>Atalho Global (ex: Ctrl+Alt+1)</label>
          <input type="text" class="inp" id="edHotkey" value="${esc(item.hotkey || '')}" />
        </div>
      `}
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
        item.ambs = activeAmbs;
        showToast('Mix atual capturado!');
      });
    }
    document.getElementById('editBackdrop').hidden = false;
  }

  function closeEditor() {
    editCtx = null;
    document.getElementById('editBackdrop').hidden = true;
  }

  /* ===== ACTIONS ===== */
  async function setHunger(lvl) {
    state.hungerLevel = lvl;
    await engine.setHunger(lvl, state.hungerMode, state.hungerUrl);
    renderHunger();
    syncDeck();
  }

  async function setAmbience(id, vol) {
    const a = state.ambs.find(x => x.id === id);
    if (!a) return;
    a.volume = Math.max(0, Math.min(1, vol));
    if (a.proc) await engine.setProceduralAmbience(a.id, a.volume);
    else if (a.url) await engine.setCustomAmbience(a.id, a.url, a.volume);
    const strip = document.querySelector(`[data-amb-strip="${id}"]`);
    if (strip) {
      const on = a.volume > 0.01;
      const pct = Math.round(a.volume * 100);
      strip.classList.toggle('on', on);
      const val = strip.querySelector(`[data-amb-val="${id}"]`);
      if (val) val.textContent = `${pct}%`;
      const ledBtn = strip.querySelector(`[data-amb-toggle="${id}"] span:first-child`);
      if (ledBtn) ledBtn.textContent = on ? 'ON' : 'OFF';
      const fader = strip.querySelector(`[data-amb-vol="${id}"]`);
      if (fader) fader.value = a.volume;
      const bar = strip.querySelector(`[data-amb-meter="${id}"]`);
      if (bar) bar.style.height = `${pct}%`;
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

  async function applySnapshot(id) {
    const s = state.snapshots.find(x => x.id === id);
    if (!s) return;
    state.activeSnap = s.id;
    await setHunger(s.hunger ?? 0);
    for (const a of state.ambs) {
      await setAmbience(a.id, s.ambs && s.ambs[a.id] !== undefined ? s.ambs[a.id] : 0);
    }
    if (s.ytUrl && B.isDesktop) {
      streamYoutube(s.ytUrl, s.label);
    }
    renderSnapshots();
    syncDeck();
    showToast(`Estado ativo: ${s.label}`);
  }

  async function triggerPad(id) {
    const p = state.pads.find(x => x.id === id);
    if (!p) return;
    const keyEl = document.querySelector(`[data-pad="${id}"]`);
    if (keyEl) {
      keyEl.classList.remove('hit-pulse');
      void keyEl.offsetWidth;
      keyEl.classList.add('hit-pulse');
    }
    await engine.triggerPad(p);
    syncDeck();
  }

  async function toggleDuck() {
    state.ducking = !state.ducking;
    await engine.setDucking(state.ducking);
    document.getElementById('btnDuck').classList.toggle('active-duck', state.ducking);
    syncDeck();
  }

  async function toggleEerie() {
    await engine.toggleEerie(state.eerieMode, state.eerieUrl);
  }

  function panicStop() {
    engine.stopAll();
    B.clearPcm();
    B.discord.stopYt(400);
    state.playingPads.clear();
    state.activeSnap = null;
    state.hungerLevel = 0;
    state.eerieActive = false;
    state.ambs.forEach(a => { a.volume = 0; });
    document.getElementById('btnPlayPause').innerHTML = ico('play', 13);
    renderHunger();
    renderSnapshots();
    renderMixer();
    renderSoundboard();
    updateEerieUi();
    syncDeck();
    showToast('Todo o áudio foi silenciado.');
  }

  function runDeckAction(act) {
    if (!act) return;
    if (act.type === 'duck') toggleDuck();
    else if (act.type === 'eerie') toggleEerie();
    else if (act.type === 'hunger_cycle') setHunger((state.hungerLevel + 1) % 6);
    else if (act.type === 'panic') panicStop();
    else if (act.type === 'snap') applySnapshot(act.id);
    else if (act.type === 'pad') triggerPad(act.id);
  }

  /* ===== COMMAND PALETTE (CTRL+K) ===== */
  function buildCommands() {
    return [
      { label: 'Ir para Estúdio (Mesa DAW Bento)', cat: 'Navegação', ico: 'sound', run: () => switchTab('studio') },
      { label: 'Abrir Escudo Vivo V5 (Regras & 11 Disciplinas)', cat: 'Grimório', ico: 'shield', run: () => switchTab('escudo') },
      { label: 'Abrir Micro-Gatilhos de Improviso V5', cat: 'Grimório', ico: 'bolt', run: () => switchTab('gatilhos') },
      { label: 'Abrir Fábrica de Artefatos Diegéticos', cat: 'Grimório', ico: 'file', run: () => switchTab('fabrica') },
      { label: 'Abrir Mapa de Relações Sandbox', cat: 'Grimório', ico: 'map', run: () => switchTab('mapa') },
      { label: 'Alternar Modo Meia-Tela (Alt+C)', cat: 'Layout', ico: 'sound', run: toggleCompact },
      { label: 'Exportar Backup da Mesa (.json sem token)', cat: 'Backup', ico: 'upload', run: exportBackup },
      { label: 'Importar Backup da Mesa (.json)', cat: 'Backup', ico: 'file', run: importBackup },
      { label: 'Alternar Duck -12dB (Narrar)', cat: 'Ação', ico: 'mic', run: toggleDuck },
      { label: 'Acionar / Cancelar Corte Eerie (40s)', cat: 'Ação', ico: 'eerie', run: toggleEerie },
      { label: 'Parar Todo o Áudio (Pânico)', cat: 'Ação', ico: 'stop', run: panicStop },
      { label: 'Abrir / Fechar Mini-Deck 4×4', cat: 'Ação', ico: 'sound', run: () => document.getElementById('btnMiniDeck').click() },
      ...[0, 1, 2, 3, 4, 5].map(n => ({ label: `Definir Fome Acusmática ${n}`, cat: 'Fome', ico: 'blood', run: () => setHunger(n) })),
      ...state.snapshots.map(s => ({ label: `Estado Emocional: ${s.label}`, cat: 'Cena', ico: s.icon, run: () => applySnapshot(s.id) })),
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

  /* ===== DUAL VISUALIZER (WAVE / SPEC + EERIE FLATLINE) ===== */
  function startVisualizer() {
    const canvas = document.getElementById('vizCanvas');
    const ctx = canvas.getContext('2d');
    const freqBuf = new Uint8Array(64);
    let silentFrames = 0;
    let lastIdle = 0;

    function draw(ts) {
      requestAnimationFrame(draw);
      const w = canvas.width, h = canvas.height, mid = h / 2;
      const lv = engine.getVuLevel();
      const wave = engine.getWaveformData();
      const active = Boolean(wave && lv > 0.005 && !state.eerieActive);

      if (!active) {
        silentFrames++;
        if (silentFrames > 18 && ts - lastIdle < 150) return;
        lastIdle = ts;
      } else {
        silentFrames = 0;
      }

      // Atualiza leve pulso nos canais ativos do mixer vertical
      if (ts % 2 < 1) {
        state.ambs.forEach((a, idx) => {
          const bar = document.querySelector(`[data-amb-meter="${a.id}"]`);
          if (!bar) return;
          if (a.volume <= 0.01 || state.eerieActive) { bar.style.height = '0%'; return; }
          const jitter = 0.85 + 0.15 * Math.sin(ts * 0.006 + idx * 1.9);
          bar.style.height = `${Math.min(100, Math.round(a.volume * 100 * jitter))}%`;
        });
      }

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();

      if (state.eerieActive) {
        ctx.strokeStyle = 'rgba(215,170,107,0.48)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();
        const a = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(ts * 0.005));
        ctx.fillStyle = `rgba(215,170,107,${a.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(w / 2, mid, 2.4, 0, Math.PI * 2); ctx.fill();
        return;
      }

      if (!active) {
        ctx.strokeStyle = state.hungerLevel >= 4 ? 'rgba(209,38,60,0.52)' : 'rgba(146,141,131,0.34)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();
        return;
      }

      const strokeCol = state.hungerLevel >= 4 ? '#d1263c' : '#d7aa6b';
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
    document.getElementById('runtimeBadge').textContent = `V5 STUDIO · ${B.runtimeLabel.toUpperCase()}`;

    engine = new window.NocturneAudioEngine({
      onTrackProgress: (cur, dur) => {
        document.getElementById('rngSeek').value = dur ? Math.round((cur / dur) * 1000) : 0;
        document.getElementById('dockTime').textContent = `${fmtSec(cur)}/${fmtSec(dur)}`;
      },
      onTrackEnded: () => { document.getElementById('btnPlayPause').innerHTML = ico('play', 13); },
      onEerieTick: (rem, active) => {
        state.eerieRemaining = rem;
        state.eerieActive = active;
        updateEerieUi();
        syncDeck();
      },
      onPadStateChange: (padId, playing) => {
        if (playing) state.playingPads.add(padId);
        else state.playingPads.delete(padId);
        const el = document.querySelector(`[data-pad="${padId}"]`);
        if (el) el.classList.toggle('playing', playing);
        syncDeck();
      }
    });

    const cfg = await B.getConfig();
    if (Array.isArray(cfg.snapshots) && cfg.snapshots.length) state.snapshots = cfg.snapshots;
    if (Array.isArray(cfg.pads) && cfg.pads.length) state.pads = cfg.pads.map((p, i) => Object.assign({}, DEFAULT_PADS[i] || {}, p));
    if (Array.isArray(cfg.ytFavorites)) state.ytFavorites = cfg.ytFavorites;
    if (typeof cfg.ytFadeSec === 'number') {
      state.ytFadeSec = cfg.ytFadeSec;
      document.getElementById('rngYtFade').value = state.ytFadeSec;
      document.getElementById('lblYtFade').textContent = `${state.ytFadeSec.toFixed(1)}s`;
    }
    if (cfg.compactMode) applyCompactMode(true);
    if (cfg.botToken) document.getElementById('inpBotToken').value = cfg.botToken;

    // Navigation
    document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    document.getElementById('btnQuickDiscord').addEventListener('click', () => switchTab('discord'));
    document.getElementById('btnCompact').addEventListener('click', toggleCompact);
    document.getElementById('btnExportBackup').addEventListener('click', exportBackup);
    document.getElementById('btnImportBackup').addEventListener('click', importBackup);

    // Inline Editor Modal
    document.getElementById('btnCloseEdit').addEventListener('click', closeEditor);
    document.getElementById('btnCancelEdit').addEventListener('click', closeEditor);
    document.getElementById('editBackdrop').addEventListener('click', (e) => { if (e.target.id === 'editBackdrop') closeEditor(); });
    document.getElementById('btnSaveEdit').addEventListener('click', () => {
      if (!editCtx) return;
      const name = (document.getElementById('edName').value || '').trim();
      if (editCtx.kind === 'snap') {
        const s = state.snapshots.find(x => x.id === editCtx.id);
        if (s) {
          if (name) s.label = name;
          s.icon = editCtx.icon;
          s.color = editCtx.color;
          s.hunger = Math.max(0, Math.min(5, Number(document.getElementById('edHunger').value) || 0));
          s.ytUrl = (document.getElementById('edYtUrl').value || '').trim();
        }
        saveState(); renderSnapshots(); syncDeck(); showToast('Estado atualizado.');
      } else {
        const p = state.pads.find(x => x.id === editCtx.id);
        if (p) {
          if (name) p.label = name;
          p.icon = editCtx.icon;
          p.hotkey = (document.getElementById('edHotkey').value || '').trim();
        }
        saveState(); renderSoundboard(); syncDeck(); showToast('Pad atualizado.');
      }
      closeEditor();
    });
    document.getElementById('btnDeleteEdit').addEventListener('click', () => {
      if (!editCtx) return;
      if (editCtx.kind === 'snap') {
        state.snapshots = state.snapshots.filter(x => x.id !== editCtx.id);
        saveState(); renderSnapshots(); syncDeck(); showToast('Estado excluído.');
      } else {
        state.pads = state.pads.filter(x => x.id !== editCtx.id);
        saveState(); renderSoundboard(); syncDeck(); showToast('Pad excluído.');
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

    // Global Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); return; }
      if (e.key === 'Escape' && !document.getElementById('editBackdrop').hidden) { closeEditor(); return; }
      if (e.altKey && !e.ctrlKey) {
        if (e.key.toLowerCase() === 'c') { e.preventDefault(); toggleCompact(); return; }
        const map = { '0': 'studio', '1': 'escudo', '2': 'gatilhos', '3': 'fabrica', '4': 'mapa' };
        if (map[e.key]) { e.preventDefault(); switchTab(map[e.key]); }
      }
    });

    // Topbar actions
    document.getElementById('btnDuck').addEventListener('click', toggleDuck);
    document.getElementById('btnEerie').addEventListener('click', toggleEerie);
    document.getElementById('btnEerieCard').addEventListener('click', toggleEerie);
    document.getElementById('btnPanicStop').addEventListener('click', panicStop);
    document.getElementById('btnMonitor').addEventListener('click', () => {
      state.monitor = !state.monitor;
      engine.setLocalMonitor(state.monitor);
      document.getElementById('btnMonitor').classList.toggle('active-mon', state.monitor);
    });
    document.getElementById('btnMiniDeck').addEventListener('click', async () => {
      if (B.isDesktop) {
        const opened = await B.deck.toggle();
        document.getElementById('btnMiniDeck').classList.toggle('active-deck', Boolean(opened));
        setTimeout(syncDeck, 250);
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

    // Hunger controls
    document.querySelectorAll('[data-h-top]').forEach(b => b.addEventListener('click', () => setHunger(Number(b.dataset.hTop))));
    document.getElementById('hungerBarBtns').addEventListener('click', (e) => {
      const b = e.target.closest('[data-h-set]');
      if (b) setHunger(Number(b.dataset.hSet));
    });
    document.getElementById('hungerModeSeg').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-hm]');
      if (!b) return;
      state.hungerMode = b.dataset.hm;
      await engine.setHunger(state.hungerLevel, state.hungerMode, state.hungerUrl);
      document.querySelectorAll('#hungerModeSeg button').forEach(x => x.classList.toggle('active', x === b));
      saveState();
    });
    document.getElementById('eerieModeSeg').addEventListener('click', (e) => {
      const b = e.target.closest('[data-em]');
      if (!b) return;
      state.eerieMode = b.dataset.em;
      document.querySelectorAll('#eerieModeSeg button').forEach(x => x.classList.toggle('active', x === b));
      saveState();
    });
    document.getElementById('btnUploadHunger').addEventListener('click', async () => {
      const f = (await pickLocalAudio(false))[0];
      if (!f) return;
      state.hungerUrl = f.url;
      state.hungerFileName = f.name;
      await engine.setHunger(state.hungerLevel, state.hungerMode, state.hungerUrl);
      document.getElementById('hungerFileLbl').textContent = f.name;
    });
    document.getElementById('btnClearHunger').addEventListener('click', async () => {
      state.hungerUrl = null;
      state.hungerFileName = '';
      await engine.setHunger(state.hungerLevel, state.hungerMode, null);
      document.getElementById('hungerFileLbl').textContent = 'Subir pulso de Fome (opcional)';
    });
    document.getElementById('btnUploadEerie').addEventListener('click', async () => {
      const f = (await pickLocalAudio(false))[0];
      if (!f) return;
      state.eerieUrl = f.url;
      state.eerieFileName = f.name;
      document.getElementById('eerieFileLbl').textContent = f.name;
    });
    document.getElementById('btnClearEerie').addEventListener('click', () => {
      state.eerieUrl = null;
      state.eerieFileName = '';
      document.getElementById('eerieFileLbl').textContent = 'Subir áudio Eerie';
    });

    // Snapshots
    document.getElementById('snapGrid').addEventListener('click', (e) => {
      const ed = e.target.closest('[data-edit-snap]');
      if (ed) { e.stopPropagation(); openEditor('snap', ed.dataset.editSnap); return; }
      const c = e.target.closest('[data-snap]');
      if (c) applySnapshot(c.dataset.snap);
    });
    document.getElementById('btnAddSnapshot').addEventListener('click', () => {
      const n = state.snapshots.length + 1;
      const activeAmbs = {};
      state.ambs.forEach(a => { if (a.volume > 0.01) activeAmbs[a.id] = a.volume; });
      const created = { id: `s_${Date.now()}`, icon: 'blood', label: `Estado ${n}`, color: '#a81f31', hunger: state.hungerLevel, ambs: activeAmbs, ytUrl: '' };
      state.snapshots.push(created);
      saveState(); renderSnapshots(); syncDeck(); openEditor('snap', created.id);
    });

    // Vertical Ambience Mixer
    document.getElementById('ambMixer').addEventListener('input', (e) => {
      if (e.target.dataset.ambVol) setAmbience(e.target.dataset.ambVol, Number(e.target.value));
    });
    document.getElementById('ambMixer').addEventListener('click', (e) => {
      const t = e.target.closest('[data-amb-toggle]');
      if (!t) return;
      const a = state.ambs.find(x => x.id === t.dataset.ambToggle);
      if (a) setAmbience(a.id, a.volume > 0.01 ? 0 : 0.48);
    });
    document.getElementById('btnUploadAmb').addEventListener('click', async () => {
      const files = await pickLocalAudio(true);
      for (const f of files) {
        const id = `amb_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
        state.ambs.push({ id, icon: 'file', label: f.name.replace(/\.[^.]+$/, '').slice(0, 12), proc: false, url: f.url, volume: 0.5 });
        await engine.setCustomAmbience(id, f.url, 0.5);
      }
      if (files.length) { renderMixer(); showToast(`${files.length} camada(s) adicionada(s) ao mixer`); }
    });

    // Soundboard Pads
    document.getElementById('soundboardGrid').addEventListener('click', async (e) => {
      const ed = e.target.closest('[data-edit-pad]');
      if (ed) { e.stopPropagation(); openEditor('pad', ed.dataset.editPad); return; }
      const hk = e.target.closest('[data-pad-hk]');
      if (hk) {
        e.stopPropagation();
        openEditor('pad', hk.dataset.padHk);
        return;
      }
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
        const f = (await pickLocalAudio(false))[0];
        if (p && f) { p.url = f.url; p.fileName = f.name; p.label = f.name.replace(/\.[^.]+$/, '').slice(0, 14); saveState(); renderSoundboard(); syncDeck(); }
        return;
      }
      if (e.target.matches('input')) return;
      const card = e.target.closest('[data-pad]');
      if (card) triggerPad(card.dataset.pad);
    });
    document.getElementById('soundboardGrid').addEventListener('input', (e) => {
      if (e.target.dataset.padVol) {
        const p = state.pads.find(x => x.id === e.target.dataset.padVol);
        if (p) p.volume = Number(e.target.value);
      }
    });
    document.getElementById('btnAddPad').addEventListener('click', () => {
      const n = state.pads.length + 1;
      const created = { id: `pad_${Date.now()}`, icon: 'sound', label: `Pad ${n}`, synth: 'knock', loop: false, volume: 0.9, hotkey: '', url: null, fileName: '' };
      state.pads.push(created);
      saveState(); renderSoundboard(); syncDeck(); openEditor('pad', created.id);
    });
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
      const files = await pickLocalAudio(true);
      files.forEach(f => state.tracks.push({ id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, name: f.name, url: f.url }));
      if (files.length) { renderTracks(); showToast(`${files.length} faixa(s) pronta(s)`); }
    });
    document.getElementById('trackList').addEventListener('click', async (e) => {
      const pl = e.target.closest('[data-tr-play]');
      if (pl) {
        const t = state.tracks.find(x => x.id === pl.dataset.trPlay);
        if (t) {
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
        renderTracks();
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
    document.querySelectorAll('[data-popout]').forEach(b => b.addEventListener('click', () => B.openAuxTool(b.dataset.popout)));
    document.querySelectorAll('[data-reload-tool]').forEach(b => b.addEventListener('click', () => {
      const f = document.querySelector(`#tab-${b.dataset.reloadTool} .tool-frame`);
      if (f) f.setAttribute('src', f.dataset.src);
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
    B.onHotkey((act) => {
      if (act === 'duck') toggleDuck();
      else if (act === 'eerie') toggleEerie();
      else if (act === 'hunger') setHunger((state.hungerLevel + 1) % 6);
      else if (act === 'panic') panicStop();
      else if (act === 'deck') document.getElementById('btnMiniDeck').click();
      else if (act.startsWith('pad:')) triggerPad(act.slice(4));
    });

    const hkMap = {
      duck: 'Ctrl+Alt+D', eerie: 'Ctrl+Alt+E', hunger: 'Ctrl+Alt+H',
      panic: 'Ctrl+Alt+S', deck: 'Ctrl+Alt+M'
    };
    state.pads.forEach(p => { if (p.hotkey) hkMap[`pad:${p.id}`] = p.hotkey; });
    B.registerHotkeys(hkMap);

    renderHunger();
    renderSnapshots();
    renderMixer();
    renderSoundboard();
    renderTracks();
    renderYtFavs();
    renderDiscord(await B.discord.status());
    updateClock();
    updateEerieUi();
    syncDeck();
    startVisualizer();
  }

  init();
})();
