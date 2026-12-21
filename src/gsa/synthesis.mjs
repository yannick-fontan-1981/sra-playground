// Synthesis over observed fingerprints. No external examples or stored command strings.
import { measureOccurrenceScene } from '../logos-engine/v6-occurrence-scene.ts';
import { hasMeter, identifyShapes, changedIndicator } from '../sic/occurrence-recall.ts';
import {
  measureReductionScene,
  reductionPoint,
  reductionGeometry,
  retainedReductionScene,
} from '../logos-engine/v6-invited-reduction.ts';
import { captureInvitations, captureCellInk } from '../sic/invited-capture.ts';
import { choose } from './live.mjs';

const click = ([x, y]) => ({ action_ref: 'ACTION6', data: { x, y } });
function read(b, calibration = null) {
  for (const inferIntegerScale of [false, true]) {
    const raw = measureOccurrenceScene(b.rows, b.o, calibration, {
      allowNarrowerForeground: true,
      readOccludedIndicators: true,
      inferIntegerScale,
    });
    if (raw?.occurrences.length && raw.occurrences.length <= 16 && hasMeter(raw)) return identifyShapes(raw);
  }
}
const features = ['shape', 'rotationClass', 'scaledShape', 'scaledRotationClass'];
export function induce(previous, current) {
  const programs = [];
  for (const [role, reference] of Object.entries(previous)) {
    if (!reference.length) continue;
    for (const feature of features)
      for (const color of [false, true]) {
        if (!reference.every((x) => x[feature]) || !current.every((x) => x[feature])) continue;
        const match = current.map((x) =>
          reference.some((y) => x[feature] === y[feature] && (!color || x.color === y.color)),
        );
        for (const equal of [true, false]) {
          const hits = current.filter((_, i) => match[i] === equal);
          const name = [role, feature, +color, +equal].join('/');
          programs.push({ name, hits });
        }
      }
  }
  return programs;
}

export class Correspondence {
  boundary() {
    this.prev = null;
    this.disabled = false;
    this.seen = [];
    this.rejected = new Set();
    this.score = new Map(this.retained ?? []);
    this.calibration = this.prior ?? null;
  }
  predict(b, run) {
    if (this.disabled) return;
    const scene = read(b, this.calibration);
    if (!scene || this.prev?.key === scene.key) return;
    const items = scene.occurrences,
      marked = items.filter((x) => x.marked);
    const programs = this.prev ? induce(this.prev.roles, items) : [];
    // Transfer the prior to a coarser equivalence only when the scale is observed.
    if ((scene.calibration.foreground_scale ?? 1) > 1) {
      for (const { name } of programs) {
        const parent = name
          .replace('/scaledShape/', '/shape/')
          .replace('/scaledRotationClass/', '/rotationClass/');
        if (name !== parent && !this.score.has(name) && this.score.has(parent) && !this.rejected.has(parent))
          this.score.set(name, this.score.get(parent));
      }
    }
    const ranked = programs
      .filter((p) => !this.rejected.has(p.name) && p.hits.length === 1)
      .sort((a, b) => (this.score.get(b.name) ?? 0) - (this.score.get(a.name) ?? 0));
    const evidence = ranked.filter((p) => this.score.has(p.name));
    let chosen =
      marked.length === 1 ? marked[0] : !this.prev && this.retained && items.length === 1 ? items[0] : null;
    const certified = !!chosen;
    if (!chosen && this.prev && !marked.length) {
      if (run) {
        const proposals = items.flatMap((item, i) => {
          const voters = evidence.filter((p) => p.hits[0] === item);
          if (!voters.length) return [];
          const top = voters.filter((p) => this.score.get(p.name) === this.score.get(evidence[0].name));
          return [
            {
              id: 'p' + i,
              item,
              for: top.map((p) => p.name),
              against: evidence
                .filter(
                  (p) => p.hits[0] !== item && this.score.get(p.name) === this.score.get(evidence[0].name),
                )
                .map((p) => p.name),
              cost: 1,
              effect: 'advance',
              needs: ['verified', 'unique'],
              have: top.length ? ['verified', 'unique'] : ['unique'],
            },
          ];
        });
        if (proposals.length) chosen = choose(run, b.o.observation_ref, proposals)?.item;
      } else {
        const plain = items.filter((x) => this.prev.roles.previous.some((y) => y.shape === x.shape));
        if (plain.length === 1) chosen = plain[0];
      }
    }
    if (!chosen) return;
    const me = this;
    return {
      rule: certified ? 'framed-observation' : 'induced-correspondence',
      cost: 1,
      support: 4,
      command: click(chosen.point),
      operations: ['R02'],
      program: evidence.find((p) => p.hits[0] === chosen)?.name,
      victory() {
        const { indicator_boxes, ...scale } = scene.calibration;
        me.prior = scale;
        me.retained = [...me.score].filter(([name]) => !me.rejected.has(name));
      },
      test(next) {
        const after = read(next, scene.calibration);
        if (!after || changedIndicator(scene, after) === null) {
          me.disabled = true;
          return false;
        }
        for (const p of programs) {
          if (!p.hits.includes(chosen)) me.rejected.add(p.name);
          else if (p.hits.length === 1) me.score.set(p.name, 1 + (me.score.get(p.name) ?? 0));
        }
        me.seen.push(...items);
        me.calibration = scene.calibration;
        me.prev = {
          key: scene.key,
          roles: {
            previous: items,
            chosen: [chosen],
            unchosen: items.filter((x) => x !== chosen),
            seen: me.seen,
          },
        };
        return true;
      },
    };
  }
}

