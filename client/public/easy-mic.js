// Keep a short lead-in so the start of the first word is included.
class EasyMic extends AudioWorkletProcessor {
  constructor() {
    super();
    this.audio = new Int16Array(12 * sampleRate);
    this.position = this.voiced = this.quiet = 0;
    this.floor = 0.002;
  }

  process(inputs) {
    if (this.done) return false;
    const frame = inputs[0]?.[0];
    if (!frame) return true;
    let energy = 0;
    for (const v of frame) {
      energy += v * v;
      this.audio[this.position++] = Math.max(-32768, Math.min(32767, Math.round(v * 32768)));
    }
    const volume = Math.sqrt(energy / frame.length);
    if (volume > Math.max(0.009, this.floor * 3)) {
      this.voiced += frame.length;
      this.quiet = 0;
    } else {
      this.quiet += frame.length;
      this.floor = 0.98 * this.floor + 0.02 * volume;
    }
    if (this.voiced < sampleRate * 0.12 && this.quiet > sampleRate * 0.15) {
      this.audio.copyWithin(0, this.position - sampleRate * 0.15, this.position);
      this.position = sampleRate * 0.15;
      this.voiced = this.quiet = 0;
    }
    if (this.position >= this.audio.length || this.quiet > sampleRate * 0.8) {
      this.done = true;
      const clip = this.audio.slice(0, this.position);
      this.port.postMessage(clip, [clip.buffer]);
      return false;
    }
    return true;
  }
}
registerProcessor("easy-mic", EasyMic);
