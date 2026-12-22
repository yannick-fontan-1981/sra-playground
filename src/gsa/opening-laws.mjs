import { MotionTree } from './motion-tree.mjs';
import { equal, stationary } from './learn-motion.mjs';
import { moves } from './observable-properties.mjs';
import { contact } from './projected-contact.mjs';
import { induce, inspect } from './applicability.mjs';
const directions = [
  [0, 0],
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
  [0, 0],
  [0, 0],
];
const scale = (v, n) => v.map((z) => z * n);
const mode = (arr) =>
  [...Map.groupBy(arr, (v) => v)].sort((a, b) => b[1].length - a[1].length || a[0] - b[0])[0]?.[0];
const size = (t) => [t.bbox[2] - t.bbox[0] + 1, t.bbox[3] - t.bbox[1] + 1];

// No history, track handle, game name or outcome is an input to a law.
// A role is identified locally by a unique colour/shape binding.
export function opening(frame, command, legal) {
  const tree = new MotionTree(frame);
  const all = [...tree.tracks.entries()];
  const spans = all.map(([, p]) => Math.max(...size(p)));
  const pitch = mode(spans);
  const result = [];
  for (const [role, p] of all) {
    const [w, h] = size(p),
      [x, y, r, b] = p.bbox;
    const dir = directions[command.id] ?? stationary;
    const extent = dir[0] ? w : h;
    const limits = [
      [-x, -y],
      [frame[0].length - r - 1, frame.length - b - 1],
    ];
    const valid = (v) => v.every((z, i) => z >= limits[0][i] && z <= limits[1][i]);
    const forward = scale(dir, extent);
    const pointer = command.data;
    const centre = [(x + r) / 2, (y + b) / 2];
    const siblings = all.filter(([, q]) => q !== p);
    const offsets = siblings.map(([, q]) => [
      (q.bbox[0] + q.bbox[2]) / 2 - centre[0],
      (q.bbox[1] + q.bbox[3]) / 2 - centre[1],
    ]);
    const distances = offsets
      .flat()
      .map(Math.abs)
      .filter((v) => v > 0 && Number.isInteger(v));
    const stride = mode(distances) ?? extent;
    const near = offsets
      .filter((v) => v.every(Number.isInteger) && v.every((z, i) => (dir[i] ? z * dir[i] > 0 : !z)))
      .sort((a, b) => Math.hypot(...a) - Math.hypot(...b))[0];
    const inputs = {
      extent: forward,
      unit: dir,
      wide: scale(dir, Math.max(w, h)),
      short: scale(dir, Math.min(w, h)),
      pitch: scale(dir, pitch),
      stride: scale(dir, stride),
      gap: near,
      reverse: scale(forward, -1),
      adjacent: scale(dir, extent + 1),
      pointer: pointer ? [pointer.x - Math.floor(centre[0]), pointer.y - Math.floor(centre[1])] : null,
    };
    const programs = {};
    for (const [k, v] of Object.entries(inputs)) if (v && moves(v) && valid(v)) programs[k] = v;
    const peers = siblings.filter(([, q]) => equal(size(q), [w, h]));
    const c = contact(frame, { limits, vectors: { response: forward } });
    const features = {
      ...c,
      vertical: !!dir[1],
      direction: !!moves(dir),
      hasPointer: legal.includes(6),
      point: !!pointer,
      targeted: !!pointer && pointer.x >= x && pointer.x <= r && pointer.y >= y && pointer.y <= b,
      only: !siblings.length,
      few: all.length <= 4,
      crowded: all.length >= 10,
      square: w === h,
      larger: Math.max(w, h) > pitch,
      typical: Math.max(w, h) === pitch,
      dense: p.area === w * h,
      open: p.area * 2 < w * h,
      oneAxis: Math.min(w, h) === 1,
      centred: x + r === frame[0].length - 1 || y + b === frame.length - 1,
      edge: !valid(forward),
      margin: limits[0].includes(0) || limits[1].includes(0),
      uniqueSize: !peers.length,
      pair: peers.length === 1,
      axisPeer: !!near,
      otherInk: siblings.some(([, q]) => q.color === p.color),
      aligned: offsets.some((v) => v.includes(0)),
      narrow: w * 6 < frame[0].length && h * 6 < frame.length,
      smallest: siblings.every(([, q]) => q.area >= p.area),
      largest: siblings.every(([, q]) => q.area <= p.area),
    };
    result.push({ role, t: features, programs });
  }
  return result;
}
export function outcome(frame, next) {
  const tree = new MotionTree(frame);
  tree.forecast({ id: null });
  tree.observe(next);
  return new Map([...tree.tracks].filter(([, p]) => p.step).map(([k, p]) => [k, p.step]));
}

