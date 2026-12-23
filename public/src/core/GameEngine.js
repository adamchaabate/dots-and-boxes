import { allLines, completedBy } from './ShapeDetector.js';

export const createState = (n = 5) => ({ n, lines: {}, boxes: Array((n - 1) ** 2).fill(null), turn: 0 });
export const isLegal = (s, lineId, player) => player === s.turn && !(lineId in s.lines) && allLines(s.n).includes(lineId);

// Pure: never mutates state. An illegal move changes nothing.
export function playMove(state, lineId, player) {
  if (!isLegal(state, lineId, player)) return { nextPlayer: state.turn, completedSquares: [] };
  const completedSquares = completedBy(state.n, state.lines, lineId);
  return { nextPlayer: 1 - player, completedSquares };
}
export function applyMove(state, lineId, player) {
  const result = playMove(state, lineId, player);
  if (!isLegal(state, lineId, player)) return { state, ...result };
  const boxes = state.boxes.map((o, i) => result.completedSquares.includes(i) ? player : o);
  return { state: { ...state, boxes, lines: { ...state.lines, [lineId]: player }, turn: result.nextPlayer }, ...result };
}
export const isOver = s => s.boxes.every(o => o !== null);
