// Captura áudio estéreo do barramento mestre e emite blocos PCM 16-bit LE (N × 960 samples; 960 = 20ms @ 48kHz)
class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const frames = (options && options.processorOptions && options.processorOptions.chunkFrames) || 1;
    this._alloc(frames);
    this.port.onmessage = ev => {
      if (ev.data && ev.data.chunkFrames) this._alloc(ev.data.chunkFrames);
    };
  }

  _alloc(frames) {
    this.frameSize = 960 * Math.max(1, Math.min(50, frames | 0));
    this.buf = new Int16Array(this.frameSize * 2);
    this.offset = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input.length) return true;
    const L = input[0];
    const R = input.length > 1 ? input[1] : L;
    if (!L) return true;

    for (let i = 0; i < L.length; i++) {
      const sl = L[i] < -1 ? -1 : (L[i] > 1 ? 1 : L[i]);
      const sr = R[i] < -1 ? -1 : (R[i] > 1 ? 1 : R[i]);
      this.buf[this.offset * 2] = sl < 0 ? (sl * 32768) | 0 : (sl * 32767) | 0;
      this.buf[this.offset * 2 + 1] = sr < 0 ? (sr * 32768) | 0 : (sr * 32767) | 0;
      this.offset++;
      if (this.offset >= this.frameSize) {
        const copy = this.buf.slice(0);
        this.port.postMessage(copy.buffer, [copy.buffer]);
        this.offset = 0;
      }
    }
    return true;
  }
}

registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