function aggregate(items) {
  const n = items.length,
    positive = items.filter((r) => moves(r.actual));
  const ranked = [];
  const byFold = Map.groupBy(items, (r) => r.f);
  for (const id of new Set(positive.flatMap((e) => Object.keys(e.programs)))) {
    let good = 0,
      bad = 0,
      groups = 0,
      net = 0,
      opposing = 0;
    for (const a of byFold.values()) {
      let gained = 0,
        lost = 0;
      for (const e of a)
        if (e.programs[id]) {
          if (equal(e.programs[id], e.actual)) gained++;
          if (!moves(e.actual)) lost++;
        }
      good += gained;
      bad += lost;
      groups += Number(gained > lost);
      opposing += Number(gained < lost);
      net += (gained - lost) / (a.length + 2);
    }
    if (good) ranked.push({ id, good, bad, groups, opposing, utility: net / (byFold.size + 2) });
  }
  ranked.sort((a, b) => b.good - a.good || b.utility - a.utility);
  return { n, moved: positive.length, p: (positive.length + 1) / (n + 2), ranked };
}
export function learnOpening(rows) {
  const events = Map.groupBy(rows, (r) => r.prefix);
  const training = rows.map((e) => ({
    ref: e.ref,
    t: e.t,
    f: e.f,
    y: moves(e.actual) ? 1 : 2,
    w: 1 / Math.sqrt(events.get(e.prefix).length),
  }));
  const model = induce(training);
  if (model.interrupted) throw Error('budget');
  const cells = new Map();
  for (const r of rows) {
    const leaf = inspect(model.tree, r.t);
    if (!cells.has(leaf)) cells.set(leaf, []);
    cells.get(leaf).push(r);
  }
  for (const [leaf, items] of cells) leaf.forecast = aggregate(items);
  return { model, prior: aggregate(rows), prototypes: prototypes(rows) };
}
export function forecastRole({ t, programs, ...rest }, fit) {
  if ('actual' in rest) throw Error('future');
  const leaf = inspect(fit.model.tree, t);
  const evidence = leaf.forecast ?? fit.prior;
  const valid = evidence.ranked.filter((e) => programs[e.id]);
  const top = valid[0],
    safe = valid
      .filter((e) => e.groups >= 2 && e.good > e.bad && e.utility > 0)
      .sort((a, b) => b.utility - a.utility)[0];
  const base = fit.prior.ranked.find((e) => programs[e.id]);
  const use = (e) => (e ? programs[e.id] : stationary);
  return {
    zero: stationary,
    geometry: programs.extent ?? stationary,
    prior: use(base),
    top: use(top),
    strict: use(safe),

    p: evidence.p,
    baseP: fit.prior.p,
    path: leaf.path,
    rule: safe?.id,
    hypothesis: top?.id,
  };
}

// Each context stores event counts, not the names or trajectories of games.
// Hamming-one backoff tolerates one difference in role or contact.
function prototypes(rows) {
  const features = Object.keys(rows[0].t).sort();
  const cells = new Map();
  for (const row of rows) {
    const key = features.map((k) => +row.t[k]).join('');
    if (!cells.has(key)) cells.set(key, new Map());
    const entries = cells.get(key);
    if (!entries.has(row.f)) entries.set(row.f, new Map());
    const events = entries.get(row.f);
    if (!events.has(row.prefix)) events.set(row.prefix, []);
    events.get(row.prefix).push(row);
  }
  const table = {};
  for (const [k, entries] of cells) {
    const compressed = [];
    for (const [fold, events] of entries) {
      const hits = {};
      let rest = 0;
      for (const group of events.values())
        for (const r of group) {
          if (!moves(r.actual)) rest += 1 / group.length;
          for (const [id, v] of Object.entries(r.programs))
            if (equal(v, r.actual)) hits[id] = (hits[id] ?? 0) + 1 / group.length;
        }
      compressed.push({ fold, n: events.size, rest, hits });
    }
    table[k] = compressed;
  }
  return { features, table };
}
export function suggest({ t, programs, ...rest }, fit) {
  if ('actual' in rest) throw Error('future');
  const { features, table } = fit.prototypes;
  const key = features.map((k) => +t[k]).join('');
  const groups = new Map();
  const record = (slot, w) => {
    for (const e of table[slot] ?? []) {
      const g = groups.get(e.fold) ?? { n: 0, rest: 0, hits: {} };
      g.n += e.n * w;
      g.rest += e.rest * w;
      for (const [id, n] of Object.entries(e.hits)) g.hits[id] = (g.hits[id] ?? 0) + w * n;
      groups.set(e.fold, g);
    }
  };
  record(key, 1);
  for (let i = 0; i < key.length; i++)
    record(key.slice(0, i) + (key[i] === '0' ? '1' : '0') + key.slice(i + 1), 0.5);
  const options = [];
  for (const [id, v] of Object.entries(programs)) {
    let gain = 0,
      hits = 0;
    const supporters = [];
    for (const [f, g] of groups) {
      const n = g.hits[id] ?? 0;
      if (n > g.rest) supporters.push(f);
      hits += n;
      gain += (n - g.rest) / (g.n + 1);
    }
    if (hits) options.push({ id, v, hits, supporters, margin: gain / (groups.size + 1) });
  }
  options.sort((a, b) => b.margin - a.margin || b.hits - a.hits);
  const proposal = options[0],
    move = proposal && proposal.margin > 0 && proposal.hits >= 1;
  return {
    rule: proposal?.id,
    margin: proposal?.margin,
    donors: proposal?.supporters ?? [],
    proposed: proposal?.v ?? stationary,
    transfer: move ? proposal.v : stationary,
  };
}
