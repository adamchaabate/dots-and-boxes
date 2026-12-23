import { COLORS, ends, drawLine } from './LineRenderer.js';
import { drawBox, drawDot } from './ShapeRenderer.js';
import { Animations } from './AnimationRenderer.js';
import { allLines } from '../core/ShapeDetector.js';

export class CanvasManager {
  anim = new Animations(); state = null; hover = null; names = [];
  constructor(canvas) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d');
    const loop = () => { this.render(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  metrics() {
    const size = this.canvas.clientWidth, pad = 24;
    return { size, pad, cell: (size - pad * 2) / (this.state.n - 1) };
  }
  celebrate(i, player) {
    const { pad, cell } = this.metrics(), w = this.state.n - 1;
    this.anim.start('b' + i);
    this.anim.burst(pad + (i % w + .5) * cell, pad + (Math.floor(i / w) + .5) * cell, COLORS[player]);
  }
  render() {
    const { ctx, canvas, state } = this;
    if (!state || !canvas.clientWidth) return;
    const { size, pad, cell } = this.metrics(), d = devicePixelRatio || 1;
    if (canvas.width !== Math.round(size * d) || canvas.height !== canvas.width) canvas.width = canvas.height = Math.round(size * d);
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, size, size);
    state.boxes.forEach((o, i) => {
      if (o === null) return;
      const w = state.n - 1;
      drawBox(ctx, pad + (i % w) * cell, pad + Math.floor(i / w) * cell, cell, o, this.anim.pop('b' + i), (this.names[o] || '?')[0].toUpperCase());
    });
    for (const id of allLines(state.n)) {
      const p = ends(id, cell, pad);
      if (id in state.lines) drawLine(ctx, p, COLORS[state.lines[id]], this.anim.progress(id, 260));
      else drawLine(ctx, p, id === this.hover ? COLORS[state.turn] + '88' : '#ffffff14', 1, id === this.hover ? 7 : 3);
    }
    for (let r = 0; r < state.n; r++) for (let c = 0; c < state.n; c++) drawDot(ctx, pad + c * cell, pad + r * cell);
    this.anim.draw(ctx);
  }
}
