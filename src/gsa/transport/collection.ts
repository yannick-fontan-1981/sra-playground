import { replay, validateProblem, type Playback, type TransportProblem } from './world.ts';

/** XSB is an interchange format for regression runs. The agent uses observeGraph. */
export function readCollection(text: string) {
  const result: string[][] = [];
  let rows: string[] = [];
  function close() {
    while (rows.length && !rows[rows.length - 1]!.includes('#')) rows.pop();
    if (rows.length) result.push(rows);
    rows = [];
  }
  for (const raw of text.replace(/^\uFEFF/, '').split('\n')) {
    const line = raw.replace(/\r+$/, '');
    if (line.includes('#') && /^[# _@+$*.-]+$/.test(line)) rows.push(line);
    else if (rows.length && /^[ _-]+$/.test(line) && /[-_]/.test(line)) rows.push(line);
    else close();
  }
  close();
  return result;
}

export function readGrid(rows: readonly string[]): TransportProblem {
  const width = rows.reduce((w, s) => Math.max(w, s.length), 0) + 2;
  const labels: number[] = [],
    boxes: number[] = [],
    alternateFloor: number[] = [],
    goals: number[] = [];
  let player = -1;
  for (const [y, row] of rows.entries()) {
    for (let x = 0; x < row.length; x++) {
      const c = row[x]!;
      if (c === '#') continue;
      if (!' -_@.$+*'.includes(c)) throw Error('Unexpected grid character');
      const p = labels.length;
      if (c === '-' || c === '_') alternateFloor.push(p);
      if ('@+'.includes(c)) {
        if (player !== -1) throw Error('Multiple operators');
        player = p;
      }
      if ('.*+'.includes(c)) goals.push(p);
      if ('$*'.includes(c)) boxes.push(p);
      labels.push((y + 1) * width + x + 1);
    }
  }
  const ids = new Map(labels.map((p, i) => [p, i]));
  const edges = labels.map((p) => [-width, width, -1, 1].map((d) => ids.get(p + d) ?? -1));
  const problem = {
    edges,
    opposite: [1, 0, 3, 2],
    labels,
    stride: width,
    height: rows.length + 2,
    rows: rows.slice(),
    alternateFloor,
    start: { player, boxes },
    goals,
  };
  validateProblem(problem);
  return problem;
}

export function encodeRoute(
  problem: TransportProblem,
  commands: readonly number[],
  circular = false,
  mode: Playback = 'game',
) {
  if (problem.stride === undefined || problem.opposite.length !== 4)
    throw Error('A grid is required for LURD');
  const path = replay(problem, commands, circular, mode);
  if (!path) return;
  let position = problem.start.player;
  const loads = new Set(problem.start.boxes);
  return commands
    .map((id) => {
      const c = 'udlr'[id - 1]!;
      position = problem.edges[position]![id - 1]!;
      if (!loads.delete(position)) return c;
      loads.add(problem.edges[position]![id - 1]!);
      return c.toUpperCase();
    })
    .join('');
}

export function decodeRoute(
  problem: TransportProblem,
  line: string,
  circular = false,
  mode: Playback = 'game',
) {
  const commands = Array.from(line, (c) => 'udlr'.indexOf(c.toLowerCase()) + 1);
  if (encodeRoute(problem, commands, circular, mode) !== line) return;
  return commands;
}
