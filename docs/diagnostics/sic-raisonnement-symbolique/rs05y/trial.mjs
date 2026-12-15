import { compareExperiments, reviseModels } from '../../../../src/sic/inner-voice-experiment-choice.ts';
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
    const contrasts = [],
      domain = ['joint', 'fixed'];
    let opening = plan.slice(0, attempt + 1),
      selection,
      selectedTest,
      revision;
    if (!direct) {
      const directions = bits(start, inputs),
        candidates = new Map();
      function add(id, path) {
        const after = path.at(-1).after;
        contrasts.push({
          id,
          cost: path.length,
          state: occupancy(after, inputs),
          joint: all(after),
          fixed: false,
        });
        candidates.set(id, path);
      }
      const until = initialPlan.path.findIndex((t) => t.after && all(t.after));
      add('toward-release', initialPlan.path.slice(0, until + 1));
      for (const [i, q] of inputs.entries()) {
        const test = measure(view, (s) => bits(s, inputs)[i] !== directions[i], remaining);
        if (!test.path) return;
        add('vary/' + q, test.path);
      }
      // The sought effect is a visible change. A cheap experiment that
      // cannot produce it under any model does not advance this goal.
      const choices = contrasts.map((c) => ({
        id: c.id,
        cost: c.cost,
        tests: [{ at: c.cost, yes: domain.filter((h) => c[h]), no: domain.filter((h) => !c[h]) }],
      }));
      selection = compareExperiments(domain, choices);
      const chosen = choices.find((c) => c.id === selection.selected);
      if (!chosen || !chosen.tests[0].no.length) return;
      selectedTest = chosen.tests[0];
      opening = candidates.get(chosen.id).filter((t) => t.actor !== undefined);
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
        return release(opening, 'joint test', {
          selection,
          selectedTest,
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
      if (!direct && !revision) revision = reviseModels(domain, selectedTest, seed, ref, signal);
      if (!signal || (!direct && (!revision.measured || !revision.remaining.includes('joint'))))
        return { reason: 'joint prediction refuted', revision };
      if (!opened) opened = map.get(n).cells;
      const refs = events.map((e) => e.ref);
      if (!weighted(pose)) {
        const follow = measure({ ...view, start: pose, initial: { active } }, weighted, cap);
        return release(
          follow.path?.filter((t) => t.actor !== undefined),
          'handover',
          { read, refs, opened, revision },
        );
      }
      // With all inputs covered, test traversal while preserving them. The
      // accessible component also identifies which actors still need transport.
      const joint = {
        ...model,
        floor: new Set([...model.floor, n]),
        gates: inputs.map((control) => ({ cell: n, control, closedWhenPressed: false })),
      };
      // An exchange establishes mobility. It does not establish that touching
      // the new object is safe. The relay planner already separates these roles.
      const uncertain = pose.loads.filter((p) => view.extraLoad(map.get(p)));
      const protectedPose = {
        ...pose,
        subjects: uncertain,
        loads: pose.loads.filter((p) => !uncertain.includes(p)),
      };
      const covered = (s) => inputs.every((q) => s.loads.includes(q) || s.subjects?.includes(q));
      const flatten = ({ subjects = [], ...s }) => ({
        ...s,
        loads: [...s.loads, ...subjects].sort((a, b) => a - b),
      });
      const restore = (t) => ({ ...t, before: flatten(t.before), after: flatten(t.after) });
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
          { model: bridge, start: protectedPose, initial: { active } },
          (s) => s.actors.every((p) => region.has(p)) && covered(s),
          cap,
        );
        return release(transfer.path?.filter((t) => t.actor !== undefined).map(restore), 'transfer', {
          refs,
          read,
          revision,
          operator: other[0],
          uncertain,
        });
      }
      const finish = route(joint, protectedPose, active, cap, {
        weight: 2,
        reject: (t) => !covered(t.after),
      });
      return release(finish.line?.map(restore), 'cross', {
        refs,
        read,
        revision,
        expanded: finish.expanded,
        uncertain,
      });
    };
    return view;
  };
}
