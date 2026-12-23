export class SoundManager {
  on = true; ac = null;
  unlock() { this.ac ??= new AudioContext(); this.ac.resume(); }
  tone(f, at = 0, len = .15, to = f, type = 'triangle') {
    if (!this.on || !this.ac) return;
    const t = this.ac.currentTime + at, o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.18, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(this.ac.destination); o.start(t); o.stop(t + len);
  }
  line() { this.tone(300, 0, .14, 620); }
  square() { [523, 659, 784].forEach(f => this.tone(f, .08, .45)); }
  victory() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, .3 + i * .14, i === 5 ? .7 : .16, f, 'square')); }
}
