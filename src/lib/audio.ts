"use client";

// Microphone capture as 16 kHz PCM16 (what the Live API expects) and gapless playback of 24 kHz PCM16 replies.

const MIC_RATE = 16000;
const SPEAKER_RATE = 24000;

// Runs on the audio thread: batches ~100 ms of samples, converts to Int16 and reports the volume.
const WORKLET = `
class Capture extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Int16Array(1600); this.len = 0; this.peak = 0; }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      const s = Math.max(-1, Math.min(1, ch[i]));
      this.peak = Math.max(this.peak, Math.abs(s));
      this.buf[this.len++] = s < 0 ? s * 0x8000 : s * 0x7fff;
      if (this.len === this.buf.length) {
        this.port.postMessage({ pcm: this.buf.buffer, level: this.peak }, [this.buf.buffer]);
        this.buf = new Int16Array(1600); this.len = 0; this.peak = 0;
      }
    }
    return true;
  }
}
registerProcessor("lingora-capture", Capture);
`;

function toBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

export class Microphone {
  private ctx?: AudioContext;
  private stream?: MediaStream;
  muted = false;

  async start(onChunk: (base64: string) => void, onLevel: (level: number) => void) {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    this.ctx = new AudioContext({ sampleRate: MIC_RATE });
    const url = URL.createObjectURL(new Blob([WORKLET], { type: "application/javascript" }));
    await this.ctx.audioWorklet.addModule(url);
    URL.revokeObjectURL(url);
    const node = new AudioWorkletNode(this.ctx, "lingora-capture");
    node.port.onmessage = (e: MessageEvent<{ pcm: ArrayBuffer; level: number }>) => {
      onLevel(this.muted ? 0 : e.data.level);
      if (!this.muted) onChunk(toBase64(e.data.pcm));
    };
    this.ctx.createMediaStreamSource(this.stream).connect(node);
  }

  stop() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.ctx?.close().catch(() => {});
    this.ctx = undefined;
    this.stream = undefined;
  }
}

export class Speaker {
  private ctx = new AudioContext({ sampleRate: SPEAKER_RATE });
  private nextTime = 0;
  private sources = new Set<AudioBufferSourceNode>();
  private analyser = this.ctx.createAnalyser();
  private samples = new Uint8Array(256);

  constructor() {
    this.analyser.fftSize = 256;
    this.analyser.connect(this.ctx.destination);
  }

  /** Must be called from a click so the browser allows sound. */
  resume() {
    return this.ctx.resume();
  }

  play(base64: string) {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const pcm = new Int16Array(bytes.buffer, 0, Math.floor(bytes.length / 2));
    const buffer = this.ctx.createBuffer(1, pcm.length, SPEAKER_RATE);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) channel[i] = pcm[i] / 0x8000;

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.analyser);
    this.nextTime = Math.max(this.nextTime, this.ctx.currentTime + 0.05);
    source.start(this.nextTime);
    this.nextTime += buffer.duration;
    this.sources.add(source);
    source.onended = () => this.sources.delete(source);
  }

  /** The learner started talking over the AI: drop what is still queued. */
  interrupt() {
    this.sources.forEach((s) => s.stop());
    this.sources.clear();
    this.nextTime = 0;
  }

  get speaking() {
    return this.sources.size > 0;
  }

  /** 0..1 loudness of what is playing right now, for the visualiser. */
  level() {
    this.analyser.getByteTimeDomainData(this.samples);
    let peak = 0;
    for (const v of this.samples) peak = Math.max(peak, Math.abs(v - 128) / 128);
    return peak;
  }

  close() {
    this.interrupt();
    this.ctx.close().catch(() => {});
  }
}
