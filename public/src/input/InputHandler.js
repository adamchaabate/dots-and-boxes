import { ends } from '../rendering/LineRenderer.js';
import { allLines } from '../core/ShapeDetector.js';

export class InputHandler {
  constructor(view, canPlay, onLine) {
    const find = e => {
      if (!view.state || !canPlay()) return null;
      const b = view.canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      const { cell, pad } = view.metrics();
      let best = null, min = cell * .45;
      for (const id of allLines(view.state.n)) {
        if (id in view.state.lines) continue;
        const [x1, y1, x2, y2] = ends(id, cell, pad);
        const d = Math.hypot(x - (x1 + x2) / 2, y - (y1 + y2) / 2);
        if (d < min) { min = d; best = id; }
      }
      return best;
    };
    view.canvas.addEventListener('pointermove', e => view.hover = find(e));
    view.canvas.addEventListener('pointerleave', () => view.hover = null);
    view.canvas.addEventListener('click', e => { const id = find(e); view.hover = null; if (id) onLine(id); });
  }
}
