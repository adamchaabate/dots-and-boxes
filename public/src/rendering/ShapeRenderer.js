import { COLORS } from './LineRenderer.js';
export function drawBox(ctx, x, y, cell, owner, scale, label) {
  const s = (cell - 14) * scale, cx = x + cell / 2, cy = y + cell / 2;
  const g = ctx.createLinearGradient(x, y, x + cell, y + cell);
  g.addColorStop(0, COLORS[owner] + 'aa'); g.addColorStop(1, COLORS[owner] + '33');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(cx - s / 2, cy - s / 2, s, s, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `700 ${Math.max(1, cell * .3 * scale)}px "Bricolage Grotesque",sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, cx, cy);
}
export function drawDot(ctx, x, y) {
  ctx.fillStyle = '#eef0ff';
  ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
}
