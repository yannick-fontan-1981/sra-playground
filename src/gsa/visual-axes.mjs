// A strip of repeated ticks is both a progress cue and a local reference.
// Its edge gives a normal. Change between two credited panels identifies
// a starting end. A cue is recomputed on every new panel, never from a key.
import { separatedBand } from './margin-bands.mjs';
function groups(line) {
  const back = line[0],
    parts = [];
  if (line.at(-1) !== back) return parts;
  let last;
  for (let i = 1; i < line.length; i++) {
    if (line[i] === back) last = undefined;
    else if (!last || last.ink !== line[i]) {
      last = { ink: line[i], start: i, len: 1 };
      parts.push(last);
    } else last.len++;
  }
  return parts;
}
// A ruler with tall ticks can also be a grid. Accept it as a marginal
// reference only when the same band contains a separate, longer bar
// and both components share the same top and bottom. The bar may have
// several colours. Its length and position, not its ink, are evidence.
function pairedBar(rows, y, j, back, left, right, pitch) {
  if (y < 1 || j + 1 >= rows.length) return false;
  const row = rows[j];
  for (let k = y; k < j; k++) if (row.some((v, i) => rows[k][i] !== v)) return false;
  if ([y - 1, j + 1].some(k => !rows[k].every(v => v === back))) return false;
  const sides = new Set();
  for (let i = 0; i < row.length;) {
    if (row[i] === back) { i++; continue; }
    const start = i;
    while (i < row.length && row[i] !== back) i++;
    if (i - start < Math.max(j - y + 2, pitch * 2)) continue;
    if (i <= left) sides.add(-1);
    if (start > right) sides.add(1);
  }
  return sides.size === 1;
}
function tickSets(rows, allowSmall = false, paired = false) {
  const h = rows.length,
    w = rows[0].length;
  const strips = [];
  for (let j = h - 1; j >= h - Math.ceil(h / 8); j--) {
    const r = rows[j],
      back = r[0];
    if (j + 1 < h && r.every((v, i) => rows[j + 1][i] === v)) continue;
    const a = groups(r);
    for (let i = 0; i + 3 < a.length; i++) {
      const first = a[i],
        len = first.len,
        pitch = a[i + 1].start - first.start;
      if (pitch <= len || pitch > len * 3) continue;
      let n = 1;
      while (i + n < a.length && a[i + n].len === len && a[i + n].start === first.start + pitch * n) n++;
      if (n < 4) continue;
      const l = first.start - 1,
        end = a[i + n - 1].start + len;
      let y = j;
      const region = r.slice(l, end + 1);
      while (y > 0 && region.every((v, k) => rows[y - 1][l + k] === v)) y--;
      const onBack = (k) => !rows[k] || region.every((_, idx) => rows[k][l + idx] === back);
      if (!onBack(y - 1) || !onBack(j + 1) || region[0] !== back || region.at(-1) !== back) continue;
      const ticks = a.slice(i, i + n),
        inks = ticks.map((p) => p.ink);
      if (new Set(inks).size > 3 || inks.some((v, k) => k > 0 && v !== inks[k - 1] && inks.indexOf(v) < k))
        continue;
      const height = j + 1 - y;
      if (!allowSmall && len * height < 2) continue;
      if (paired ? height <= len * 2 || !pairedBar(rows, y, j, back, l, end, pitch)
        : height > len * 2) continue;
      // A single adjacent gauge often anchors the leading end even
      // when a progress indicator itself is centered.
      const bars = a.filter((p) => p.len > pitch);
      const anchor = bars.length === 1 ? bars[0].start >= end : undefined;
      strips.push({
        ticks: inks,
        pitch,
        len,
        height,
        offset: h - j - 1,
        start: first.start,
        end: w - end,
        back,
        anchor,
      });
      i += n - 1;
    }
  }
  return strips;
}
// The endpoints of a progress bar can be blank at the beginning. If
// indistinguishable, leave the direction provisional until it changes.
function locate(t, previous) {
  let reversed;
  if (previous) {
    const changed = t.ticks.map((v, i) => v !== previous.ticks[i]);
    if (changed[0] !== changed.at(-1) && previous.ticks.every((v) => v === previous.ticks[0]))
      reversed = changed.at(-1);
    else reversed = previous.reverseX;
  }

  if (reversed == null && Math.abs(t.start - t.end) >= t.pitch) reversed = t.start > t.end;
  if (reversed == null) reversed = t.anchor;
  if (reversed == null) {
    const a = t.ticks,
      before = a.slice(1).every((v) => v === a.at(-1)),
      after = a.slice(0, -1).every((v) => v === a[0]);
    if (before !== after) reversed = after;
  }
  if (reversed == null && t.start !== t.end) reversed = t.start > t.end;
  return reversed;
}
const transpose = (rows) => rows[0].map((_, i) => rows.map((r) => r[i]));
function* margins(rows) {
  for (const swap of [false, true]) {
    const axes = swap ? transpose(rows) : rows;
    for (const reverseY of [false, true]) {
      const local = reverseY ? axes.slice().reverse() : axes;
      yield { swap, reverseY, local };
    }
  }
}
// A small periodic mark is weak spatial evidence. Two equal, adjacent
// displacements of its change front, each after a public credit, determine
// the direction. Do not assume the end nearest the margin is the start.
export class ProgressEvidence {
  constructor() {
    this.strips = new Map();
  }

