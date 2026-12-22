/* Nocturne FM v2.2 — Motor de Áudio Limpo (100% Áudios Reais · Zero Síntese Artificial) */
(() => {
  'use strict';

  class NocturneAudioEngine {
    constructor(opts = {}) {
      this.onTrackProgress = opts.onTrackProgress || (() => {});
      this.onTrackEnded = opts.onTrackEnded || (() => {});
      this.onPadStateChange = opts.onPadStateChange || (() => {});

      this.ctx = null;
      this.masterGain = null;
      this.localMonitorGain = null;
      this.musicBus = null;
      this.ambBus = null;
      this.sfxBus = null;
      this.duckGain = null;
      this.analyser = null;
      this.vuData = null;
      this.pcmSocket = null;
      this.pcmNode = null;

      this.masterVolume = 0.85;
      this.sfxVolume = 0.9;
      this.localMonitor = true;
      this.ducking = false;
      this.crossfadeSec = 2.5;
      this.loopTrack = true;

      this.decks = [null, null];
      this.activeDeck = 0;
      this.ambLayers = new Map();
      this.padNodes = new Map();
    }

    async ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') await this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC({ sampleRate: 48000, latencyHint: 'playback' });
      this._buildGraph();
      await this._attachDiscordCapture();
    }

    _buildGraph() {
      const ctx = this.ctx;
      this.musicBus = ctx.createGain();
      this.ambBus = ctx.createGain();
      this.sfxBus = ctx.createGain();
      this.sfxBus.gain.value = this.sfxVolume;

      this.duckGain = ctx.createGain();
      this.duckGain.gain.value = 1.0;

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -2.0;
      limiter.knee.value = 6;
      limiter.ratio.value = 10;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.12;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.masterVolume;

      this.localMonitorGain = ctx.createGain();
      this.localMonitorGain.gain.value = this.localMonitor ? 1.0 : 0.0;

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.vuData = new Uint8Array(this.analyser.fftSize);

      this.musicBus.connect(this.duckGain);
      this.ambBus.connect(this.duckGain);
      this.duckGain.connect(limiter);
      this.sfxBus.connect(limiter);

      limiter.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.masterGain.connect(this.localMonitorGain);
      this.localMonitorGain.connect(ctx.destination);

      for (let i = 0; i < 2; i++) {
        const audio = new Audio();
        audio.crossOrigin = 'anonymous';
        audio.preload = 'auto';
        const src = ctx.createMediaElementSource(audio);
        const gain = ctx.createGain();
        gain.gain.value = 0;
        src.connect(gain);
        gain.connect(this.musicBus);
        audio.addEventListener('timeupdate', () => {
          if (i === this.activeDeck && isFinite(audio.duration)) {
            this.onTrackProgress(audio.currentTime, audio.duration);
          }
        });
        audio.addEventListener('ended', () => {
          if (i === this.activeDeck && !this.loopTrack) this.onTrackEnded();
        });
        this.decks[i] = { audio, src, gain };
      }
    }

    async _attachDiscordCapture() {
      if (!window.__TAURI__?.core) return;
      await this._openPcmSocket();
      try {
        if (this.ctx.audioWorklet) {
          await this.ctx.audioWorklet.addModule('pcm-capture-worklet.js');
          this.pcmNode = new AudioWorkletNode(this.ctx, 'pcm-capture-processor', {
            numberOfInputs: 1,
            numberOfOutputs: 1,
            channelCount: 2,
            channelCountMode: 'explicit'
          });
          this.pcmNode.port.onmessage = (ev) => {
            if (ev.data instanceof ArrayBuffer) this._sendPcm(ev.data);
          };
          const silentSink = this.ctx.createGain();
          silentSink.gain.value = 0;
          this.masterGain.connect(this.pcmNode);
          this.pcmNode.connect(silentSink);
          silentSink.connect(this.ctx.destination);
        }
      } catch (_) {}
    }

    async _openPcmSocket() {
      if (this._pcmConnecting || (this.pcmSocket && this.pcmSocket.readyState <= WebSocket.OPEN)) return;
      this._pcmConnecting = true;
      try {
        const port = await window.__TAURI__.core.invoke('get_pcm_ws_port');
        if (!port) { this._pcmConnecting = false; return; }
        const ws = new WebSocket(`ws://127.0.0.1:${port}`);
        ws.binaryType = 'arraybuffer';
        ws.addEventListener('open', () => { this._pcmConnecting = false; });
        ws.addEventListener('error', () => { this._pcmConnecting = false; });
        ws.addEventListener('close', () => {
          this._pcmConnecting = false;
          if (this.pcmSocket === ws) this.pcmSocket = null;
          setTimeout(() => { if (!this.pcmSocket) this._openPcmSocket(); }, 1500);
        });
        this.pcmSocket = ws;
      } catch (_) {
        this._pcmConnecting = false;
        this.pcmSocket = null;
      }
    }

    _sendPcm(buf) {
      if (this.pcmSocket && this.pcmSocket.readyState === WebSocket.OPEN) {
        this.pcmSocket.send(buf);
      }
    }

    getVuLevel() {
      if (!this.analyser || !this.vuData) return 0;
      this.analyser.getByteTimeDomainData(this.vuData);
      let sum = 0;
      for (let i = 0; i < this.vuData.length; i++) {
        const v = (this.vuData[i] - 128) / 128;
        sum += v * v;
      }
      return Math.min(1, Math.sqrt(sum / this.vuData.length) * 3.0);
    }

    getWaveformData() {
      if (!this.analyser || !this.vuData) return null;
      this.analyser.getByteTimeDomainData(this.vuData);
      return this.vuData;
    }

    setLocalMonitor(on) {
      this.localMonitor = Boolean(on);
      if (this.localMonitorGain && this.ctx) {
        this.localMonitorGain.gain.setTargetAtTime(this.localMonitor ? 1.0 : 0.0, this.ctx.currentTime, 0.03);
      }
    }

    setMasterVolume(v) {
      this.masterVolume = Math.max(0, Math.min(1, v));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.03);
      }
    }

    setSfxMasterVolume(v) {
      this.sfxVolume = Math.max(0, Math.min(1, v));
      if (this.sfxBus && this.ctx) {
        this.sfxBus.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.03);
      }
    }

    setCrossfade(sec) { this.crossfadeSec = Math.max(0, Math.min(10, sec)); }

    setLoop(on) {
      this.loopTrack = Boolean(on);
      this.decks.forEach(d => { if (d) d.audio.loop = this.loopTrack; });
    }

    async setDucking(on) {
      await this.ensureContext();
      this.ducking = Boolean(on);
      this.duckGain.gain.setTargetAtTime(this.ducking ? 0.25 : 1.0, this.ctx.currentTime, 0.09);
    }

    async playTrack(track) {
      if (!track || !track.url) return;
      await this.ensureContext();
      this._stopSeq = (this._stopSeq || 0) + 1;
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
      prevDeck.gain.gain.setValueAtTime(Math.max(0.0001, prevDeck.gain.gain.value), now);
      prevDeck.gain.gain.linearRampToValueAtTime(0.0001, now + cf);
      setTimeout(() => { if (this.activeDeck !== prevIdx) prevDeck.audio.pause(); }, cf * 1000 + 80);

      this.activeDeck = nextIdx;
      await nextDeck.audio.play().catch(() => {});
    }

    async togglePlayPause() {
      await this.ensureContext();
      const dk = this.decks[this.activeDeck];
      if (!dk || !dk.audio.src) return false;
      if (dk.audio.paused) {
        this._stopSeq = (this._stopSeq || 0) + 1;
        dk.gain.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.05);
        await dk.audio.play().catch(() => {});
        return true;
      }
      dk.audio.pause();
      return false;
    }

    seekTrack(ratio) {
      const dk = this.decks[this.activeDeck];
      if (dk && isFinite(dk.audio.duration)) {
        dk.audio.currentTime = Math.max(0, Math.min(1, ratio)) * dk.audio.duration;
      }
    }

    async setAmbienceLayer(id, url, volume) {
      if (!url) return;
      await this.ensureContext();
      const now = this.ctx.currentTime;
      let entry = this.ambLayers.get(id);
      if (volume <= 0.005) {
        if (entry) {
          entry.targetVol = 0;
          const seq = (entry.seq = (entry.seq || 0) + 1);
          entry.gain.gain.setTargetAtTime(0.0001, now, 0.08);
          setTimeout(() => { if (entry.seq === seq && entry.targetVol <= 0.005) entry.audio.pause(); }, 280);
        }
        return;
      }
      if (!entry || entry.url !== url) {
        if (entry) {
          entry.audio.pause();
          try { entry.src.disconnect(); entry.gain.disconnect(); } catch (_) {}
        }
        const audio = new Audio(url);
        audio.crossOrigin = 'anonymous';
        audio.loop = true;
        const src = this.ctx.createMediaElementSource(audio);
        const gain = this.ctx.createGain();
        gain.gain.value = 0.0001;
        src.connect(gain);
        gain.connect(this.ambBus);
        entry = { url, audio, src, gain, targetVol: volume, seq: 0 };
        this.ambLayers.set(id, entry);
      }
      entry.targetVol = volume;
      entry.seq = (entry.seq || 0) + 1;
      if (entry.audio.paused) await entry.audio.play().catch(() => {});
      entry.gain.gain.setTargetAtTime(volume, now, 0.08);
    }

    removeAmbienceLayer(id) {
      const entry = this.ambLayers.get(id);
      if (!entry) return;
      entry.targetVol = 0;
      entry.seq = (entry.seq || 0) + 1;
      entry.audio.pause();
      try { entry.src.disconnect(); entry.gain.disconnect(); } catch (_) {}
      this.ambLayers.delete(id);
    }

    stopPad(id) {
      const existing = this.padNodes.get(id);
      if (!existing) return false;
      existing.audio.pause();
      existing.audio.currentTime = 0;
      try { existing.src.disconnect(); existing.gain.disconnect(); } catch (_) {}
      this.padNodes.delete(id);
      this.onPadStateChange(id, false);
      return true;
    }

    async triggerPad(pad) {
      if (!pad || !pad.url) return false;
      await this.ensureContext();
      const wasPlaying = this.stopPad(pad.id);
      if (wasPlaying && pad.loop) return false;

      const audio = new Audio(pad.url);
      audio.crossOrigin = 'anonymous';
      audio.loop = Boolean(pad.loop);
      const src = this.ctx.createMediaElementSource(audio);
      const gain = this.ctx.createGain();
      gain.gain.value = pad.volume ?? 0.9;
      src.connect(gain);
      gain.connect(this.sfxBus);
      const nodeEntry = { audio, src, gain };
      this.padNodes.set(pad.id, nodeEntry);
      this.onPadStateChange(pad.id, true);
      audio.addEventListener('ended', () => {
        if (!audio.loop && this.padNodes.get(pad.id) === nodeEntry) {
          try { src.disconnect(); gain.disconnect(); } catch (_) {}
          this.padNodes.delete(pad.id);
          this.onPadStateChange(pad.id, false);
        }
      });
      await audio.play().catch(() => {
        if (this.padNodes.get(pad.id) === nodeEntry) {
          try { src.disconnect(); gain.disconnect(); } catch (_) {}
          this.padNodes.delete(pad.id);
          this.onPadStateChange(pad.id, false);
        }
      });
      return true;
    }

    setPadVolume(id, vol) {
      const entry = this.padNodes.get(id);
      if (entry && this.ctx) {
        entry.gain.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime, 0.03);
      }
    }

    stopAll() {
      const stopSeq = (this._stopSeq = (this._stopSeq || 0) + 1);
      const now = this.ctx ? this.ctx.currentTime : 0;
      this.decks.forEach(dk => {
        if (!dk) return;
        if (this.ctx) dk.gain.gain.setTargetAtTime(0.0001, now, 0.04);
        setTimeout(() => { if (this._stopSeq === stopSeq) dk.audio.pause(); }, 180);
      });
      this.ambLayers.forEach(entry => {
        entry.targetVol = 0;
        const seq = (entry.seq = (entry.seq || 0) + 1);
        if (this.ctx) entry.gain.gain.setTargetAtTime(0.0001, now, 0.05);
        setTimeout(() => { if (entry.seq === seq && entry.targetVol <= 0.005) entry.audio.pause(); }, 200);
      });
      Array.from(this.padNodes.keys()).forEach(id => this.stopPad(id));
    }
  }

  window.NocturneAudioEngine = NocturneAudioEngine;
})();
