import { boundary, tiles, learner } from './observe.mjs';
import { key } from './route.mjs';
import { alternatives } from './alternatives.mjs';
import { relayGateClosed } from '../../../../src/sic/observed-relay-plan.ts';
import { priceReuse, readReuse } from '../../../../src/sic/inner-voice-reuse-cost.ts';
import { terrain, cellule } from '../rs05/terrain.mjs';

export function check(view, memory, gateMark, expected, active, rows) {
  const { shape, cargo } = memory,
    map = tiles(rows, shape);
  const failure = view.monitor?.(view, expected, active, map, shape);
  if (failure) return failure;
  const seen = [...map.values()].filter((t) => t.actor >= 0);
  if (seen.length !== expected.actors.length || seen.filter((t) => t.mark !== null).length !== 1)
    return 'actor-count';
  if (
    !expected.actors.every((n, i) => map.get(n)?.actor === i && (map.get(n).mark !== null) === (i === active))
  )
    return 'actor';
  const center = (shape.pitch ** 2 - 1) / 2;
  const held = (t) => t.center === cargo[center] && shape.mask.every((i) => t.cells[i] === cargo[i]);
  const loads = [...map].filter(([, t]) => held(t) || view.extraLoad?.(t)).map(([n]) => n);
  if (loads.length !== expected.loads.length || !loads.every((x) => expected.loads.includes(x)))
    return 'cargo';
  for (const gate of view.model.gates) {
    if (expected.actors.includes(gate.cell) || loads.includes(gate.cell)) continue;
    const result = gateMark(map.get(gate.cell).cells, shape.pitch, shape.floor);
    if (!result || result.open === relayGateClosed(gate, expected, null)) return 'gate';
  }
  return 'match';
}

function compile(shape, active, line, offset = 0) {
  const steps = [];
  for (const t of line) {
    const a = t.actor,
      from = cellule(t.before.actors[a]);
    const common = { common: true, actor: shape.inks[a], from, index: a, prior: t.before };
    if (active !== a) {
      steps.push({
        ...common,
        ordinal: offset + steps.length,
        active,
        select: shape.inks[a],
        next: t.before,
      });
      active = a;
    }
    steps.push({
      ...common,
      ordinal: offset + steps.length,
      active,
      next: t.after,
      action: { action_ref: t.action, data: {} },
      to: cellule(t.after.actors[a]),
    });
  }
  return steps;
}