  examine(rows, completed) {
    const continuous = Number.isInteger(completed) && completed === this.completed + 1;
    const current = new Map();
    const supported = [];
    for (const { swap, reverseY, local } of margins(rows)) {
      for (const t of tickSets(local, true)) {
        const shape = [swap, reverseY, local.length, local[0].length, t.pitch,
          t.ticks.length, t.len, t.height, t.offset, t.start, t.end, t.back].join();
        const last = continuous && this.strips.get(shape);
        const next = { ticks: t.ticks };
        current.set(shape, next);
        if (!last) continue;
        const changed = t.ticks.flatMap((ink, i) => ink === last.ticks[i] ? [] : [i]);
        const width = changed.length;
        if (!width || width > 2 || changed.at(-1) - changed[0] + 1 !== width) continue;
        const pos = changed[0];
        const prior = last.front;
        const step = prior && pos - prior.pos;
        if (prior && prior.width === width && step === prior.direction) {
          next.front = { ...prior, pos, support: prior.support + 1 };
          supported.push({ swap, reverseY, reverseX: step < 0, ticks: t.ticks,
            support: next.front.support, evidence: 'advancing strip' });
        } else if (pos === 0 || pos + width === t.ticks.length) {
          next.front = { pos, width, direction: pos === 0 ? 1 : -1, support: 1 };
        }
      }
    }
    this.strips = current;
    this.completed = completed;
    const distinct = new Set(supported.map((t) => [t.swap, t.reverseY, t.reverseX].join()));
    if (distinct.size === 1) return supported[0];
  }
}

