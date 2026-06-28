// Board configuration: ladders (wormholes) and snakes (cosmic energy)
// Each entry: { from, to, questionId }
// Ladders: from < to (go up), Snakes: from > to (go down)

export interface BoardEvent {
  from: number;
  to: number;
  questionId: number;
  type: 'ladder' | 'snake';
}

export const LADDERS: BoardEvent[] = [
  { from: 4,  to: 14, questionId: 1,  type: 'ladder' },
  { from: 9,  to: 31, questionId: 2,  type: 'ladder' },
  { from: 20, to: 38, questionId: 3,  type: 'ladder' },
  { from: 28, to: 84, questionId: 4,  type: 'ladder' },
  { from: 40, to: 59, questionId: 5,  type: 'ladder' },
  { from: 51, to: 67, questionId: 6,  type: 'ladder' },
  { from: 63, to: 81, questionId: 7,  type: 'ladder' },
  { from: 71, to: 91, questionId: 8,  type: 'ladder' },
  { from: 80, to: 99, questionId: 9,  type: 'ladder' },
  { from: 93, to: 97, questionId: 10, type: 'ladder' },
];

export const SNAKES: BoardEvent[] = [
  { from: 17, to: 7,  questionId: 11, type: 'snake' },
  { from: 25, to: 6,  questionId: 12, type: 'snake' },
  { from: 34, to: 19, questionId: 13, type: 'snake' },
  { from: 45, to: 26, questionId: 14, type: 'snake' },
  { from: 54, to: 36, questionId: 15, type: 'snake' },
  { from: 62, to: 43, questionId: 16, type: 'snake' },
  { from: 64, to: 46, questionId: 17, type: 'snake' },
  { from: 87, to: 24, questionId: 18, type: 'snake' },
  { from: 92, to: 73, questionId: 19, type: 'snake' },
  { from: 95, to: 56, questionId: 20, type: 'snake' },
];

// Combined lookup map: square -> event
export const BOARD_EVENTS: Record<number, BoardEvent> = {};
[...LADDERS, ...SNAKES].forEach(e => { BOARD_EVENTS[e.from] = e; });
