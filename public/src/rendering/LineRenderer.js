export const COLORS = ['#2ee6ff', '#ff4fb8'];
export const ends = (id, cell, pad) => {
  const [k, r, c] = id.split('-'), x = pad + +c * cell, y = pad + +r * cell;
  return [x, y, x + (k === 'h' ? cell : 0), y + (k === 'v' ? cell : 0)];
};
export function drawLine(ctx, [x1, y1, x2, y2], color, t = 1, width = 7) {
  ctx.save();
  Object.assign(ctx, { strokeStyle: color, lineWidth: width, lineCap: 'round', shadowColor: color, shadowBlur: 14 });
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t); ctx.stroke();
  ctx.restore();
}
