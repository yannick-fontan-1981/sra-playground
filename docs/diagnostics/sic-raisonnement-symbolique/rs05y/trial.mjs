import { field, measure, occupancy } from './field.mjs';
import { tiles } from '../rs05o/observe.mjs';
import { route } from '../rs05o/route.mjs';
import { supposer } from '../rs04/supposer.mjs';
import { inferControlTable } from '../../../../src/sic/inner-voice-control-table.ts';

const bits = (pose, inputs) => [...occupancy(pose, inputs)].map((x) => x === '1');
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
function reachable(model) {
  const cells = new Set([model.goals[0]]);
  for (const n of cells) for (const d of [1, -1, 64, -64]) if (model.floor.has(n + d)) cells.add(n + d);
  return cells;
}
function proof(ref, relation, available) {
  const contexte = ref,
    instant = 0,
    event = 'effect/' + relation.n,
    trial = 'together/' + relation.inputs.join(',');
  const conditions = relation.inputs.flatMap((n) => [
    ['condition', event, String(n)],
    ['variable', String(n)],
  ]);
  const facts = [...conditions, ['prévoit', 'joint', trial, 'change'], ['prévoit', 'fixed', trial, 'stable']];
  if (available) facts.push(['disponible', trial]);
  const hypotheses = supposer(
    facts.map((fait) => ({ fait, ref, contexte, instant })),
    { contexte, instant },
  );
  return ['C23', 'C13'].map((id) => hypotheses.find((t) => t.id === id));
}
export function investigate(mode = 'complete') {
  return ({ memory, rows, o, mark, diagonal, remaining }) => {
    const seed = o.observation_ref;
    const view = field(memory, rows, seed, mark, diagonal);
    if (!view) return;
    const { model, start, initial, relation, unknown, shape } = view;
    const first = tiles(rows, shape),
      { inputs, n } = relation;
    const mid = (shape.pitch ** 2 - 1) / 2;
    const templates = unknown.map((p) => first.get(p).cells);
    // A new pattern can act as cargo only provisionally. Crossing the marked surface
    // requires that the same pattern be visible again after displacement.
    if (
      templates.some(
        (t) =>
          !shape.mask.every((i) => i === mid || t[i] === memory.cargo[mid]) ||
          t[mid] === shape.floor ||
          t[mid] === shape.backing ||
          t[mid] === memory.cargo[mid] ||
          !t.every((x, i) => shape.mask.includes(i) || x === t[mid]),
      )
    )
      return;
    view.extraLoad = (t) => templates.some((a) => shape.mask.every((i) => a[i] === t.cells[i]));
    for (const q of unknown) {
      model.floor.add(q);
      start.loads.push(q);
    }
    start.loads.sort((a, b) => a - b);
    const other = o.available_action_refs.filter(
      (x) => x !== 'ACTION6' && !model.controls.some((c) => c.some((t) => t.action === x)),
    );
    const fixed = first.get(n).cells;
    const all = (s) => inputs.every((q) => s.loads.includes(q) || s.actors.includes(q));
    const weighted = (s) => inputs.every((q) => s.loads.includes(q));
    if (all(start) || !model.exchanges.some((t) => t?.cargo) || inputs.length > start.loads.length) return;
    const initialPlan = measure(view, weighted, remaining);
    if (!initialPlan.path) return;
    const plan = initialPlan.path.filter((t) => t.actor !== undefined);
    const attempt = plan.findIndex((t) => all(t.after));
    if (attempt < 0) return;
    const direct = mode === 'direct';
    const contrasts = [];
    if (!direct) {
      // Separate a cheap change to one input from a change that can distinguish
      // joint activation and an inert marking. Keep the cost of freeing the actors.
      const directions = bits(start, inputs);
      for (const [i, q] of inputs.entries()) {
        const test = measure(view, (s) => bits(s, inputs)[i] !== directions[i], remaining);
        if (!test.path) return;
        const after = test.path.at(-1).after;
        contrasts.push({
          control: q,
          cost: test.path.length,
          state: occupancy(after, inputs),
          joint: all(after),
          fixed: false,
        });
      }
    }
    const hypotheses = direct ? [] : proof(seed, relation, initialPlan.path.length <= remaining);
    if (!hypotheses.every(Boolean)) return;
    if (!direct && mode === 'noJoint') return;
    let pose = start,
      active = initial.active,
      opened;
    const events = [{ ref: seed, inputs: bits(start, inputs), output: false }];
    const glyphs = start.reflectors.map((p) => first.get(p).cells);
    function readGate(map, s) {
      const observed = map.get(n);
      if (!observed || observed.actor >= 0 || s.loads.includes(n)) return null;
      if (same(observed.cells, fixed)) return false;
      if (opened) return same(observed.cells, opened) ? true : null;
      if (observed.center !== fixed[mid] || !observed.cells.every((x, i) => i === mid || x === fixed[0]))
        return null;
      return true;
    }
    view.monitor = (_, s, i, map) => {
      if (!map.size) return 'unknown return';
      if (s.reflectors.some((p, j) => !same(map.get(p)?.cells ?? [], glyphs[j]))) return 'reflector';
      if (s.actors.includes(n)) return;
      const visible = readGate(map, s);
      if (visible === null) return 'unknown return';
      if (!all(s) && visible) return 'unexpected activation';
      if (opened && !visible) return 'lost prerequisite';
    };
    function release(line, kind, details = {}) {
      const before = active;
      if (!line?.length) return { reason: 'missing ' + kind };
      const last = line.at(-1);
      active = last.actor;
      pose = last.after;
      return { line, kind, active: before, expected: occupancy(pose, inputs), ...details };
    }
    view.advance = (obs, frame, cap) => {
      const ref = obs.observation_ref;
      const map = tiles(frame, shape);
      const signal = readGate(map, pose);
      if (ref === seed) {
        return release(plan.slice(0, attempt + 1), 'joint test', {
          inputs,
          subject: n,
          grid: { pitch: shape.pitch, phase: shape.phase },
          hypotheses,
          contrasts,
          throughHandover: initialPlan.path.length,
          policy: direct ? 'direct' : 'joint-vs-fixed',
          alternatives: ['change', 'stable'],
          read: inferControlTable(inputs.length, events),
        });
      }
      if (signal !== null) events.push({ ref, inputs: bits(pose, inputs), output: signal });
      const read = inferControlTable(inputs.length, events);
      if (read.status === 'inconsistent' || signal === null) return { reason: 'unresolved' };
      if (!signal) return { reason: 'joint prediction refuted' };
      if (!opened) opened = map.get(n).cells;
      const refs = events.map((e) => e.ref);
      if (!weighted(pose)) {
        const follow = measure({ ...view, start: pose, initial: { active } }, weighted, cap);
        return release(
          follow.path?.filter((t) => t.actor !== undefined),
          'handover',
          { read, refs, opened },
        );
      }
      // With all inputs covered, test traversal while preserving them. The
      // accessible component also identifies which actors still need transport.
      const joint = {
        ...model,
        floor: new Set([...model.floor, n]),
        gates: inputs.map((control) => ({ cell: n, control, closedWhenPressed: false })),
      };
      const region = reachable(joint);
      if (!model.goals.every((p) => region.has(p))) return { reason: 'disconnected destinations' };
      const outside = pose.actors.map((p) => !region.has(p));
      if (outside.some(Boolean)) {
        if (mode === 'noTransfer') return { reason: 'transfer withdrawn' };
        if (other.length !== 1 || !pose.reflectors.length) return { reason: 'no operator' };
        const bridge = {
          ...joint,
          trigger: other[0],
          controls: model.controls.map((c, i) => (outside[i] ? c : [])),
        };
        const transfer = measure(
          { model: bridge, start: pose, initial: { active } },
          (s) => s.actors.every((p) => region.has(p)) && weighted(s),
          cap,
        );
        return release(
          transfer.path?.filter((t) => t.actor !== undefined),
          'transfer',
          { refs, read, operator: other[0] },
        );
      }
      const finish = route(joint, pose, active, cap, { weight: 2, reject: (t) => !weighted(t.after) });
      return release(finish.line, 'cross', { refs, read, expanded: finish.expanded });
    };
    return view;
  };
}
