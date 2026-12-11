// Test harness only. Opaque game states travel from start/act to observe/act.
// All predictions below are made from the fixture and the action prefix.
import { start, act, observe, zone } from './game.mjs';
import { clicks } from './oracle.mjs';

function requireThat(condition, reason) {
  if (!condition) throw Error(reason);
}

// Independent raster of the hit boxes, including their exact boundaries.
function checkZones() {
  const cells = Array(4096).fill('miss');
  function rectangle(name, left, top, width, height) {
    for (let y = top; y < top + height; y++) {
      for (let x = left; x < left + width; x++) {
        requireThat(cells[64 * y + x] === 'miss', 'Overlapping hit boxes');
        cells[64 * y + x] = name;
      }
    }
  }
  rectangle('L', 11, 25, 11, 11);
  rectangle('C', 26, 25, 11, 11);
  rectangle('R', 41, 25, 11, 11);
  for (let i = 0; i < 4; i++) rectangle('abcd'[i], 1 + 16 * i, 50, 15, 11);
  const counts = {};
  for (const [i, expected] of cells.entries()) {
    const x = i % 64, y = Math.floor(i / 64);
    requireThat(zone({ id: 6, data: { x, y } }) === expected, 'Wrong zone ' + x + ',' + y);
    counts[expected] = (counts[expected] ?? 0) + 1;
  }
  for (const [name, action] of Object.entries(clicks)) {
    requireThat(zone(action) === name, 'Wrong representative ' + name);
  }
  requireThat(Object.keys(counts).length === Object.keys(clicks).length, 'Uncovered cell');
  return counts;
}

function checkPacket(p, step, status) {
  requireThat(Object.keys(p).sort().join(',') ===
    'availableActionIds,frame,frames,level,levelsCompleted,state,stepIndex', 'Packet keys');
  requireThat(p.state === status && p.stepIndex === step && p.level === 1 &&
    p.levelsCompleted === Number(status === 'WIN'), 'Wrong closure or counter, expected ' + status);
  const ids = JSON.stringify(p.availableActionIds);
  requireThat(ids === (status === 'NOT_FINISHED' ? '[6]' : '[]'), 'Action alphabet');
  const square = a => Array.isArray(a) && a.length === 64;
  requireThat(Array.isArray(p.frames) && p.frames.length === 1 &&
    square(p.frame) && square(p.frames[0]), 'Frame sequence');
  for (let y = 0; y < 64; y++) {
    const row = p.frame[y], copy = p.frames[0][y];
    requireThat(square(row) && square(copy), 'Frame row');
    for (let x = 0; x < 64; x++) {
      const v = row[x];
      if (!Number.isInteger(v) || v < 0 || v > 15 || v !== copy[x]) throw Error('Pixel mismatch');
    }
  }
}

// Binary 5x5 patch, independent of the actual palette indices and artwork.
function patch(frame, x, y) {
  const bg = frame[y - 3][x - 3];
  let bits = 0;
  for (let j = y - 2; j <= y + 2; j++) {
    for (let i = x - 2; i <= x + 2; i++) bits = bits * 2 + Number(frame[j][i] !== bg);
  }
  return bits;
}

// No rendering dependencies. The test learns the two masks from the exposed
// samples and checks the hatch against its separately specified bitmap.
function checkArtwork(frame, step, tiles, masks, reading) {
  if (step >= 2) {
    for (const [i, pair] of tiles.entries()) {
      const x = 8 + 16 * i;
      requireThat(patch(frame, x - 3, 55) === masks[pair[0]] &&
        patch(frame, x + 3, 55) === masks[pair[1]], 'Tile ' + i + ' should show ' + pair);
    }
  }
  if (!reading) return;
  const { text, dual } = reading;
  requireThat((frame[42][31] !== frame[39][23]) === dual, 'Viewfinder partition');
  requireThat(patch(frame, 26, 42) === masks[text[0]] &&
    patch(frame, 36, 42) === masks[text[1]], 'Expected reading ' + text);
}

function expectedRead(w, side, split) {
  if (w.mode === 'clear') {
    const address = split ? (side ^ w.cross) : w.origin;
    return { text: w.pair[address].repeat(2), dual: false };
  }
  if (!split || side === w.fork) {
    return { text: w.mode === 'conflict' ? '01' : '??', dual: false };
  }
  return { text: w.mode === 'blind' ? w.pair[0] + '?' : w.pair, dual: true };
}

export function checkPhysics(worlds) {
  const stats = { pixelsByZone: checkZones(), worlds: worlds.length, packets: 0, transitions: 0,
    readings: 0, panoramic: 0, submissions: 0, winningSubmissions: 0 };
  requireThat(worlds.length > 0, 'Empty domain');
  for (const w of worlds) {
    const tiles = w.skin === 0 ? ['00', '01', '10', '11'] : ['10', '11', '01', '00'];
    const root = start({ ...w });
    const { frame } = observe(root);
    const masks = { 0: patch(frame, 16, 6), 1: patch(frame, 46, 6),
      '?': 0b01001_10010_00100_01001_10010 };
    requireThat(new Set([0, ...Object.values(masks)]).size === 4, 'Unreadable samples');

    function visit(state, path, split, status, reading) {
      const step = path.length;
      const packet = observe(state);
      stats.packets++;
      try {
        checkPacket(packet, step, status);
        checkArtwork(packet.frame, step, tiles, masks, reading);
      } catch (error) {
        throw Error(JSON.stringify(w) + ' / ' + (path || 'L1') + ' / ' + error.message);
      }
      if (status !== 'NOT_FINISHED') return;
      for (const [name, click] of Object.entries(clicks)) {
        const tile = tiles['abcd'.indexOf(name)];
        const side = 'LR'.indexOf(name);
        let next = 'GAME_OVER', separated = split, display = reading;
        if (step < 2 && name === 'C') {
          display = { text: step === 0 ? '00' : '11', dual: false };
          stats.readings++;
          next = 'NOT_FINISHED';
        } else if (step === 2 && tile === '01') {
          display = null;
          next = 'NOT_FINISHED';
        } else if (step >= 3 && tile) {
          stats.submissions++;
          if (tile === w.pair) {
            stats.winningSubmissions++;
            next = 'WIN';
          }
        } else if (step >= 3 && side >= 0) {
          display = expectedRead(w, side, split);
          stats.readings++;
          if (display.dual) stats.panoramic++;
          if (side === w.fork) separated = true;
          if (step < 5) next = 'NOT_FINISHED';
        }
        stats.transitions++;
        visit(act(state, click), path + (name === 'miss' ? '.' : name),
          separated, next, display);
      }
    }
    visit(root, '', false, 'NOT_FINISHED', null);
  }
  return stats;
}
