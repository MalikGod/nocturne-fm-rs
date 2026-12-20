(() => {
  'use strict';

  const B = window.NocturneBridge;
  const ICONS = {
    mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/>',
    eerie: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
    blood: '<path d="M12 2.5C12 2.5 5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5z"/>',
    stop: '<rect x="5.5" y="5.5" width="13" height="13" rx="1.5" fill="currentColor" stroke="none"/>',
    pillar: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-8M12 21v-8M15 21v-8"/>',
    city: '<rect x="3" y="8" width="6" height="13"/><rect x="11" y="4" width="6" height="17"/><rect x="17" y="11" width="4" height="10"/>',
    radar: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1.2" fill="currentColor"/>',
    door: '<rect x="5" y="3" width="14" height="18" rx="1"/><circle cx="15" cy="12" r="1" fill="currentColor"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/>',
    crow: '<path d="M20 7l-4 1-4 4-6 1-3 4 5-1 3 3 4-4 2-4 3-4z"/>',
    radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8l9-5"/><circle cx="8.5" cy="14" r="2"/>',
    pulse: '<polyline points="2 12 6 12 9 5 13 19 16 10 18 12 22 12"/>',
    crosshair: '<circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/>',
    glass: '<polygon points="12 3 4 9 7 21 17 21 20 9"/><polyline points="12 3 10 12 15 15 17 21"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>',
    sound: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>'
  };

  let pinned = true;
  let state = {
    ducking: false, eerieActive: false, eerieRemaining: 0, hungerLevel: 0, activeSnap: null,
    snapshots: [
      { id: 's_elisio', icon: 'pillar', label: 'Elísio' },
      { id: 's_rua', icon: 'city', label: 'Rua' },
      { id: 's_si', icon: 'radar', label: 'Radar SI' },
      { id: 's_caca', icon: 'blood', label: 'Caça' }
    ],
    pads: [
      { id: 'pad1', icon: 'door', label: 'Batida', hotkey: '1', playing: false },
      { id: 'pad2', icon: 'phone', label: 'Celular', hotkey: '2', playing: false },
      { id: 'pad3', icon: 'crow', label: 'Corvos', hotkey: '3', playing: false },
      { id: 'pad4', icon: 'radio', label: 'Glitch', hotkey: '4', playing: false },
      { id: 'pad5', icon: 'pulse', label: 'Pulso', hotkey: '5', playing: false },
      { id: 'pad6', icon: 'crosshair', label: 'Disparo', hotkey: '6', playing: false },
      { id: 'pad7', icon: 'glass', label: 'Vidro', hotkey: '7', playing: false },
      { id: 'pad8', icon: 'bell', label: 'Meia-Noite', hotkey: '8', playing: false }
    ]
  };

  function svg(k) { return `<svg class="ico" viewBox="0 0 24 24">${ICONS[k] || ICONS.sound}</svg>`; }

  function render() {
    const grid = document.getElementById('deckGrid');
    const items = [
      { ico: 'mic', lbl: 'Duck', hk: 'D', cls: state.ducking ? 'active' : '', act: { type: 'duck' } },
      { ico: 'eerie', lbl: state.eerieActive ? `${state.eerieRemaining}s` : 'Eerie', hk: 'E', cls: state.eerieActive ? 'active' : '', act: { type: 'eerie' } },
      { ico: 'blood', lbl: `Fome ${state.hungerLevel}`, hk: 'H', cls: state.hungerLevel > 0 ? 'danger' : '', act: { type: 'hunger_cycle' } },
      { ico: 'stop', lbl: 'Parar', hk: 'S', cls: 'danger', act: { type: 'panic' } },
      ...(state.snapshots || []).slice(0, 4).map(s => ({ ico: s.icon, lbl: s.label, hk: '', cls: state.activeSnap === s.id ? 'active' : '', act: { type: 'snap', id: s.id } })),
      ...(state.pads || []).slice(0, 8).map(p => ({ ico: p.icon, lbl: p.label, hk: String(p.hotkey || '').replace('Ctrl+Alt+', ''), cls: p.playing ? 'danger' : '', act: { type: 'pad', id: p.id } }))
    ];
    grid.innerHTML = items.map((it, i) => `
      <button type="button" class="key ${it.cls}" data-k="${i}">
        ${it.hk ? `<span class="k-hk">${it.hk}</span>` : ''}
        <span class="k-led"></span>
        ${svg(it.ico)}
        <span class="k-lbl">${it.lbl}</span>
      </button>
    `).join('');
    grid.querySelectorAll('[data-k]').forEach((b, i) => b.addEventListener('click', () => B.deck.sendAction(items[i].act)));
  }

  document.getElementById('btnPin').addEventListener('click', () => {
    pinned = !pinned;
    document.getElementById('btnPin').classList.toggle('on', pinned);
    B.deck.setPin(pinned);
  });
  document.getElementById('btnClose').addEventListener('click', () => window.close());

  B.deck.onState((next) => { if (next && next.pads) { state = Object.assign({}, state, next); render(); } });
  B.deck.getState().then((st) => { if (st && st.pads) { state = Object.assign({}, state, st); render(); } });
  render();
})();
