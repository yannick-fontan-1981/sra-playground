// Prismes v1. Host only. The witness never imports this module.
export const palette = [
  '#0b1627','#17293d','#294461','#557393','#91aff0','#eaf4ff',
  '#5ce7d2','#ffbe63','#142236','#f98e98','#ceb2ff','#85dcff',
  '#183148','#334361','#fcf5de','#091120',
];
const shapes = [
  ['01110/11011/10001/11011/01110', '00100/00100/11111/00100/00100'],
  ['00100/01110/11111/01110/00100', '11011/11011/00000/11011/11011'],
];
const tileOrders = [['00','01','10','11'], ['10','11','01','00']];
const heads = [16, 46];
const tiles = [8, 24, 40, 56];

export function start(config) {
  return { ...config, step: 0, split: false, signal: null, state: 'NOT_FINISHED' };
}

// This is the entire coordinate dependence of the game, including misses.
export function zone({ id, data }) {
  const { x, y } = data;
  if (id !== 6 || ![x, y].every(n => Number.isInteger(n) && n >= 0 && n < 64))
    throw Error('Click outside the public alphabet');
  if (y >= 25 && y <= 35) {
    if (Math.abs(x - 31) <= 5) return 'C';
    for (let i = 0; i < 2; i++) if (Math.abs(x - heads[i]) <= 5) return 'LR'[i];
  }
  if (y >= 50 && y <= 60) {
    for (let i = 0; i < 4; i++) if (Math.abs(x - tiles[i]) <= 7) return 'abcd'[i];
  }
  return 'miss';
}

function source(s, button) {
  return s.split ? button ^ s.cross : s.origin;
}

function measure(s, button) {
  if (s.mode === 'clear') return s.pair[source(s, button)];
  if (s.split && button !== s.fork)
    return s.mode === 'blind' ? [s.pair[0], '?'] : [...s.pair];
  return s.mode === 'conflict' ? '!' : '?';
}

export function act(s, action) {
  if (s.state !== 'NOT_FINISHED') throw Error('Episode closed');
  const hit = zone(action);
  const t = { ...s, step: s.step + 1 };
  const end = ok => ({ ...t, state: ok ? 'WIN' : 'GAME_OVER' });
  if (s.step < 2) return hit === 'C' ? { ...t, signal: String(s.step) } : end(false);
  const answer = tileOrders[s.skin]['abcd'.indexOf(hit)];
  if (s.step === 2) return answer === '01' ? { ...t, signal: null } : end(false);
  if (answer) return end(answer === s.pair);
  if (hit !== 'L' && hit !== 'R') return end(false);
  const button = hit === 'L' ? 0 : 1;
  t.signal = measure(s, button);
  t.split = s.split || button === s.fork;
  return t.step === 6 ? end(false) : t;
}

function draw(s) {
  const frame = Array.from({length: 64}, () => Array(64).fill(0));
  function rect(x, y, w, h, ink) {
    for (let j = y; j < y+h; j++) frame[j].fill(ink, x, x+w);
  }
  function box(x, y, width, ink, fill = 1) {
    const left = x - (width-1)/2;
    rect(left, y-5, width, 11, ink);
    rect(left+1, y-4, width-2, 9, fill);
  }
  function symbol(x, y, bit) {
    if (bit === null) return;
    const pattern = bit === '?' ? '01001/10010/00100/01001/10010' :
      bit === '#' ? '11111/10001/11111/10001/11111' : shapes[s.skin][bit];
    const ink = bit === '?' ? 9 : bit === '#' ? 3 : s.skin ? 14 : 5;
    pattern.split('/').forEach((row, dy) => [...row].forEach((v, dx) => {
      if (v === '1') frame[y-2+dy][x-2+dx] = ink;
    }));
  }
  const colors = s.skin ? [7, 6] : [6, 7];
  const training = s.step < 3;
  for (let i = 0; i < 2; i++) {
    box(heads[i], 6, 13, 3);
    symbol(heads[i], 6, training ? String(i) : '#');
  }

  function wire(x, port, bend, ink) {
    rect(x, bend, 1, 25-bend, ink);
    rect(Math.min(x, port), bend, Math.abs(port-x)+1, 1, ink);
    rect(port, 12, 1, bend-11, ink);
  }
  function key(x, ink, fork) {
    box(x, 30, 11, ink, 12);
    rect(x-4, 34, 9, 1, 2);
    if (fork) {
      for (const dx of [-2,2]) rect(x+dx, 27, 1, 4, ink);
      rect(x-2, 30, 5, 1, ink);
      rect(x, 30, 1, 3, ink);
    } else {
      rect(x-1, 29, 3, 3, ink);
    }
  }
  if (training) {
    if (s.step < 2) {
      wire(31, heads[s.step], 18, colors[s.step]);
      key(31, colors[s.step], false);
    }
  } else {
    // Separate port on each socket for each cable. A crossing is an overpass.
    for (const i of [1,0]) {
      // Before separation even the complete colour histogram is invariant.
      const ink = colors[s.split ? i : 0];
      wire(heads[i], heads[source(s, i)] + (i ? 3 : -3), i ? 21 : 15, ink);
      key(heads[i], ink, i === s.fork);
    }
  }

  if (Array.isArray(s.signal)) {
    for (let i = 0; i < 2; i++) {
      box(26+10*i, 42, 9, 11, 8);
      symbol(26+10*i, 42, s.signal[i]);
    }
  } else {
    box(31, 42, 19, 11, 8);
    symbol(26, 42, s.signal === '!' ? '0' : s.signal);
    symbol(36, 42, s.signal === '!' ? '1' : s.signal);
  }
  if (s.step >= 2) tileOrders[s.skin].forEach((pair, i) => {
    box(tiles[i], 55, 15, 4);
    symbol(tiles[i]-3, 55, pair[0]);
    symbol(tiles[i]+3, 55, pair[1]);
  });
  return frame;
}

export function observe(s) {
  const frame = draw(s);
  return { frame, frames: [frame], availableActionIds: s.state === 'NOT_FINISHED' ? [6] : [],
    state: s.state, level: 1, levelsCompleted: Number(s.state === 'WIN'), stepIndex: s.step };
}
