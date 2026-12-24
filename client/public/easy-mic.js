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
    if (volume > Math.max(0.004, this.floor * 2.5)) {
      const minimum = sampleRate * 0.1;
      if (this.voiced < minimum && this.voiced + frame.length >= minimum) this.port.postMessage("speech");
      this.voiced += frame.length;
      this.quiet = 0;
    } else {
      this.quiet += frame.length;
      this.floor = 0.98 * this.floor + 0.02 * volume;
    }
    const buffer = sampleRate * 0.25;
    if (this.voiced < sampleRate * 0.1 && this.quiet > buffer) {
      this.audio.copyWithin(0, this.position - buffer, this.position);
      this.position = buffer;
      this.voiced = this.quiet = 0;
    }
    if (this.position >= this.audio.length || this.quiet > sampleRate * 0.8) {
      this.done = true;
      // Align short requests to the same lead-in however long the mic was waiting.
      const onset = this.audio.findIndex((v) => Math.abs(v) > 131);
      const clip = this.audio.slice(Math.max(0, onset - sampleRate * 0.2), this.position);
      this.port.postMessage(clip, [clip.buffer]);
      return false;
    }
    return true;
  }
}
registerProcessor("easy-mic", EasyMic);
