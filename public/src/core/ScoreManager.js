export const scores = boxes => [0, 1].map(p => boxes.filter(o => o === p).length);
export const winner = boxes => { const [a, b] = scores(boxes); return a === b ? null : a > b ? 0 : 1; };
