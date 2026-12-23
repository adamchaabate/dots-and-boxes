export const boxEdges = (n, i) => {
  const r = Math.floor(i / (n - 1)), c = i % (n - 1);
  return [`h-${r}-${c}`, `h-${r + 1}-${c}`, `v-${r}-${c}`, `v-${r}-${c + 1}`];
};
export const allLines = n => {
  const out = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (c < n - 1) out.push(`h-${r}-${c}`);
    if (r < n - 1) out.push(`v-${r}-${c}`);
  }
  return out;
};
// Boxes that drawing lineId would close (0, 1 or 2)
export const completedBy = (n, lines, lineId) =>
  Array.from({ length: (n - 1) ** 2 }, (_, i) => i).filter(i => {
    const e = boxEdges(n, i);
    return e.includes(lineId) && e.every(id => id === lineId || id in lines);
  });
