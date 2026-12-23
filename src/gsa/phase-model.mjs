import {
  measurePeriodicSums,
  periodicOffsets,
  periodicTargetDomain,
} from '../logos-engine/v6-periodic-sums.ts';
import { parts } from './causal-relations.mjs';
import { point, move, only, same } from './skill-geometry.mjs';
import { plan } from './skill-planning.mjs';

const mod = (x, p) => ((x % p) + p) % p;
const mid = (t) => [t.x + Math.floor(t.w / 2), t.y + Math.floor(t.h / 2)];
export function phaseRoute(periods, targets, selected, commands, left) {
  const goals = new Set(targets.map((t) => t.join()));
  return plan(
    { q: periods.map(() => 0), selected },
    {
      left,
      limit: 20000,
      id: (t) => [t.selected, ...t.q].join(),
      goal: (t) => goals.has(t.q.join()),
      expand: ({ q, selected }) =>
        commands(selected).map(({ action, select = selected, delta, name }) => ({
          action,
          name,
          delta,
          state: { selected: select, q: q.map((x, i) => mod(x + delta[i], periods[i])) },
        })),
    },
  );
}

// Combine the preimages of measured sums with controllable transformations.
// A reflected button pair suggests inverse operators. Its gains are provisional.
function selector(rows, toggles, base) {
  if (!toggles || !base) return;
  const framed = toggles.flatMap(([t], i) => {
    const ink = rows[t.y - 1]?.[t.x - 1];
    return ink !== rows[0][0] &&
      ink != null &&
      [t.y - 1, t.y + t.h].every((y) => [t.x - 1, t.x + t.w].every((x) => rows[y]?.[x] === ink))
      ? [i]
      : [];
  });
  if (framed.length === 1) base.selected = framed[0];
  return base;
}
export class Phase {
  boundary() {
    this.base = null;
    this.effects = new Map();
    this.stop = false;
  }
  propose({ rows, o, left }, control) {
    if (this.stop || !only({ o }, '3467', '346')) return;
    const measured = measurePeriodicSums(rows),
      s = this.base ? selector(rows, this.toggles, measured) : measured;
    if (!s || s.selected == null || !s.detectors.length) return;
    if (!this.base) {
      const header = parts(rows).filter(
        (t) => t.y + t.h < s.tracks[0].top && t.size === t.w * t.h && t.w > t.h && t.h >= 2,
      );
      this.toggles = s.tracks.map((t) => header.filter((p) => p.ink === t.color));
      if (this.toggles.some((t) => t.length !== 1)) return;
      const domain = periodicTargetDomain(s);
      if (!domain?.targets.length || domain.proof.status !== 'COMPLETE') return;
      this.targets = domain.targets;
      this.base = s;
      this.shared = s.controls.slice().sort((a, b) => a.point[0] - b.point[0]);
    }
    const offset = periodicOffsets(this.base, s);
    if (!offset) return;
    const periods = s.tracks.map((t) => t.period);
    const targets = this.targets.map((t) => t.map((x, i) => mod(x - offset[i], periods[i])));
    const commands = (selected) => {
      const out = [];
      for (const dir of [-1, 1]) {
        const name = 'local/' + selected + '/' + dir;
        out.push({
          name,
          action: move(dir < 0 ? 3 : 4),
          delta: this.effects.get(name) ?? periods.map((_, i) => (i === selected ? dir : 0)),
        });
        if (this.shared.length === 2) {
          const button = 'shared/' + dir;
          out.push({
            name: button,
            action: point(this.shared[dir < 0 ? 0 : 1].point),
            delta: this.effects.get(button) ?? periods.map(() => dir),
          });
        }
      }
      for (const [i, t] of this.toggles.entries())
        if (i !== selected)
          out.push({ name: 'select', select: i, action: point(mid(t[0])), delta: periods.map(() => 0) });
      return out;
    };
    const result = phaseRoute(periods, targets, s.selected, commands, left),
      a = result.path?.[0];
    if (!a) return;
    const trace = {
      hypothesis: 'periodic-' + a.name.split('/')[0],
      nodes: result.nodes,
      alternatives: result.alternatives,
      length: result.cost,
      targets: targets.length,
      revised: this.effects.has(a.name),
    };
    return {
      action: a.action,
      trace,
      verify: (b, won) => {
        if (won) return true;
        const later = selector(b.rows, this.toggles, measurePeriodicSums(b.rows));
        const effect = later && periodicOffsets(s, later);
        if (!effect || later.selected !== a.state.selected) {
          this.stop = true;
          return false;
        }
        if (a.name !== 'select' && control !== 'uncalibrated') this.effects.set(a.name, effect);
        return same(effect, a.delta);
      },
    };
  }
}
