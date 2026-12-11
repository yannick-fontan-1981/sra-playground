// Rules for the human edition. A free observation can never close a round.
export function begin() {
  return { split: false, seen: [null,null], cursor: 0, last: null, answer: 0, won: false };
}
export function route(level, round, button) {
  if (!round.split) return level.origin;
  if (level.mode === 'clear') return button ^ level.cross;
  return button === level.fork ? level.origin : round.cursor;
}
export const ready = r => r.seen.every(v => v !== null);
const binary = i => i === 0 || i === 1;

export function readProbe(level, round, button) {
  if (round.won || !binary(button)) return round;
  const side = route(level, round, button);
  const opens = !round.split && button === level.fork;
  const independent = level.mode !== 'clear' && round.split && button !== level.fork;
  const fault = level.mode === 'clear' || independent ? null : level.mode;
  const seen = round.seen.slice();
  const value = fault ? null : Number(level.pair[side]);
  const repeat = seen[side] !== null && !fault;
  if (value !== null) seen[side] = value;
  const last = { button, side, value, fault, independent, repeat, opens };
  // On a fault the independent cable visibly departs for the other side
  // first. After each trustworthy reading it switches to the opposite side.
  let cursor = round.cursor;
  if (opens && fault) cursor = 1-level.origin;
  if (independent) cursor = 1-round.cursor;
  return { ...round, seen, split: round.split || opens, cursor, last };
}

// Wrong answers return to this board's initial state. The UI briefly shows why.
// A correct first answer is retained if the player reads again before answering.
export function answer(level, round, value) {
  if (!ready(round) || !binary(value) || round.won) return round;
  if (value !== Number(level.pair[round.answer])) return begin();
  return { ...round, answer: round.answer+1, won: round.answer === 1 };
}

export function suggest(level, round) {
  if (ready(round)) return null;
  if (!round.split) return level.fork;
  if (level.mode !== 'clear') return 1-level.fork;
  return round.seen[route(level,round,0)] === null ? 0 : 1;
}
