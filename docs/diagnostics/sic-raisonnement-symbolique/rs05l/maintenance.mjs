import { reconnaître } from '../rs04/ss11/adaptateur.mjs';
import { distance } from '../rs04/ss11/arbitrer.mjs';
import { relations, préparer, coût } from '../rs04/revision/chercher.mjs';
import { anticiper, réexaminer } from '../rs04/revision/propositions.mjs';
import { viableSuffix } from '../../../../src/sic/inner-voice-viability.ts';
import {
  assessMaintenance,
  chooseContinuation,
  verifyRelease,
} from '../../../../src/sic/inner-voice-maintenance.ts';
import { relaySingleSteps } from '../../../../src/sic/observed-relay-plan.ts';

const steps = (path) => path.map((t) => [t.actor, t.action]);
const count = (log, k) => (log[k] = (log[k] ?? 0) + 1);
export function controller(arm = 'complete') {
  const log = { readings: {}, cases: [], returns: [] };
  function propose(input) {
    const { scene, encode } = input;
    if (scene.plates.length < 2) {
      count(log.readings, 'singleOrNone');
      return;
    }
    const view = reconnaître(input, true);
    if (!view) {
      count(log.readings, 'unbound');
      return;
    }
    const { m, start, preuve, field, inks } = view;
    const commands = scene.plates.filter((c) => encode(c) !== m.plate);
    const options = relations(m, start, commands.map(encode));
    if (!options.length) {
      count(log.readings, 'noSubstitution');
      return;
    }
    const trace = { source: preuve.source, preuve, options, règles: [], extractions: 0 };
    log.cases.push(trace);
    for (const p of options) {
      // The preparation is shared with the direct control. BCA can object
      // to the justification, but it cannot erase an independent route.
      const line = préparer(m, start, p, input.remaining, trace);
      if (!line?.length) continue;
      trace.predicted = !!anticiper(m, p, line, trace);
      const last = line.at(-1);
      last.after = {
        ...last.after,
        loads: last.after.loads.filter((c) => c !== p.bloc),
        supports: [...last.after.supports, p.pont].sort((a, b) => a - b),
      };
      const accent = scene.tiles.get(commands.find((c) => encode(c) === p.sonde)).plateAccent;
      const { controls, trigger, capacity, exchanges, nearestReflection, allowIntermediatePeerPush } = m;
      field.mobilité = {
        controls,
        trigger,
        capacity,
        exchanges: exchanges.map((e) => e ?? null),
        nearestReflection,
        allowIntermediatePeerPush,
      };
      trace.p = p;
      trace.prefix = steps(line);
      trace.cost = coût(line, m.activeActor);
      trace.state = 'probe';
      field.question = { p, accent, source: trace.source };
      return { field, inks, start, line };
    }
    trace.state = 'bounded-preparation';
  }
  function record({ field, b, a, pose, prior, after, decodeCell, step }) {
    const source = field.question?.source ?? field.releaseSource;
    if (!source || !step.relay) return;
    const trace = log.cases.findLast((t) => t.source === source);
    const { p } = trace;
    const event = { source, before: b.observation_ref, after: a.observation_ref };
    if (
      prior?.actors[p.z] === field.plate &&
      pose?.loads.includes(field.plate) &&
      !prior.loads.includes(field.plate)
    ) {
      const gates = field.gates.map((g) => after.tiles.get(decodeCell(g.cell))?.gate?.open ?? null);
      trace.takeover = {
        ...event,
        gates,
        observed: gates.includes(false) ? false : gates.every((v) => v === true) ? true : null,
      };
    }
    if (
      trace.assessment &&
      !trace.return &&
      prior?.loads.includes(field.plate) &&
      !step.relay.after.loads.includes(field.plate)
    ) {
      trace.return = verifyRelease(
        trace.assessment,
        event.after,
        pose ? pose.actors[p.w] === p.g : null,
        pose ? pose.supports.includes(p.appui) && !pose.loads.includes(field.plate) : null,
      );
      trace.return.commandSource = event.before;
    }
    log.returns.push({
      ...event,
      actor: step.relay.actor,
      action: step.relay.action,
      held: pose?.loads.includes(field.plate) ?? null,
      supports: pose?.supports ?? null,
    });
  }
  function resume({ h, scene, pose, decodeCell, o, remaining }) {
    const field = h.relayField,
      { p, accent, source } = field.question;
    delete field.question;
    const trace = log.cases.findLast((t) => t.source === source);
    const gate = scene.tiles.get(decodeCell(p.bloc))?.gate;
    const z = h.shape.inks.indexOf(scene.active.ink);
    if (
      !pose ||
      z < 0 ||
      !gate ||
      gate.open ||
      gate.accent !== accent ||
      !pose.supports.includes(p.pont) ||
      pose.actors[p.z] !== p.sonde ||
      !pose.loads.includes(field.plate)
    ) {
      trace.state = 'mismatch';
      return;
    }
    const m = {
      ...field,
      floor: new Set(field.floor),
      water: new Set(field.water),
      gates: [...field.gates, { cell: p.bloc, control: p.sonde, closedWhenPressed: true }],
      ...field.mobilité,
      activeActor: z,
    };
    const at = o.observation_ref;
    // Preserve the distinction between the witnessed contact and a future
    // projection. This is the first time the new support is a public fact.
    if (trace.predicted) réexaminer(m, pose, p, trace, at, 'complet');
    const r = trace.après?.retrait,
      proof = trace.après?.ressources;
    const reading = {
      at,
      condition: 'access@' + field.plate,
      resource: 'actor@' + p.z,
      replacement: 'cargo@' + p.charge,
      dependency: trace.avant?.base.liens && trace.avant.base.relève ? trace.preuve.liaison : '',
      takeover: trace.takeover?.after ?? '',
      observed: trace.takeover?.observed ?? null,
      alternatives: [
        { id: 'inert', compatible: !pose.supports.includes(p.pont), preserves: null, enables: false },
        {
          id: 'transfer',
          compatible: pose.supports.includes(p.pont),
          preserves: r?.butsConservés ?? null,
          enables: r && proof?.lien && proof?.moyen && proof?.successif ? r.retirer && !r.conserver : null,
        },
      ],
    };
    trace.reading = reading;
    const assessments = {
      direct: undefined,
      complete: assessMaintenance(reading),
      withoutRelation: assessMaintenance(reading, { source: reading.dependency }),
      withoutJudgment: assessMaintenance(reading, { judgment: false }),
      unrelated: assessMaintenance(reading, { source: 'outside-this-session' }),
    };
    const model = (keep) =>
      viableSuffix(
        { q: pose, i: z },
        {
          key: ({ q, i }) => JSON.stringify([q.actors, q.reflectors, q.loads, q.supports, q.subjects, i]),
          goal: ({ q }) => m.goals.every((g) => q.actors.includes(g)),
          rank: ({ q }) =>
            Math.min(
              ...m.goals.map((g, i) => distance(q.actors[0], g) + distance(q.actors[1], m.goals[1 - i])),
            ),
          expand: function* ({ q, i }) {
            for (const t of relaySingleSteps(m, q)) {
              if (keep && !t.after.loads.includes(field.plate)) continue;
              yield { after: { q: t.after, i: t.actor }, cost: 1 + Number(i !== t.actor), command: t };
            }
          },
        },
        { gestures: remaining, nodes: 12000, width: 160 },
      );
    const alternatives = [];
    trace.searches = [];
    for (const keep of [false, true]) {
      const { path, ...info } = model(keep);
      trace.searches.push({ keep, ...info });
      if (info.status !== 'witness' || !path.length) continue;
      const plan = path.map((t) => t.command);
      const operation = plan.some((t) => !t.after.loads.includes(field.plate)) ? 'release' : 'keep';
      alternatives.push({ plan, cost: info.cost, operation });
      if (operation === 'keep') break;
    }
    const policies = Object.entries(assessments).map(([name, a]) => {
      const selected = chooseContinuation(alternatives, a);
      return {
        name,
        decision: a?.decision ?? 'free',
        missing: a?.missing,
        operation: selected?.operation,
        commands: selected ? steps(selected.plan) : [],
      };
    });
    trace.policies = policies;
    trace.assessment = assessments[arm] ?? assessments.complete;
    const selected = chooseContinuation(alternatives, assessments[arm]);
    if (!selected) {
      trace.state = alternatives.length ? 'objection' : 'bounded-suffix';
      return;
    }
    trace.state = 'offer';
    field.releaseSource = source;
    field.relationEvidence.push(...new Set([at, ...(trace.takeover ? [trace.takeover.after] : [])]));
    field.gates = m.gates;
    h.relay = selected.plan;
  }
  return { propose, resume, record, log };
}