// Compare whole strips, rather than the most conspicuous single patch.
// A new candidate has to be strictly longer in ticks and no worse on
// density, thickness or edge distance. Never drop a tracked candidate.
function dominates(b, a) {
  return (
    b.ticks.length > a.ticks.length &&
    b.len * a.pitch >= a.len * b.pitch &&
    b.height >= a.height &&
    b.offset <= a.offset
  );
}
function ruler(rows, prior, populated, paired = false) {
  const markers = new Map();
  const options = [];
  for (const { swap, reverseY, local } of margins(rows)) {
    for (const t of tickSets(local, false, paired)) {
      const shape = [
        swap,
        reverseY,
        t.pitch,
        t.ticks.length,
        t.len,
        t.height,
        t.offset,
        t.start,
        t.end,
        t.back,
      ].join();
      const previous = prior?.shape === shape ? prior : undefined;
      if (populated) markers.set(shape, t);
      const reverseX = locate(t, previous);
      // Prefer a continuing strip, then a multicolour sequence, then
      // the outermost one. Reject unresolved, equally salient axes.
      const strength = Number(!!previous) * 4 + Number(new Set(t.ticks).size > 1) * 2 + 1 / (1 + t.offset);
      options.push({ swap, reverseX, reverseY, shape, ticks: t.ticks, evidence: paired ? 'ticks beside bar' : 'progress strip', strength });
    }
  }
  if (populated && !options.some((o) => o.shape === prior?.shape)) {
    const front = options.filter(
      (a) => !options.some((b) => dominates(markers.get(b.shape), markers.get(a.shape))),
    );
    options.splice(0, options.length, ...front);
  }
  options.sort((a, b) => b.strength - a.strength);
  if (options.length === 1 || options[0]?.strength > options[1]?.strength) return options[0];
}
// A continuous edge gauge sometimes repeats its ink on a framed mark
// near the opposite edge. Prefer the end adjacent to that isolated mark.
function gauge(rows) {
  const options = [];
  for (const { swap, reverseY, local } of margins(rows)) {
    const line = local.at(-1),
      w = line.length,
      ink = line[Math.floor(w / 2)];
    const count = line.filter((v) => v === ink).length;
    if (count < w * 0.8 || local.at(-2).some((v) => v === ink)) continue;
    if (!line.slice(0, count).every((v) => v === ink) && !line.slice(-count).every((v) => v === ink))
      continue;
    for (const reverseX of [true, false]) {
      const at = (x, y) => local[y][reverseX ? w - 1 - x : x];
      const bound = Math.min(w, local.length) >> 2;
      const marks = [];
      for (let y = 1; y < bound; y++)
        for (let x = 1; x < bound; x++) {
          if (at(x, y) !== ink || at(x - 1, y) === ink || at(x, y - 1) === ink) continue;
          let n = 1;
          while (n < bound && at(x + n, y) === ink) n++;
          if (n < 3 || n === bound || n + y >= bound * 2) continue;
          let outline = true;
          for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
              const rim = i === 0 || i === n - 1 || j === 0 || j === n - 1;
              if (rim !== (at(x + i, y + j) === ink)) outline = false;
            }
          if (outline) marks.push([x, y, n]);
        }
      if (marks.length === 1)
        options.push({ swap, reverseX, reverseY, evidence: 'edge gauge and matching frame' });
    }
  }
  if (options.length === 1) return options[0];
}
// A seam need not be vertical. With two different flanks and equal
// opposing twins, compare them across the seam instead of along it.
function flanks(rows) {
  const h = rows.length,
    w = rows[0].length;
  const top = rows.slice(1, -1);
  const pair = top.find((row) => row[0] !== row.at(-1));
  if (!pair) return false;
  const [a, b] = [pair[0], pair.at(-1)];
  return (
    top.filter((row) => row[0] === a && row.at(-1) === b).length > h * 0.8 &&
    top.some((row) => row.every((v, i) => v === (i < w / 2 ? a : b)))
  );
}
export function readBasis(rows, prior, populated = false) {
  const ref = ruler(rows, prior, populated) ?? gauge(rows);
  if (ref) return ref;
  if (!flanks(rows) && flanks(transpose(rows)))
    return { swap: true, evidence: 'transverse seam', splitOnly: true };
}

