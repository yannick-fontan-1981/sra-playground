// Composition on separated layers. The simplest cycle must explain every
// known position. A single repeat is weak evidence and requires another
// discriminating constraint. Motion can persist behind a partial occlusion.
import {
  visualLayout,
  visualInterior,
  explainVisual,
  visualSequenceConfiguration,
} from '../logos-engine/v6-visual-sequences.ts';
import { point, only, range } from './skill-geometry.mjs';
const mask = (r, ink) =>
  r.flatMap((row, j) => row.flatMap((v, i) => (v === ink ? [j * row.length + i] : [])));
const signature = (a) => a.join('.');
const mod = (x, n) => ((x % n) + n) % n;
function periodic(known, index) {
  for (let period = 1; period < known.length - 1; period++) {
    const table = new Map();
    let support = 0;
    for (const [j, a] of known.entries()) {
      if (a === null) continue;
      const token = signature(a),
        prior = table.get(j % period);
      if (prior === undefined) table.set(j % period, token);
      else if (prior === token) support++;
      else {
        support = -1;
        break;
      }
    }
    if (support > 0 && table.size === period)
      return { kind: 'cycle', period, support, value: table.get(index % period) };
  }
}
function reflected(known, index, w, h) {
  if (known.some((a) => a !== null && !a.length)) return;
  const start = known.find((a) => a !== null);
  const axes = [(v) => v % w, (v) => Math.floor(v / w)];
  const pos = known.map((a) => a && axes.map((f) => Math.min(...a.map(f))));
  const offsets = (a, [x, y]) => a.map((v) => v - x - y * w);
  const origin = offsets(start, pos.find(Boolean));
  if (known.some((a, i) => a && signature(offsets(a, pos[i])) !== signature(origin))) return;
  const target = [];
  for (const [i, f] of axes.entries()) {
    const span = (i ? h : w) - 1 - Math.max(...origin.map(f)),
      values = new Set();
    if (!span) {
      target.push(0);
      continue;
    }
    const initial = pos.findIndex(Boolean);
    for (let v = -span; v <= span; v++) {
      const predict = (t) => span - Math.abs(mod(pos[initial][i] + (t - initial) * v, 2 * span) - span);
      if (pos.every((p, t) => !p || p[i] === predict(t))) values.add(predict(index));
    }
    if (values.size !== 1) return;
    target.push([...values][0]);
  }
  return {
    kind: 'reflect',
    support: known.length - 2,
    value: signature(origin.map((v) => v + target[0] + w * target[1])),
  };
}
function orbit(known, index, w, h) {
  const border = [
    ...range(w - 1),
    ...range(h - 1).map((i) => i * w + w - 1),
    ...range(w - 1).map((i) => w * h - 1 - i),
    ...range(h - 1).map((i) => (h - 1 - i) * w),
  ];
  const obs = known.flatMap((a, i) => (a?.length ? [[i, border.indexOf(a[0])]] : []));
  if (obs.length < 3 || known.some((a) => a?.length > 1) || obs.some(([, v]) => v < 0)) return;
  const result = new Set();
  for (let v = 1; v < border.length; v++) {
    const predict = (t) => mod(obs[0][1] + (t - obs[0][0]) * v, border.length);
    if (obs.every(([t, p]) => p === predict(t))) result.add(border[predict(index)]);
  }
  if (result.size === 1) return { kind: 'orbit', support: obs.length - 2, value: String([...result][0]) };
}
export function layerProgram(cards, index, options, bg) {
  const first = cards.find(Boolean);
  if (!first || cards.length < 4 || cards.length > 12 || options.length < 2 || options.length > 12) return;
  const h = first.length,
    w = first[0].length;
  if (
    w < 2 ||
    h < 2 ||
    [...cards, ...options].some((a) => a && (a.length !== h || a.some((r) => r.length !== w)))
  )
    return;
  const colors = new Set(cards.filter(Boolean).flat(2));
  colors.delete(bg);
  const evidence = [];
  for (const ink of colors) {
    const known = cards.map((t) => t && mask(t, ink));
    if (known.filter((a) => a?.length).length < 2) continue;
    const model = orbit(known, index, w, h) ?? reflected(known, index, w, h) ?? periodic(known, index);
    if (!model) continue;
    const matches = options.map((t) => signature(mask(t, ink)) === model.value);
    if (matches.some(Boolean) && !matches.every(Boolean))
      evidence.push({ kind: model.kind, support: model.support, matches });
  }
  if (evidence.length < 2 || !evidence.some((t) => t.support >= 2)) return;
  let valid = range(options.length);
  const used = [];
  for (const strong of [true, false]) {
    const laws = evidence.filter((e) => e.support >= 2 === strong);
    valid = valid.filter((i) => laws.every((e) => e.matches[i]));
    used.push(...laws);
    if (!valid.length) return;
    if (valid.length === 1 && used.length > 1) break;
  }
  if (valid.length !== 1) return;
  return {
    choice: valid[0],
    reasons: used.map((e) => e.kind),
    support: used.reduce((s, e) => s + e.support, 0),
  };
}
export class Layers {
  boundary() {
    this.observing = false;
    this.rejected = false;
  }
  async propose({ rows, o }) {
    if (this.rejected || !only({ o }, '1234567', '6')) return;
    const f = (await visualLayout(o, rows)) ?? (await visualLayout(o, rows, true));
    if (!f || f.options.length > 12 || f.active.rasters.length > 12) return;
    this.observing = true;
    const { active, options, background } = f;
    const cards = active.rasters.map((v, i) => (i === active.missing ? null : v));
    const program = layerProgram(
      cards,
      active.missing,
      options.map((x) => x.raster),
      background,
    );
    if (!program) return;
    // Preserve the pre-existing, better supported proof when one is available.
    const proofs = await Promise.all(
      options.map((t) =>
        explainVisual(cards, active.missing, t.raster, background, visualSequenceConfiguration()),
      ),
    );
    if (proofs.filter(Boolean).length === 1) return;
    const chosen = options[program.choice],
      [l, t, r, b] = chosen.box;
    const target = active.boxes[active.missing];
    return {
      action: point([Math.floor((l + r) / 2), Math.floor((t + b) / 2)]),
      trace: {
        hypothesis: 'conjoined-layers',
        nodes: program.reasons.length * options.length,
        alternatives: options.length,
        roles: program.reasons,
        support: program.support,
      },
      verify: (next, won) => {
        const success =
          won || JSON.stringify(visualInterior(next.rows, target)) === JSON.stringify(chosen.raster);
        this.rejected = !success;
        return success;
      },
    };
  }
}
