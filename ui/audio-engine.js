(() => {
  'use strict';

  const HUNGER_FREQS = [20000, 12500, 7200, 3400, 1650, 780];

  class NocturneAudioEngine {
    constructor(opts = {}) {
      this.workletUrl = opts.workletUrl || 'pcm-capture-worklet.js';
      this.onTrackProgress = opts.onTrackProgress || (() => {});
      this.onTrackEnded = opts.onTrackEnded || (() => {});
      this.onEerieTick = opts.onEerieTick || (() => {});
      this.onPadStateChange = opts.onPadStateChange || (() => {});
      this.onError = opts.onError || (() => {});

      this.ctx = null;
      this.initialized = false;
      this.localMonitor = true;
      this.masterVolume = 0.85;
      this.musicVolume = 0.85;
      this.ambMasterVolume = 0.75;
      this.sfxMasterVolume = 0.9;
      this.webviewVolume = 0.85;
      this.crossfadeSec = 2.5;

      this.ducking = false;
      this.eerieActive = false;
      this.eerieRemaining = 0;
      this.eerieMode = 'procedural'; // 'silence' | 'procedural' | 'upload'
      this.eerieTimer = null;

      this.hungerLevel = 0;
      this.hungerMode = 'dsp'; // 'dsp' | 'upload' | 'both'
      this.hungerDspTimer = null;

      // Decks A/B para crossfade real
      this.decks = [null, null];
      this.activeDeck = 0;
      this.currentTrack = null;
      this.isPlaying = false;
      this.loopTrack = true;

      // Camadas customizadas
      this.procAmbNodes = new Map(); // id -> { gainNode, stopFn, volume }
      this.customAmbPlayers = new Map(); // id -> { audio, src, gain, volume }
      this.padPlayers = new Map(); // id -> { audio, src, gain, playing, loop }
      this.hungerAudio = null;
      this.eerieAudio = null;

      // Anel de reprodução da Webview
      this.wvNextTime = 0;
      this.wvRingNode = null;
      this.wvRingWorkletUrl = opts.wvRingWorkletUrl || 'webview-ring-worklet.js';

      // Transporte estilo Kenku: 'stable' (1 s) | 'balanced' (200 ms) | 'lowlatency' (20 ms)
      this.streamMode = opts.streamMode || 'stable';
      this.pcmSocket = null;
      this.tabStream = null;
      this.tabSource = null;
    }

    async ensureContext() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC({ sampleRate: 48000, latencyHint: 'playback' });
        this._buildGraph();
        await this._attachWebviewRing();
        if (window.nocturne && window.nocturne.isElectron) {
          await this._attachDiscordCapture();
        }
      }
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      this.initialized = true;
      return this.ctx;
    }

    async _attachWebviewRing() {
      if (!this.ctx || !this.ctx.audioWorklet) return;
      try {
        await this.ctx.audioWorklet.addModule(this.wvRingWorkletUrl);
        this.wvRingNode = new AudioWorkletNode(this.ctx, 'webview-ring-processor', {
          numberOfInputs: 0,
          numberOfOutputs: 1,
          outputChannelCount: [2]
        });
        this.wvRingNode.connect(this.webviewBus);
      } catch (_) {
        this.wvRingNode = null;
      }
    }

    _buildGraph() {
      const ctx = this.ctx;

      // Filtros e ganhos centrais
      this.hungerFilter = ctx.createBiquadFilter();
      this.hungerFilter.type = 'lowpass';
      this.hungerFilter.frequency.value = HUNGER_FREQS[this.hungerLevel];
      this.hungerFilter.Q.value = 0.8;

      this.duckGain = ctx.createGain();
      this.duckGain.gain.value = 1.0;

      this.eerieGateGain = ctx.createGain();
      this.eerieGateGain.gain.value = 1.0;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.masterVolume;

      this.localMonitorGain = ctx.createGain();
      this.localMonitorGain.gain.value = this.localMonitor ? 1.0 : 0.0;

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.vuData = new Uint8Array(this.analyser.frequencyBinCount);

      // Sub-barramentos
      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = this.musicVolume;

      this.webviewBus = ctx.createGain();
      this.webviewBus.gain.value = this.webviewVolume;

      this.ambienceBus = ctx.createGain();
      this.ambienceBus.gain.value = this.ambMasterVolume;

      this.sfxBus = ctx.createGain();
      this.sfxBus.gain.value = this.sfxMasterVolume;

      this.hungerLayerBus = ctx.createGain();
      this.hungerLayerBus.gain.value = 0.7;

      this.eerieLayerBus = ctx.createGain();
      this.eerieLayerBus.gain.value = 0.85;

      // Roteamento:
      // Música + Webview passam pelo filtro passa-baixa de Fome -> Duck -> Corte Eerie -> Master
      this.musicBus.connect(this.hungerFilter);
      this.webviewBus.connect(this.hungerFilter);
      this.hungerFilter.connect(this.duckGain);

      // Ambiências passam por Duck -> Corte Eerie -> Master
      this.ambienceBus.connect(this.duckGain);
      this.duckGain.connect(this.eerieGateGain);
      this.eerieGateGain.connect(this.masterGain);

      // SFX, Camada Fome e Camada Eerie vão direto ao Master (SFX nunca trava com Corte Eerie)
      this.sfxBus.connect(this.masterGain);
      this.hungerLayerBus.connect(this.masterGain);
      this.eerieLayerBus.connect(this.masterGain);

      // Master -> Analyser + Monitor Local
      this.masterGain.connect(this.analyser);
      this.masterGain.connect(this.localMonitorGain);
      this.localMonitorGain.connect(ctx.destination);

      // Inicializa os 2 decks de música (A/B)
      this.decks = [0, 1].map(() => {
        const audio = new Audio();
        audio.crossOrigin = 'anonymous';
        audio.preload = 'auto';
        const src = ctx.createMediaElementSource(audio);
        const gain = ctx.createGain();
        gain.gain.value = 0;
        src.connect(gain);
        gain.connect(this.musicBus);
        return { audio, src, gain };
      });

      this.decks.forEach((dk, idx) => {
        dk.audio.addEventListener('timeupdate', () => {
          if (idx === this.activeDeck && dk.audio.duration) {
            this.onTrackProgress(dk.audio.currentTime, dk.audio.duration);
          }
        });
        dk.audio.addEventListener('ended', () => {
          if (idx === this.activeDeck && !this.loopTrack) {
            this.isPlaying = false;
            this.onTrackEnded();
          }
        });
      });

      this._startHungerPulseLoop();
    }

    async _attachDiscordCapture() {
      const ctx = this.ctx;
      await this._openPcmSocket();
      try {
        await ctx.audioWorklet.addModule(this.workletUrl);
        this.captureNode = new AudioWorkletNode(ctx, 'pcm-capture-processor', {
          numberOfInputs: 1,
          numberOfOutputs: 0,
          channelCount: 2,
          processorOptions: { chunkFrames: this._chunkFramesFor(this.streamMode) }
        });
        this.captureNode.port.onmessage = ev => this._sendPcm(ev.data);
        this.masterGain.connect(this.captureNode);
      } catch (_) {
        // Fallback seguro caso file:// bloqueie AudioWorklet em algum sistema
        const proc = ctx.createScriptProcessor(2048, 2, 2);
        const silentGain = ctx.createGain();
        silentGain.gain.value = 0;
        proc.onaudioprocess = ev => {
          if (!window.nocturne?.sendAudioChunk) return;
          const L = ev.inputBuffer.getChannelData(0);
          const R = ev.inputBuffer.numberOfChannels > 1 ? ev.inputBuffer.getChannelData(1) : L;
          const pcm = new Int16Array(L.length * 2);
          for (let i = 0; i < L.length; i++) {
            const sl = Math.max(-1, Math.min(1, L[i]));
            const sr = Math.max(-1, Math.min(1, R[i]));
            pcm[i * 2] = sl < 0 ? (sl * 32768) | 0 : (sl * 32767) | 0;
            pcm[i * 2 + 1] = sr < 0 ? (sr * 32768) | 0 : (sr * 32767) | 0;
          }
          window.nocturne.sendAudioChunk && this._sendPcm(pcm.buffer);
        };
        this.masterGain.connect(proc);
        proc.connect(silentGain);
        silentGain.connect(ctx.destination);
      }
    }

    /* ===== TRANSPORTE PCM (WEBSOCKET BINÁRIO LOCAL, ESTILO KENKU) ===== */
    _chunkFramesFor(mode) {
      return mode === 'lowlatency' ? 1 : (mode === 'balanced' ? 10 : 50);
    }

    async _openPcmSocket() {
      const port = window.__TAURI__?.core
        ? await window.__TAURI__.core.invoke('get_pcm_ws_port').catch(() => 0)
        : (window.nocturne?.getAudioWsPort ? await window.nocturne.getAudioWsPort().catch(() => 0) : 0);
      if (!port) return;
      try {
        const ws = new WebSocket(`ws://127.0.0.1:${port}`);
        ws.binaryType = 'arraybuffer';
        ws.addEventListener('close', () => {
          if (this.pcmSocket === ws) this.pcmSocket = null;
          setTimeout(() => { if (!this.pcmSocket) this._openPcmSocket(); }, 1000);
        });
        this.pcmSocket = ws;
      } catch (_) {
        this.pcmSocket = null;
      }
    }

    _sendPcm(buf) {
      const ws = this.pcmSocket;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(buf);
      } else if (window.NocturneBridge?.sendPcmChunk) {
        window.NocturneBridge.sendPcmChunk(buf);
      }
    }

    setStreamMode(mode) {
      this.streamMode = ['stable', 'balanced', 'lowlatency'].includes(mode) ? mode : 'stable';
      if (this.captureNode) {
        this.captureNode.port.postMessage({ chunkFrames: this._chunkFramesFor(this.streamMode) });
      }
      return this.streamMode;
    }

    // Colchão de silêncio = 1 bloco + 40 ms: o leitor de 20 ms do Discord nunca alcança a borda do bloco
    primeTransport() {
      const frames = this._chunkFramesFor(this.streamMode) + 2;
      this._sendPcm(new Int16Array(960 * 2 * frames).buffer);
    }

    /* ===== CAPTURA NATIVA DA ABA <webview> (getMediaSourceId + chromeMediaSource:'tab') ===== */
    async attachTabCapture(webContentsId) {
      await this.ensureContext();
      if (!window.nocturne?.getTabMediaSourceId) throw new Error('Captura de aba indisponível.');
      this.detachTabCapture();
      const sourceId = await window.nocturne.getTabMediaSourceId(webContentsId);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: sourceId } },
        video: false
      });
      this.tabStream = stream;
      this.tabSource = this.ctx.createMediaStreamSource(stream);
      this.tabSource.connect(this.webviewBus);
      return true;
    }

    detachTabCapture() {
      if (this.tabSource) { try { this.tabSource.disconnect(); } catch (_) {} this.tabSource = null; }
      if (this.tabStream) { this.tabStream.getTracks().forEach(t => t.stop()); this.tabStream = null; }
    }

    getVuLevel() {
      if (!this.analyser || !this.vuData) return 0;
      this.analyser.getByteTimeDomainData(this.vuData);
      let max = 0;
      for (let i = 0; i < this.vuData.length; i++) {
        const v = Math.abs(this.vuData[i] - 128) / 128;
        if (v > max) max = v;
      }
      return Math.min(1, max * 1.8);
    }

    getWaveformData() {
      if (!this.analyser || !this.vuData) return null;
      this.analyser.getByteTimeDomainData(this.vuData);
      return this.vuData;
    }

    setLocalMonitor(on) {
      this.localMonitor = !!on;
      if (this.localMonitorGain && this.ctx) {
        this.localMonitorGain.gain.setTargetAtTime(this.localMonitor ? 1.0 : 0.0, this.ctx.currentTime, 0.04);
      }
    }

    setMasterVolume(v) {
      this.masterVolume = Math.max(0, Math.min(1, Number(v)));
      if (this.masterGain && this.ctx) this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.04);
    }

    setMusicVolume(v) {
      this.musicVolume = Math.max(0, Math.min(1, Number(v)));
      if (this.musicBus && this.ctx) this.musicBus.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.05);
    }

    setAmbMasterVolume(v) {
      this.ambMasterVolume = Math.max(0, Math.min(1, Number(v)));
      if (this.ambienceBus && this.ctx) this.ambienceBus.gain.setTargetAtTime(this.ambMasterVolume, this.ctx.currentTime, 0.05);
    }

    setSfxMasterVolume(v) {
      this.sfxMasterVolume = Math.max(0, Math.min(1, Number(v)));
      if (this.sfxBus && this.ctx) this.sfxBus.gain.setTargetAtTime(this.sfxMasterVolume, this.ctx.currentTime, 0.04);
    }

    setWebviewVolume(v) {
      this.webviewVolume = Math.max(0, Math.min(1, Number(v)));
      if (this.webviewBus && this.ctx) this.webviewBus.gain.setTargetAtTime(this.webviewVolume, this.ctx.currentTime, 0.04);
    }

    setCrossfade(sec) {
      this.crossfadeSec = Math.max(0, Math.min(8, Number(sec)));
    }

    setLoop(on) {
      this.loopTrack = !!on;
      this.decks.forEach(d => { if (d) d.audio.loop = this.loopTrack; });
    }

    /* ===== REPRODUÇÃO DE MÚSICA COM CROSSFADE EQUAL-POWER ===== */
    async playTrack(track) {
      if (!track || !track.url) return;
      await this.ensureContext();
      const now = this.ctx.currentTime;
      const cf = Math.max(0.08, this.crossfadeSec);

      const prevIdx = this.activeDeck;
      const nextIdx = prevIdx === 0 ? 1 : 0;
      const prevDeck = this.decks[prevIdx];
      const nextDeck = this.decks[nextIdx];

      nextDeck.audio.src = track.url;
      nextDeck.audio.loop = this.loopTrack;
      nextDeck.audio.currentTime = 0;

      nextDeck.gain.gain.cancelScheduledValues(now);
      nextDeck.gain.gain.setValueAtTime(0.0001, now);
      nextDeck.gain.gain.linearRampToValueAtTime(1.0, now + cf);

      prevDeck.gain.gain.cancelScheduledValues(now);
      prevDeck.gain.gain.setValueAtTime(prevDeck.gain.gain.value, now);
      prevDeck.gain.gain.linearRampToValueAtTime(0.0001, now + cf);
      setTimeout(() => {
        if (this.activeDeck !== prevIdx) {
          prevDeck.audio.pause();
        }
      }, cf * 1000 + 80);

      try {
        await nextDeck.audio.play();
        this.activeDeck = nextIdx;
        this.currentTrack = track;
        this.isPlaying = true;
      } catch (err) {
        this.onError(`Erro ao reproduzir "${track.name}": ${err.message}`);
      }
    }

    async togglePlayPause() {
      await this.ensureContext();
      const dk = this.decks[this.activeDeck];
      if (!dk || !dk.audio.src) return false;
      if (dk.audio.paused) {
        await dk.audio.play();
        this.isPlaying = true;
      } else {
        dk.audio.pause();
        this.isPlaying = false;
      }
      return this.isPlaying;
    }

    seekTrack(ratio) {
      const dk = this.decks[this.activeDeck];
      if (dk && dk.audio.duration) {
        dk.audio.currentTime = Math.max(0, Math.min(dk.audio.duration, dk.audio.duration * ratio));
      }
    }

    stopMusic() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      this.decks.forEach(dk => {
        if (!dk) return;
        dk.gain.gain.cancelScheduledValues(now);
        dk.gain.gain.setTargetAtTime(0.0001, now, 0.08);
        setTimeout(() => dk.audio.pause(), 220);
      });
      this.isPlaying = false;
    }

    /* ===== WEBVIEW PCM STREAMING (RING/JITTER BUFFER CONTÍNUO) ===== */
    pushWebviewPcm(arrayBuffer, isFloat32 = false) {
      if (!this.ctx || !this.webviewBus || !arrayBuffer) return;
      if (this.wvRingNode) {
        try {
          this.wvRingNode.port.postMessage({ buf: arrayBuffer, isFloat32: !!isFloat32 }, [arrayBuffer]);
          return;
        } catch (_) {
          this.wvRingNode.port.postMessage({ buf: arrayBuffer, isFloat32: !!isFloat32 });
          return;
        }
      }
      // Fallback caso AudioWorklet esteja indisponível
      const raw = isFloat32 ? new Float32Array(arrayBuffer) : new Int16Array(arrayBuffer);
      const frames = (raw.length / 2) | 0;
      if (!frames) return;
      const buf = this.ctx.createBuffer(2, frames, 48000);
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      for (let i = 0; i < frames; i++) {
        L[i] = isFloat32 ? raw[i * 2] : raw[i * 2] / 32768;
        R[i] = isFloat32 ? raw[i * 2 + 1] : raw[i * 2 + 1] / 32768;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.webviewBus);
      const now = this.ctx.currentTime;
      if (this.wvNextTime < now || this.wvNextTime > now + 0.45) {
        this.wvNextTime = now + 0.08;
      }
      src.start(this.wvNextTime);
      this.wvNextTime += buf.duration;
    }

    /* ===== DUCKING (-12 dB EM 1 CLIQUE) ===== */
    async setDucking(on) {
      await this.ensureContext();
      this.ducking = !!on;
      const now = this.ctx.currentTime;
      this.duckGain.gain.cancelScheduledValues(now);
      this.duckGain.gain.setTargetAtTime(this.ducking ? 0.25 : 1.0, now, 0.14);
      return this.ducking;
    }

    /* ===== FOME ACUSMÁTICA (0..5: DSP LOWPASS + PULSO / UPLOAD PRÓPRIO) ===== */
    async setHunger(level, mode, customUrl) {
      await this.ensureContext();
      this.hungerLevel = Math.max(0, Math.min(5, Number(level) || 0));
      if (mode) this.hungerMode = mode;

      const now = this.ctx.currentTime;
      this.hungerFilter.frequency.setTargetAtTime(HUNGER_FREQS[this.hungerLevel], now, 0.35);

      if (customUrl !== undefined) {
        this._setupHungerCustomAudio(customUrl);
      }
      this._syncHungerCustomVolume();
    }

    _setupHungerCustomAudio(url) {
      if (this.hungerAudio) {
        this.hungerAudio.audio.pause();
        this.hungerAudio.audio.src = '';
        this.hungerAudio = null;
      }
      if (!url || !this.ctx) return;
      const audio = new Audio(url);
      audio.loop = true;
      const src = this.ctx.createMediaElementSource(audio);
      const gain = this.ctx.createGain();
      gain.gain.value = 0;
      src.connect(gain);
      gain.connect(this.hungerLayerBus);
      this.hungerAudio = { audio, src, gain, url };
    }

    _syncHungerCustomVolume() {
      if (!this.hungerAudio || !this.ctx) return;
      const active = this.hungerLevel > 0 && (this.hungerMode === 'upload' || this.hungerMode === 'both');
      const targetGain = active ? (0.12 + this.hungerLevel * 0.14) : 0;
      this.hungerAudio.gain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.25);
      if (active && this.hungerAudio.audio.paused) {
        this.hungerAudio.audio.play().catch(() => {});
      } else if (!active && !this.hungerAudio.audio.paused) {
        setTimeout(() => {
          if (this.hungerAudio && (this.hungerLevel === 0 || this.hungerMode === 'dsp')) {
            this.hungerAudio.audio.pause();
          }
        }, 450);
      }
    }

    _startHungerPulseLoop() {
      if (this.hungerDspTimer) clearInterval(this.hungerDspTimer);
      const step = () => {
        if (this.ctx && this.hungerLevel >= 1 && (this.hungerMode === 'dsp' || this.hungerMode === 'both') && !this.eerieActive) {
          this._triggerHeartbeatPulse(this.hungerLevel);
        }
        const bpm = 46 + this.hungerLevel * 11;
        this.hungerDspTimer = setTimeout(step, Math.round(60000 / bpm));
      };
      this.hungerDspTimer = setTimeout(step, 900);
    }

    _triggerHeartbeatPulse(level) {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const amp = 0.04 + level * 0.042;
      [0, 0.22].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(i === 0 ? 58 : 48, now + offset);
        osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.18);
        g.gain.setValueAtTime(0.0001, now + offset);
        g.gain.linearRampToValueAtTime(amp * (i === 0 ? 1 : 0.72), now + offset + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.24);
        osc.connect(g);
        g.connect(this.hungerLayerBus);
        osc.start(now + offset);
        osc.stop(now + offset + 0.26);
      });
    }

    /* ===== CORTE EERIE (40s: SILÊNCIO / ACUSMÁTICA PROCEDURAL / UPLOAD PRÓPRIO) ===== */
    async toggleEerie(mode, customUrl) {
      await this.ensureContext();
      if (mode) this.eerieMode = mode;
      if (this.eerieActive) {
        this._endEerie();
        return false;
      }

      this.eerieActive = true;
      this.eerieRemaining = 40;
      const now = this.ctx.currentTime;

      // Corte abrupto no restante da mixagem
      this.eerieGateGain.gain.cancelScheduledValues(now);
      this.eerieGateGain.gain.setTargetAtTime(0.0001, now, 0.03);

      // Camada de ruptura/acusmática fora do gate
      if (this.eerieMode === 'procedural') {
        this._playEerieProceduralStinger();
      } else if (this.eerieMode === 'upload' && customUrl) {
        this._playEerieUpload(customUrl);
      }

      this.onEerieTick(this.eerieRemaining, true);
      clearInterval(this.eerieTimer);
      this.eerieTimer = setInterval(() => {
        this.eerieRemaining--;
        if (this.eerieRemaining <= 0) {
          this._endEerie();
        } else {
          this.onEerieTick(this.eerieRemaining, true);
        }
      }, 1000);
      return true;
    }

    _endEerie() {
      clearInterval(this.eerieTimer);
      this.eerieTimer = null;
      this.eerieActive = false;
      this.eerieRemaining = 0;
      if (this.eerieAudio) {
        this.eerieAudio.pause();
        this.eerieAudio.currentTime = 0;
      }
      if (this.ctx) {
        const now = this.ctx.currentTime;
        this.eerieGateGain.gain.cancelScheduledValues(now);
        this.eerieGateGain.gain.setTargetAtTime(1.0, now, 0.55);
      }
      this.onEerieTick(0, false);
    }

    _playEerieProceduralStinger() {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      // Estalo seco de fita + vento agudo/subgrave fantasma
      const len = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.25;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1850, now);
      bp.frequency.exponentialRampToValueAtTime(520, now + 3.5);
      bp.Q.value = 5.5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.02, now + 3.8);
      src.connect(bp); bp.connect(g); g.connect(this.eerieLayerBus);
      src.start(now); src.stop(now + 4);

      const sub = ctx.createOscillator();
      const sg = ctx.createGain();
      sub.type = 'sine'; sub.frequency.value = 41;
      sg.gain.setValueAtTime(0.001, now);
      sg.gain.linearRampToValueAtTime(0.22, now + 0.4);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 6.5);
      sub.connect(sg); sg.connect(this.eerieLayerBus);
      sub.start(now); sub.stop(now + 6.7);
    }

    _playEerieUpload(url) {
      if (this.eerieAudio) {
        this.eerieAudio.pause();
        this.eerieAudio = null;
      }
      const audio = new Audio(url);
      audio.loop = false;
      const src = this.ctx.createMediaElementSource(audio);
      src.connect(this.eerieLayerBus);
      this.eerieAudio = audio;
      audio.play().catch(() => {});
    }

    /* ===== AMBIÊNCIAS PROCEDURAIS (6 OFFLINE) + UPLOADS PRÓPRIOS ===== */
    async setProceduralAmbience(id, volume) {
      await this.ensureContext();
      const vol = Math.max(0, Math.min(1, Number(volume) || 0));
      let entry = this.procAmbNodes.get(id);
      if (vol <= 0.005) {
        if (entry) {
          entry.gainNode.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
          setTimeout(() => { try { entry.stopFn(); } catch (_) {} }, 350);
          this.procAmbNodes.delete(id);
        }
        return;
      }
      if (!entry) {
        entry = this._createProceduralAmbienceNode(id);
        this.procAmbNodes.set(id, entry);
      }
      entry.volume = vol;
      entry.gainNode.gain.setTargetAtTime(vol * 0.65, this.ctx.currentTime, 0.12);
    }

    _createProceduralAmbienceNode(id) {
      const ctx = this.ctx;
      const gainNode = ctx.createGain();
      gainNode.gain.value = 0.0001;
      gainNode.connect(this.ambienceBus);
      const stoppers = [];

      const mkNoiseBuf = (durSec, pink = false) => {
        const len = Math.floor(ctx.sampleRate * durSec);
        const buf = ctx.createBuffer(2, len, ctx.sampleRate);
        for (let c = 0; c < 2; c++) {
          const d = buf.getChannelData(c);
          let b0 = 0, b1 = 0, b2 = 0;
          for (let i = 0; i < len; i++) {
            const w = Math.random() * 2 - 1;
            if (pink) {
              b0 = 0.99765 * b0 + w * 0.099046;
              b1 = 0.96300 * b1 + w * 0.2965164;
              b2 = 0.57000 * b2 + w * 1.0526913;
              d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.16;
            } else {
              d[i] = w * 0.35;
            }
          }
        }
        return buf;
      };

      if (id === 'rain') {
        const src = ctx.createBufferSource();
        src.buffer = mkNoiseBuf(4, true); src.loop = true;
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 750;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5800;
        src.connect(hp); hp.connect(lp); lp.connect(gainNode);
        src.start(); stoppers.push(() => src.stop());
      } else if (id === 'wind') {
        const src = ctx.createBufferSource();
        src.buffer = mkNoiseBuf(5, true); src.loop = true;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 340; bp.Q.value = 2.6;
        const lfo = ctx.createOscillator(); lfo.frequency.value = 0.14;
        const lfoG = ctx.createGain(); lfoG.gain.value = 160;
        lfo.connect(lfoG); lfoG.connect(bp.frequency);
        src.connect(bp); bp.connect(gainNode);
        src.start(); lfo.start();
        stoppers.push(() => { src.stop(); lfo.stop(); });
      } else if (id === 'uvc') {
        [60, 120, 240].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = idx === 0 ? 'sawtooth' : 'sine';
          osc.frequency.value = freq;
          g.gain.value = idx === 0 ? 0.07 : 0.12 / (idx + 1);
          const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
          osc.connect(lp); lp.connect(g); g.connect(gainNode);
          osc.start(); stoppers.push(() => osc.stop());
        });
      } else if (id === 'static') {
        const src = ctx.createBufferSource();
        src.buffer = mkNoiseBuf(3, false); src.loop = true;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2100; bp.Q.value = 1.1;
        src.connect(bp); bp.connect(gainNode);
        src.start(); stoppers.push(() => src.stop());
      } else if (id === 'drone') {
        [52, 53.5, 104].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = idx === 2 ? 'triangle' : 'sine';
          osc.frequency.value = freq;
          g.gain.value = idx === 2 ? 0.09 : 0.24;
          osc.connect(g); g.connect(gainNode);
          osc.start(); stoppers.push(() => osc.stop());
        });
      } else {
        // 'room' — quarto abafado noturno
        const src = ctx.createBufferSource();
        src.buffer = mkNoiseBuf(4, true); src.loop = true;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240;
        src.connect(lp); lp.connect(gainNode);
        src.start(); stoppers.push(() => src.stop());
      }

      return {
        gainNode,
        volume: 0,
        stopFn: () => stoppers.forEach(fn => fn())
      };
    }

    async setCustomAmbience(id, url, volume) {
      await this.ensureContext();
      const vol = Math.max(0, Math.min(1, Number(volume) || 0));
      let entry = this.customAmbPlayers.get(id);
      if (vol <= 0.005) {
        if (entry) {
          entry.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
          setTimeout(() => entry.audio.pause(), 350);
        }
        return;
      }
      if (!entry) {
        const audio = new Audio(url);
        audio.loop = true;
        const src = this.ctx.createMediaElementSource(audio);
        const gain = this.ctx.createGain();
        gain.gain.value = vol;
        src.connect(gain);
        gain.connect(this.ambienceBus);
        entry = { audio, src, gain, url };
        this.customAmbPlayers.set(id, entry);
      } else if (entry.url !== url && url) {
        entry.audio.src = url;
        entry.url = url;
      }
      entry.gain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.1);
      if (entry.audio.paused) entry.audio.play().catch(() => {});
    }

    removeCustomAmbience(id) {
      const entry = this.customAmbPlayers.get(id);
      if (entry) {
        entry.audio.pause();
        entry.audio.src = '';
        this.customAmbPlayers.delete(id);
      }
    }

    /* ===== SOUNDBOARD PADS (PROCEDURAIS + UPLOAD PRÓPRIO) ===== */
    async triggerPad(pad) {
      await this.ensureContext();
      if (pad.url) {
        let p = this.padPlayers.get(pad.id);
        if (p && p.playing && pad.loop) {
          p.audio.pause();
          p.audio.currentTime = 0;
          p.playing = false;
          this.onPadStateChange(pad.id, false);
          return false;
        }
        if (!p || p.url !== pad.url) {
          if (p) { p.audio.pause(); p.audio.src = ''; }
          const audio = new Audio(pad.url);
          const src = this.ctx.createMediaElementSource(audio);
          const gain = this.ctx.createGain();
          src.connect(gain); gain.connect(this.sfxBus);
          p = { audio, src, gain, url: pad.url, playing: false };
          audio.addEventListener('ended', () => {
            if (!audio.loop) {
              p.playing = false;
              this.onPadStateChange(pad.id, false);
            }
          });
          this.padPlayers.set(pad.id, p);
        }
        p.audio.loop = !!pad.loop;
        p.gain.gain.value = pad.volume ?? 0.9;
        p.audio.currentTime = 0;
        p.playing = true;
        this.onPadStateChange(pad.id, true);
        p.audio.play().catch(err => this.onError(err.message));
        return true;
      }

      // Sem upload -> sintetizador procedural por tipo
      this.onPadStateChange(pad.id, true);
      const dur = this._playProceduralSfx(pad.synth || 'knock', pad.volume ?? 0.9);
      setTimeout(() => this.onPadStateChange(pad.id, false), Math.round(dur * 1000));
      return true;
    }

    _playProceduralSfx(kind, vol) {
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const out = ctx.createGain();
      out.gain.value = vol;
      out.connect(this.sfxBus);

      if (kind === 'knock') {
        [0, 0.22, 0.44].forEach(t => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(145, now + t);
          osc.frequency.exponentialRampToValueAtTime(52, now + t + 0.09);
          g.gain.setValueAtTime(0.65, now + t);
          g.gain.exponentialRampToValueAtTime(0.001, now + t + 0.14);
          osc.connect(g); g.connect(out);
          osc.start(now + t); osc.stop(now + t + 0.16);
        });
        return 0.7;
      }
      if (kind === 'phone') {
        [0, 0.35].forEach(t => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sawtooth'; osc.frequency.value = 115;
          const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320;
          g.gain.setValueAtTime(0.32, now + t);
          g.gain.exponentialRampToValueAtTime(0.01, now + t + 0.24);
          osc.connect(lp); lp.connect(g); g.connect(out);
          osc.start(now + t); osc.stop(now + t + 0.26);
        });
        return 0.75;
      }
      if (kind === 'crows') {
        [0, 0.34, 0.72].forEach((t, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(760 - i * 45, now + t);
          osc.frequency.exponentialRampToValueAtTime(490, now + t + 0.22);
          const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 2.8;
          g.gain.setValueAtTime(0.001, now + t);
          g.gain.linearRampToValueAtTime(0.24, now + t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, now + t + 0.25);
          osc.connect(bp); bp.connect(g); g.connect(out);
          osc.start(now + t); osc.stop(now + t + 0.27);
        });
        return 1.1;
      }
      if (kind === 'glitch') {
        const len = Math.floor(ctx.sampleRate * 0.45);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (i % 190 < 70) ? (Math.random() * 2 - 1) * 0.55 : 0;
        const src = ctx.createBufferSource(); src.buffer = buf;
        src.connect(out); src.start(now); src.stop(now + 0.45);
        return 0.5;
      }
      if (kind === 'pulse') {
        const osc = ctx.createOscillator(); const g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(72, now); osc.frequency.exponentialRampToValueAtTime(28, now + 0.9);
        g.gain.setValueAtTime(0.8, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
        osc.connect(g); g.connect(out); osc.start(now); osc.stop(now + 1);
        return 1.0;
      }
      if (kind === 'shot') {
        const len = Math.floor(ctx.sampleRate * 0.45);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.06));
        const src = ctx.createBufferSource(); src.buffer = buf;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 920;
        src.connect(lp); lp.connect(out); src.start(now); src.stop(now + 0.45);
        return 0.5;
      }
      if (kind === 'glass') {
        [2400, 3150, 4200, 5600].forEach((f, i) => {
          const osc = ctx.createOscillator(); const g = ctx.createGain();
          osc.type = 'sine'; osc.frequency.value = f + Math.random() * 220;
          g.gain.setValueAtTime(0.18, now + i * 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.45 + i * 0.04);
          osc.connect(g); g.connect(out);
          osc.start(now + i * 0.03); osc.stop(now + 0.6);
        });
        return 0.65;
      }
      // 'bell' — sino / meia-noite 31/12
      [220, 440, 659].forEach((f, idx) => {
        const osc = ctx.createOscillator(); const g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.value = f;
        g.gain.setValueAtTime(0.34 / (idx + 1), now);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 2.4);
        osc.connect(g); g.connect(out);
        osc.start(now); osc.stop(now + 2.5);
      });
      return 2.2;
    }

    stopAll() {
      this.stopMusic();
      if (this.eerieActive) this._endEerie();
      if (this.ctx) {
        const now = this.ctx.currentTime;
        for (const entry of this.procAmbNodes.values()) {
          entry.gainNode.gain.setTargetAtTime(0.0001, now, 0.06);
          setTimeout(() => { try { entry.stopFn(); } catch (_) {} }, 220);
        }
        this.procAmbNodes.clear();
        for (const entry of this.customAmbPlayers.values()) {
          entry.audio.pause();
        }
        for (const [id, p] of this.padPlayers.entries()) {
          p.audio.pause(); p.playing = false;
          this.onPadStateChange(id, false);
        }
        if (this.hungerAudio) this.hungerAudio.audio.pause();
        this.hungerLevel = 0;
        this.hungerFilter.frequency.setTargetAtTime(HUNGER_FREQS[0], now, 0.1);
      }
    }
  }

  window.NocturneAudioEngine = NocturneAudioEngine;
})();
