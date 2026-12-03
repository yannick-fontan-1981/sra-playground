// Fixed seeds let both participants replay the same six boards.
export const VERSION = '1.0.0';
export const WIDTH = 5;
export const INKS = [
  {name:'Corail', mark:'◆'}, {name:'Azur', mark:'●'}, {name:'Or', mark:'≡'}
];
function random(seed) {
  let n = seed >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
function shuffle(values, draw) {
  const out = [...values];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(draw() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
function neighbours(pos) {
  const x = pos % WIDTH, y = Math.floor(pos / WIDTH);
  return [x > 0 && pos - 1, x < WIDTH - 1 && pos + 1, y > 0 && pos - WIDTH,
    y < WIDTH - 1 && pos + WIDTH].filter(v => v !== false);
}
function grow(draw) {
  const cells = new Set([Math.floor(draw() * WIDTH * WIDTH)]);
  const size = 5 + Math.floor(draw() * 3);
  while (cells.size < size) {
    const edge = [...new Set([...cells].flatMap(neighbours).filter(n => !cells.has(n)))];
    cells.add(edge[Math.floor(draw() * edge.length)]);
  }
  return [...cells].sort((a,b) => a-b);
}
export function makeBoard(seed) {
  const draw = random(seed);
  for (let attempt = 0; attempt < 30000; attempt++) {
    const masks = Array.from({length:3}, () => grow(draw));
    const groups = Array.from({length:25}, (_, i) => masks.flatMap((mask, id) => mask.includes(i) ? [id] : []));
    const pairs = groups.filter(g => g.length === 2);
    if (pairs.length !== 3 || new Set(pairs.map(g => g.join(''))).size !== 3) continue;
    if (groups.filter(g => g.length === 3).length !== 1) continue;
    const holes = groups.flatMap((g, i) => g.length >= 2 ? [i] : []);
    return {masks, holes, order:shuffle([0,1,2],draw)};
  }
  throw new Error('Plateau indisponible.');
}
const seeds = [0x526118, 0x34f119, 0x9c77f4];
export const boards = seeds.map(makeBoard);
export function combine(board, order, game) {
  return Array.from({length:25}, (_, i) => {
    const present = order.filter(k => board.masks[k].includes(i));
    return (game === 0 ? present.at(-1) : present[0]) ?? -1;
  });
}
export function initial() {
  return {game:0, results:[0,1].map(() => ({page:0, order:[...boards[0].order],
    picks:{}, focus:0, attempts:[0,0], swaps:0, notice:'', note:''}))};
}
export function advance(run,game) {
  if(run.page < 1 || run.page > 2) return;
  const board = boards[run.page];
  if(board.holes.some(i => run.picks[i] === undefined)) return;
  const key = combine(board,board.order,game);
  run.attempts[run.page-1]++;
  if(board.holes.every(i => key[i] === run.picks[i])) {
    run.page++;
    run.picks = {}; run.focus = 0; run.notice = '';
  } else {
    run.notice = 'Le tirage ne correspond pas. Tu peux modifier ta proposition.';
  }
}