export function controller(policy, interpret, investigate) {
  const log = { policy, episodes: [] };
  let memory,
    canTry = false,
    current,
    gateMark,
    seed;
  function seedRoles(scene, shape, o) {
    if (memory || !scene) return;
    const m = terrain(scene, shape, o);
    if (!m) return;
    seed = o.observation_ref;
    memory = learner(structuredClone(shape), m.motif);
  }
  function outcome(step, second) {
    const result = check(current.view, memory, gateMark, step.next, step.index, second);
    if (
      step.trial &&
      result !== 'match' &&
      check(current.view, memory, gateMark, current.other, step.index, second) === 'match'
    )
      return 'alternative';
    return result;
  }
  function record(b, a, action, first, second, step) {
    if (!memory) return;
    const credit = a.levels_completed > b.levels_completed;
    if (!credit) memory.record(first, second, action.action_ref, b.observation_ref, a.observation_ref);
    if (step?.common && current) {
      const result = credit ? 'credit' : outcome(step, second);
      const { trace } = current;
      const before = b.observation_ref,
        after = a.observation_ref;
      trace.executed.push({ before, after, action, result, index: step.ordinal });
      if (step.compareRole) trace.extension.observed.push({ before, after, result, ordinal: step.ordinal });
      current.cursor++;
      if (step.trial) {
        const q = trace.comparison;
        const actual = result === 'match' ? q.positive : result === 'alternative' ? q.negative : null;
        const bound = trace.binding === before && step.action.action_ref === action.action_ref;
        trace.reading = { before, after, ...readReuse(q, before, after, actual, bound) };
        if (!trace.reading.measured) {
          trace.stop = 'unbound return';
          current = undefined;
        } else if (result === 'alternative') {
          const recovery = current.contingency;
          if (recovery) current.steps = compile(memory.shape, step.index, recovery, current.cursor);
          else {
            trace.stop = 'missing recovery';
            current = undefined;
          }
        }
      } else if (result !== 'match') {
        trace.stop = result;
        current = undefined;
      }
    }
    if (credit) {
      canTry = true;
      current = undefined;
    }
  }
  function open(o, rows, remaining, mark, occupied, diagonal) {
    if (!canTry || !memory) return;
    canTry = false;
    gateMark = mark;
    const view =
      boundary(rows, memory, mark, occupied, interpret, diagonal) ??
      investigate?.({ memory, rows, o, mark, diagonal, remaining });
    if (!view) return;
    const { model, initial } = view;
    const trace = {
      seed,
      at: o.observation_ref,
      roles: model.evidence,
      gates: model.gates,
      initial,
      goals: model.goals,
      executed: [],
      plans: [],
    };
    log.episodes.push(trace);
    if (view.advance) {
      current = { view, cursor: 0, steps: [], trace };
      trace.stages = [];
      return;
    }
    const { free, guaranteed, comparison, other, returnRoute } = alternatives(view, remaining, trace.at);
    trace.search = { expanded: free.expanded, cost: free.cost, other: guaranteed?.expanded };
    if (!free.line) return;
    let chosen = free;
    if (comparison) {
      trace.comparison = comparison;
      trace.policies = Object.fromEntries(
        ['complete', 'local', 'direct'].map((p) => [p, priceReuse(comparison, p)]),
      );
      if (trace.policies[policy].decision === 'avoid') chosen = guaranteed;
    }
    const steps = compile(memory.shape, initial.active, chosen.line);
    if (comparison && chosen === free) {
      steps[comparison.position - 1].trial = true;
      for (const next of comparison.uses.slice(1)) steps[next - 1].reuse = true;
    }
    if (model.extension) {
      trace.extension = model.extension;
      trace.extension.expected = [];
      for (const s of steps)
        if (view.compare(model.extension, s)) {
          s.compareRole = true;
          trace.extension.expected.push(s.ordinal);
        }
    }
    trace.cost = chosen.cost;
    current = {
      view,
      cursor: 0,
      steps,
      trace,
      other: other?.after ?? steps.find((s) => s.trial)?.prior,
      contingency: returnRoute?.line,
    };
  }
  function propose(o, rows, remaining, mark, occupied, diagonal) {
    if (!current) open(o, rows, remaining, mark, occupied, diagonal);
    if (!current) return;
    const { cursor, view, trace } = current;
    if (view.advance && cursor === current.steps.length) {
      const phase = view.advance(o, rows, remaining);
      if (!phase?.line?.length) {
        if (phase?.revision) trace.refutation = phase.revision;
        trace.stop = phase?.reason ?? 'no continuation';
        current = undefined;
        return;
      }
      const steps = compile(memory.shape, phase.active, phase.line, cursor);
      const { line, ...entry } = phase;
      trace.stages.push({ ...entry, count: steps.length, start: cursor, ref: o.observation_ref });
      current.steps.push(...steps);
      trace.cost = current.steps.length;
    }
    const next = current.steps.find((s) => s.ordinal === cursor);
    if (!next || !allowed(next, rows) || current.steps.at(-1).ordinal + 1 - cursor > remaining) {
      trace.stop = 'unbound';
      current = undefined;
      return;
    }
    const steps = [];
    for (const step of current.steps.slice(current.steps.indexOf(next))) {
      if (
        steps.length >= Math.min(16, remaining) ||
        step.index !== next.index ||
        (steps.length && (step.trial || step.reuse || step.compareRole))
      )
        break;
      steps.push({ ...step });
      if (step.select !== undefined || step.trial || step.compareRole) break;
    }
    const { shape } = memory,
      actors = next.prior.actors.map((n, i) => ({ ink: shape.inks[i], cell: cellule(n) }));
    const scene = {
      actors,
      active: actors[next.active],
      goals: view.model.goals.map(cellule),
      plates: view.model.gates.map((g) => cellule(g.control)),
      tiles: new Map(next.prior.loads.map((n) => [cellule(n), { object: true }])),
    };
    const refs = [
      ...new Set([
        o.observation_ref,
        trace.at,
        trace.seed,
        ...(trace.stages ?? []).flatMap((t) => [t.ref, ...(t.refs ?? [])]),
        ...trace.roles.flatMap((e) => [e.before, e.after]),
        ...trace.executed.slice(-1).map((t) => t.after),
        ...(trace.extension?.observed ?? [])
          .filter((t) => t.result === 'match')
          .flatMap((t) => [t.before, t.after]),
        ...(next.reuse ? [trace.reading.before, trace.reading.after] : []),
      ]),
    ];
    if (next.trial) trace.binding = o.observation_ref;
    trace.plans.push({
      ref: o.observation_ref,
      refs,
      start: cursor,
      count: steps.length,
      trial: next.trial,
      reuse: next.reuse,
      projections: steps.map((s) => [s.index, key(s.prior), key(s.next)]),
    });
    return { steps, scene, shape, refs };
  }
  function allowed(step, rows) {
    if (step.reuse && current?.trace.reading?.remaining?.[0] !== 'joint') return false;
    return (
      current &&
      step.ordinal >= current.cursor &&
      check(current.view, memory, gateMark, step.prior, step.active, rows) === 'match'
    );
  }
  function after(step, second, b, a) {
    const credit = a.levels_completed > b.levels_completed;
    const ok = credit || (!!current && ['match', 'alternative'].includes(outcome(step, second)));
    return {
      matched: ok,
      seal_prefix: !ok || credit || step.select !== undefined || !!step.trial,
      reason: credit
        ? 'official_boundary'
        : ok
          ? 'measured_actor_and_cargo_pose'
          : 'changed_actor_or_cargo_pose',
    };
  }
  return { seedRoles, propose, allowed, after, record, log };
}