// The model works in its own axes. Decisions, costs, command sequences
// and the return check stay paired with the public observation. Never
// hand a local click to the engine or mutate a shared board.
export function coordinates({ swap, reverseX, reverseY, evidence }, width, height) {
  const w = swap ? height : width,
    h = swap ? width : height;
  function point([i, j]) {
    const x = reverseX ? w - 1 - i : i,
      y = reverseY ? h - 1 - j : j;
    return swap ? [y, x] : [x, y];
  }
  const axis = (negative, positive, flipped) => (flipped ? [positive, negative] : [negative, positive]);
  const mapping = [
    0,
    ...axis(swap ? 3 : 1, swap ? 4 : 2, reverseY),
    ...axis(swap ? 1 : 3, swap ? 2 : 4, reverseX),
  ];
  const id = (d) => mapping[d] ?? d;
  const external = (v) => (Array.isArray(v) ? point(v) : id(v));
  function board(b) {
    let rows = swap ? transpose(b.rows) : b.rows;
    if (reverseY) rows = rows.slice().reverse();
    if (reverseX) rows = rows.map((row) => row.slice().reverse());
    const available_action_refs = b.o.available_action_refs
      .map((ref) => {
        const n = Number(ref.slice(6));
        return n >= 1 && n <= 4 ? 'ACTION' + mapping.indexOf(n) : ref;
      })
      .sort();
    return { rows, o: { ...b.o, available_action_refs }, left: b.left, inputs: [] };
  }
  function project(p) {
    if (!p) return;
    const d = Number(p.command.action_ref.slice(6));
    let data = p.command.data;
    if (d === 6) {
      const [x, y] = point([data.x, data.y]);
      data = { ...data, x, y };
    }
    const induction = { ...p.induction };
    for (const name of ['revision', 'strategy']) {
      const report = induction[name];
      if (!report) continue;
      // Model coordinates are intrinsic. The basis maps them back to the
      // public screen. Forecasts, unlike the model state, are public.
      induction[name] = {
        ...report,
        basis: { evidence, origin: point([0, 0]), directions: mapping.slice(1) },
        forecast: report.forecast.map(external),
      };
    }
    return {
      ...p,
      induction,
      command: { ...p.command, action_ref: 'ACTION' + id(d), data },
      test: p.test ? (after) => p.test(board(after)) : undefined,
    };
  }
  return { board, project, point, external };
}
export class VisualAxes {
  constructor({ populated = false, progress = false, compartments = false, paired = false } = {}) {
    this.paired = paired;
    this.compartments = compartments;
    this.populated = populated;
    this.progress = progress ? new ProgressEvidence() : undefined;
  }
  boundary() {
    this.last = this.fresh ? undefined : this.ref;
    this.ref = undefined;
    this.ready = false;
    this.map = undefined;
  }
  // Recompute only at a level boundary. Changing basis during a planned
  // movement would separate the model from its own pending return.
  prepare(b) {
    if (!this.ready) {
      this.ready = true;
      this.ref = this.progress?.examine(b.rows, b.o.levels_completed) ??
        readBasis(b.rows, this.last, this.populated);
      if (this.compartments && !this.ref) this.ref = separatedBand(margins(b.rows), this.last);
      if (this.paired && !this.ref) this.ref = ruler(b.rows, this.last, this.populated, true);
      if (this.ref && (this.ref.swap || this.ref.reverseX || this.ref.reverseY))
        this.map = coordinates(this.ref, b.rows[0].length, b.rows.length);
    }
  }
  proposer(b) {
    if (!this.disabled) this.prepare(b);
    const map = this.map;
    let local;
    return (model, split = false) => {
      if (!map || !!this.ref.splitOnly !== split) return model.propose(b);
      local ??= map.board(b);
      return map.project(model.propose(local));
    };
  }
}

// Reversible views expose the same frame to readers of physical points
// and symbolic strings. A reader can retain a basis for later observations.
export function* orientations(rows,fixed){
  for(const swap of [false,true])for(const reverseY of [false,true])for(const reverseX of [false,true]){
    if(fixed&&(swap!==fixed.swap||reverseY!==fixed.reverseY||reverseX!==fixed.reverseX))continue;
    const basis={swap,reverseX,reverseY};
    const map=coordinates(basis,rows[0].length,rows.length);
    const local=map.board({rows,o:{available_action_refs:[]}}).rows;
    yield {local,basis,point:map.point,axes:[1,2,3,4].map(d=>map.external(d))};
  }
}
