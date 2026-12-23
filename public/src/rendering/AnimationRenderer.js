const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export class Animations {
  starts = new Map(); parts = [];
  start(key) { this.starts.set(key, performance.now()); }
  progress(key, ms) {
    const t0 = this.starts.get(key);
    return t0 === undefined || reduced ? 1 : Math.min(1, (performance.now() - t0) / ms);
  }
  pop(key) { const t = this.progress(key, 420) - 1; return Math.max(0, 1 + 2.7 * t ** 3 + 1.7 * t ** 2); }
  burst(x, y, color) {
    if (reduced) return;
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * 6.28, v = 1 + Math.random() * 4;
      this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color });
    }
  }
  draw(ctx) {
    this.parts = this.parts.filter(p => p.life > 0);
    for (const p of this.parts) {
      p.x += p.vx; p.y += p.vy; p.vy += .08; p.life -= .022;
      ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 4, 4);
    }
    ctx.globalAlpha = 1;
  }
  clear() { this.starts.clear(); this.parts = []; }
}
