import { Injectable, signal } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class AudioService {
  muted = signal(false);
  private ctx?: AudioContext;
  private c() { this.ctx ??= new AudioContext(); if (this.ctx.state === 'suspended') this.ctx.resume(); return this.ctx; }
  toggle() { this.muted.update(m => !m); }
  tone(f: number, d = 0.12, type: OscillatorType = 'square', at = 0) {
    if (this.muted()) return;
    try {
      const c = this.c(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + d);
    } catch { /* audio blocked */ }
  }
  sfx(n: 'flip' | 'good' | 'bad' | 'step' | 'win') {
    const m: Record<string, number[]> = { flip: [500], good: [660, 880], bad: [200, 150], step: [330, 392], win: [523, 659, 784, 1047, 784, 1047] };
    m[n].forEach((f, i) => this.tone(f, 0.12, 'square', i * 0.1));
  }
  tune() {
    const n = [264, 264, 297, 264, 352, 330, 264, 264, 297, 264, 396, 352, 264, 264, 528, 440, 352, 330, 297, 466, 466, 440, 352, 396, 352];
    n.forEach((f, i) => this.tone(f, 0.28, 'triangle', i * 0.32));
  }
  async mic() {
    const s = await navigator.mediaDevices.getUserMedia({ audio: true });
    const c = this.c(), a = c.createAnalyser(); a.fftSize = 1024;
    c.createMediaStreamSource(s).connect(a);
    const buf = new Uint8Array(a.fftSize);
    return {
      level: () => { a.getByteTimeDomainData(buf); let sum = 0; for (const v of buf) { const x = (v - 128) / 128; sum += x * x; } return Math.sqrt(sum / buf.length); },
      stop: () => s.getTracks().forEach(t => t.stop()),
    };
  }
}
