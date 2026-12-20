// Ring/Jitter Buffer contínuo estéreo para áudio capturado do <webview> (YouTube/Web)
// Elimina estalos, cliques de fronteira e micro-travamentos via pré-buffer (~100ms) + fade suave.
class WebviewRingProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.cap = 24576; // ~512ms @ 48kHz por canal
    this.ringL = new Float32Array(this.cap);
    this.ringR = new Float32Array(this.cap);
    this.readPos = 0;
    this.writePos = 0;
    this.count = 0;
    this.prebuffer = 4800; // ~100ms de pré-buffer anti-jitter
    this.maxFill = 15360;  // ~320ms teto anti-latência
    this.primed = false;
    this.lastL = 0;
    this.lastR = 0;

    this.port.onmessage = ev => {
      const msg = ev.data;
      if (!msg || !msg.buf) return;
      if (msg.isFloat32) {
        const f32 = new Float32Array(msg.buf);
        const frames = (f32.length / 2) | 0;
        this._enqueue(f32, frames, true);
      } else {
        const i16 = new Int16Array(msg.buf);
        const frames = (i16.length / 2) | 0;
        this._enqueue(i16, frames, false);
      }
    };
  }

  _enqueue(arr, frames, isFloat32) {
    if (frames <= 0) return;
    // Se acumular acima do teto, avança readPos suavemente para manter latência baixa
    if (this.count + frames > this.maxFill) {
      const drop = (this.count + frames) - (this.prebuffer + 1920);
      if (drop > 0 && drop < this.count) {
        this.readPos = (this.readPos + drop) % this.cap;
        this.count -= drop;
      } else if (drop >= this.count) {
        this.readPos = this.writePos;
        this.count = 0;
      }
    }

    for (let i = 0; i < frames; i++) {
      let l = isFloat32 ? arr[i * 2] : arr[i * 2] / 32768;
      let r = isFloat32 ? arr[i * 2 + 1] : arr[i * 2 + 1] / 32768;
      // Soft-clipping leve para evitar distorção digital dura
      if (l > 0.99) l = 0.99; else if (l < -0.99) l = -0.99;
      if (r > 0.99) r = 0.99; else if (r < -0.99) r = -0.99;
      this.ringL[this.writePos] = l;
      this.ringR[this.writePos] = r;
      this.writePos = (this.writePos + 1) % this.cap;
    }
    this.count = Math.min(this.cap, this.count + frames);
    if (!this.primed && this.count >= this.prebuffer) {
      this.primed = true;
    }
  }

  process(_, outputs) {
    const out = outputs[0];
    if (!out || !out.length) return true;
    const outL = out[0];
    const outR = out.length > 1 ? out[1] : null;
    const n = outL.length;

    if (!this.primed) {
      for (let i = 0; i < n; i++) {
        this.lastL *= 0.94;
        this.lastR *= 0.94;
        outL[i] = this.lastL;
        if (outR) outR[i] = this.lastR;
      }
      return true;
    }

    if (this.count >= n) {
      for (let i = 0; i < n; i++) {
        const l = this.ringL[this.readPos];
        const r = this.ringR[this.readPos];
        this.readPos = (this.readPos + 1) % this.cap;
        outL[i] = l;
        if (outR) outR[i] = r;
        this.lastL = l;
        this.lastR = r;
      }
      this.count -= n;
    } else {
      // Underrun: lê o restante e faz decay exponencial suave (sem clique/estalo)
      let i = 0;
      while (i < n && this.count > 0) {
        this.lastL = this.ringL[this.readPos];
        this.lastR = this.ringR[this.readPos];
        this.readPos = (this.readPos + 1) % this.cap;
        outL[i] = this.lastL;
        if (outR) outR[i] = this.lastR;
        this.count--;
        i++;
      }
      while (i < n) {
        this.lastL *= 0.92;
        this.lastR *= 0.92;
        outL[i] = this.lastL;
        if (outR) outR[i] = this.lastR;
        i++;
      }
      this.primed = false;
    }
    return true;
  }
}

registerProcessor('webview-ring-processor', WebviewRingProcessor);