const key = JSON.stringify;
const midpoint = ([x, y], [i, j]) => [(x + i) / 2, (y + j) / 2];
// Hypothesis: a highlighted landing consumes an intervening body. Replan after every observation.
export function reductionPlan(s, limit) {
  const visited = new Set(),
    plans = [];
  function search(bodies, path) {
    if (bodies.size === 1) {
      plans.push(path);
      return;
    }
    const state = [...bodies].sort().join('/');
    if (path.length >= limit || visited.has(state) || visited.size >= 2048 || plans.length >= 12) return;
    visited.add(state);
    for (const a of bodies)
      for (const m of bodies) {
        if (a === m) continue;
        const from = JSON.parse(a),
          over = JSON.parse(m),
          to = over.map((x, i) => 2 * x - from[i]);
        if (
          Math.max(...over.map((x, i) => Math.abs(x - from[i]))) !== 1 ||
          !s.cells.has(key(to)) ||
          bodies.has(key(to))
        )
          continue;
        const next = new Set(bodies);
        next.delete(a);
        next.delete(m);
        next.add(key(to));
        search(next, [...path, { from, to }]);
      }
  }
  search(new Set(s.bodies.keys()), []);
  return plans;
}

export class Reduction {
  boundary() {
    this.stopped = false;
    this.geometry = null;
    this.focus = null;
    this.tried = new Set();
  }
  async predict(b, run) {
    if (this.stopped) return;
    const s = await retainedReductionScene(b.rows, this.geometry);
    if (!s || s.bodies.size > 16 || s.bodies.size < 2 || s.cells.size > 160) {
      this.stopped = true;
      return;
    }
    if (!this.geometry) {
      this.geometry = reductionGeometry(s);
      this.bases = [
        ...new Set([...s.cells].filter(([k]) => !s.bodies.has(k)).map(([, v]) => captureCellInk(v))),
      ];
    }
    const dest = captureInvitations(s, this.bases);
    const sources = [...s.bodies.keys()].map((x) => JSON.parse(x)).filter((x) => !this.tried.has(key(x)));
    const options = this.focus && dest.length ? dest : sources;
    if (!options.length) return;
    const plans = run ? reductionPlan(s, b.left) : [];
    const proposals = options.map((cell, i) => {
      const matching = plans.filter(([a]) =>
        this.focus && dest.length
          ? key(a.from) === key(this.focus) && key(a.to) === key(cell)
          : key(a.from) === key(cell),
      );
      const over = this.focus && dest.length && s.bodies.has(key(midpoint(this.focus, cell)));
      return {
        id: 'p' + i,
        cell,
        for: ['visible', ...(over ? ['midpoint'] : []), ...matching.map((_, j) => 'route' + j)],
        against: [],
        cost: 1,
        needs: ['visible'],
        have: ['visible'],
        effect: 'advance',
      };
    });
    const winner = run ? choose(run, b.o.observation_ref, proposals) : proposals[0];
    if (!winner) return;
    const cell = winner.cell,
      landing = !!(this.focus && dest.length);
    return {
      rule: landing ? 'reduction-landing' : 'reduction-probe',
      operations: ['R02'],
      support: 4,
      cost: 1,
      command: click(reductionPoint(s, cell)),
      program: plans.length ? 'midpoint/closure' : 'reveal',
      test: async (next) => {
        const after = await retainedReductionScene(next.rows, this.geometry);
        if (!after) {
          this.stopped = true;
          return false;
        }
        if (landing) {
          this.focus = null;
          if (after.bodies.size !== s.bodies.size - 1 || !after.bodies.has(key(cell))) {
            this.stopped = true;
            return false;
          }
          if (captureInvitations(after, this.bases).length) this.focus = cell;
          this.tried.clear();
          return true;
        }
        this.tried.add(key(cell));
        this.focus = cell;
        return captureInvitations(after, this.bases).length > 0;
      },
    };
  }
}
