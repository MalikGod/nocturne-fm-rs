(() => {
  'use strict';

  const B = window.NocturneBridge;
  const ICONS = {
    sound: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/>',
    stop: '<rect x="5.5" y="5.5" width="13" height="13" rx="1.5" fill="currentColor" stroke="none"/>',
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
    radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l9-5"/><circle cx="8.5" cy="14" r="2"/>',
    pulse: '<polyline points="2 12 6 12 9 5 13 19 16 10 18 12 22 12"/>',
    heart: '<path d="M12 20.5s-7.5-4.6-9-9.2A5 5 0 0 1 12 6.8a5 5 0 0 1 9 4.5c-1.5 4.6-9 9.2-9 9.2z"/>',
    blood: '<path d="M12 2.5C12 2.5 5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5z"/>',
    skull: '<path d="M12 3a7 7 0 0 0-7 7c0 2.4 1.2 4.3 3 5.4V19h8v-3.6c1.8-1.1 3-3 3-5.4a7 7 0 0 0-7-7z"/><circle cx="9.5" cy="10.5" r="1.2"/><circle cx="14.5" cy="10.5" r="1.2"/>',
    dagger: '<path d="M19 5l-9 9M14 4l6 6M9 13l-5 6 6-5"/>',
    crosshair: '<circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/>',
    shield: '<path d="M12 2.5L4.5 6v5.5c0 5 3.3 8.8 7.5 10 4.2-1.2 7.5-5 7.5-10V6L12 2.5z"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
    glass: '<polygon points="12 3 4 9 7 21 17 21 20 9"/><polyline points="12 3 10 12 15 15 17 21"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>',
    car: '<path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/>',
    crowd: '<circle cx="9" cy="8" r="2.5"/><path d="M4 19c0-3 2.2-5 5-5s5 2 5 5"/><circle cx="16.5" cy="9" r="2"/><path d="M15.5 14.3c2.4.4 4.5 2 4.5 4.7"/>',
    water: '<path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
    clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
    key: '<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H21M17 12v3M20 12v2.5"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><line x1="8" y1="7" x2="16" y2="7"/>',
    radar: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1.2" fill="currentColor"/>'
  };

  let pinned = true;
  let state = { ducking: false, activePreset: null, presets: [], pads: [] };

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function svg(k) { return `<svg class="ico" viewBox="0 0 24 24">${ICONS[k] || ICONS.sound}</svg>`; }

  function render() {
    const grid = document.getElementById('deckGrid');
    const items = [
      { ico: 'mic', lbl: 'Duck', hk: 'D', cls: state.ducking ? 'active' : '', act: { type: 'duck' } },
      { ico: 'stop', lbl: 'Parar', hk: 'S', cls: 'danger', act: { type: 'panic' } },
      ...(state.presets || []).slice(0, 6).map(p => ({
        ico: p.icon, lbl: p.label, hk: 'P', cls: state.activePreset === p.id ? 'active' : '', act: { type: 'preset', id: p.id }
      })),
      ...(state.pads || []).slice(0, 14).map(p => ({
        ico: p.icon, lbl: p.label,
        hk: String(p.hotkey || '').replace(/Ctrl\+Shift\+/i, '').replace(/CommandOrControl\+Shift\+/i, ''),
        cls: p.playing ? 'danger' : '', act: { type: 'pad', id: p.id }
      }))
    ].slice(0, 16);

    while (items.length < 16) {
      items.push({ empty: true, lbl: 'Vazio' });
    }

    grid.innerHTML = items.map((it, i) => it.empty ? `
      <div class="key empty"><span class="k-lbl">—</span></div>
    ` : `
      <button type="button" class="key ${it.cls}" data-k="${i}">
        ${it.hk ? `<span class="k-hk">${esc(it.hk)}</span>` : ''}
        <span class="k-led"></span>
        ${svg(it.ico)}
        <span class="k-lbl">${esc(it.lbl)}</span>
      </button>
    `).join('');

    grid.querySelectorAll('[data-k]').forEach((b) => {
      const idx = Number(b.dataset.k);
      b.addEventListener('click', () => {
        if (items[idx]?.act) B.deck.sendAction(items[idx].act);
      });
    });
  }

  document.getElementById('btnPin').addEventListener('click', () => {
    pinned = !pinned;
    document.getElementById('btnPin').classList.toggle('on', pinned);
    B.deck.setPin(pinned);
  });

  document.getElementById('btnClose').addEventListener('click', () => {
    try {
      if (window.__TAURI__?.window?.getCurrentWindow) {
        window.__TAURI__.window.getCurrentWindow().close();
        return;
      }
    } catch (_) {}
    window.close();
  });

  B.deck.onState((next) => {
    if (next && typeof next === 'object') {
      state = Object.assign({}, state, next);
      render();
    }
  });
  B.deck.getState().then((st) => {
    if (st && typeof st === 'object') {
      state = Object.assign({}, state, st);
      render();
    }
  });
  render();
})();
