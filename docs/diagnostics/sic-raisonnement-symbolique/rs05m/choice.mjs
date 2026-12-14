import { reconnaître } from '../rs04/hypotheses/observer.mjs';
import { générer, départager } from '../rs04/hypotheses/départager.mjs';
import { pistes, relier } from '../rs04/hypotheses/relier.mjs';
import { coût } from '../rs04/revision/chercher.mjs';
import { distance } from '../rs04/ss11/arbitrer.mjs';
import { supposer } from '../rs04/supposer.mjs';
import { relaySingleSteps } from '../../../../src/sic/observed-relay-plan.ts';
import { compareExperiments, reviseModels } from '../../../../src/sic/inner-voice-experiment-choice.ts';

function exchange(m, t) {
  const loc = t.after.actors[t.actor];
  return m.exchanges[t.actor] && (t.before.actors.includes(loc) || t.before.loads.includes(loc));
}
function predict(m, t, models, at, source) {
  const a = t.before.actors[t.actor],
    b = t.after.actors[t.actor],
    d = distance(a, b);
  const step = (b - a) / d,
    peer = t.before.actors.includes(b);
  const across = Array.from({ length: d - 1 }, (_, i) => a + (i + 1) * step).some(
    (n) => m.water.has(n) && !t.before.supports.includes(n),
  );
  const yes = [],
    no = [];
  for (const h of models) {
    const accepts = (!peer || h.pair) && (h.portée === 'rayon' || (h.portée === 'sol' && !across) || d === 1);
    (accepts ? yes : no).push(h.id);
  }
  const key = [a, t.action, b].join('/');
  const facts = [
    ['disponible', key],
    ...yes.map((id) => ['prévoit', id, key, 'échange']),
    ...no.map((id) => ['prévoit', id, key, 'immobile']),
  ];
  const links = supposer(
    facts.map((fait) => ({ fait, ref: source, contexte: source, instant: 1 })),
    { contexte: source, instant: 1 },
  )
    .filter(
      (h) =>
        h.id === 'C13' &&
        h.statut === 'possible' &&
        h.attendu[0] === 'départage' &&
        yes.includes(h.attendu[1]),
    )
    .map((h) => h.attendu);
  return { at, yes, no, peer, across, distance: d, origine: a, cible: b, action: t.action, links };
}
const commands = (line) => line.map((t) => [t.actor, t.action]);
export function research(arm, log) {
  function propose(input) {
    const view = reconnaître(input);
    if (!view) return;
    const { m, start, preuve, field, inks } = view;
    const options = pistes(m, start);
    if (!options.length) return;
    const models = générer(m, start),
      ids = models.map((h) => h.id);
    const paths = new Map(),
      routes = [];
    // All policies can inspect the very same projections. Prefixes ending
    // in a question are candidates only if they also admit a suffix.
    for (const id of ['free', 'ratio', 'peer']) {
      let prefix = [],
        q = start,
        active = m.activeActor,
        pool = models;
      if (id !== 'free')
        while (pool.length > 1) {
          const attempt = départager(
            { ...m, activeActor: active },
            q,
            pool,
            preuve.source,
            id === 'ratio' ? 'complet' : 'pair-prioritaire',
          );
          if (!attempt) break;
          prefix.push(...attempt.line);
          const tail = prefix.at(-1);
          active = tail.actor;
          q = tail.after;
          pool = pool.filter((h) => attempt.question.choix.oui.includes(h.id));
        }
      const trace = { extractions: 0 },
        budget = input.remaining - coût(prefix, m.activeActor);
      const tail = budget > 0 && relier({ ...m, activeActor: active }, q, options, budget, trace);
      if (!tail) {
        log.interrupted.push({ id, source: preuve.source, expanded: trace.extractions });
        continue;
      }
      const line = [...prefix, ...tail],
        tests = [];
      for (const [i, t] of line.entries())
        if (exchange(m, t))
          tests.push(predict(m, t, models, coût(line.slice(0, i + 1), m.activeActor), preuve.source));
      paths.set(id, line);
      routes.push({
        id,
        cost: coût(line, m.activeActor),
        tests,
        expanded: trace.extractions,
        commands: commands(line),
      });
    }
    if (!routes.length) return;
    const evidenced = routes.every((r) =>
      r.tests.every((t) => t.links.length === t.yes.length * t.no.length),
    );
    const complete = compareExperiments(ids, routes, evidenced, true);
    const policies = {
      complete: complete.selected,
      direct: compareExperiments(ids, routes, false, false).selected,
      withoutC13: compareExperiments(ids, routes, false, true).selected,
      withoutVoice: compareExperiments(ids, routes, evidenced, false).selected,
      ratio: paths.has('ratio') ? 'ratio' : complete.selected,
    };
    const selected = policies[arm];
    if (!selected) return;
    const trace = { proof: preuve, models, routes, policies, scored: complete.scored, selected, results: [] };
    log.episodes.push(trace);
    const { floor, water, ...laws } = m;
    const e = {
      laws,
      models,
      source: preuve.source,
      remaining: ids,
      cost: 0,
      traceIndex: log.episodes.length - 1,
    };
    return { field, inks, start, line: cut(field, e, paths.get(selected), m, preuve.source) };
  }
  function cut(field, e, line, m, ref) {
    const i = line.findIndex((t) => exchange(m, t));
    if (i < 0) return line;
    const prefix = line.slice(0, i + 1);
    e.cost += coût(prefix, m.activeActor);
    e.attente = predict(
      m,
      line[i],
      e.models.filter((h) => e.remaining.includes(h.id)),
      e.cost,
      ref,
    );
    e.bound = ref;
    e.intent = commands(line.slice(i + 1));
    field.enquête = e;
    return prefix;
  }
  function observe(h, result, after) {
    const e = h.relayField.enquête;
    if (!e?.attente || e.returned) return;
    const t = e.attente;
    const answer = reviseModels(
      e.remaining,
      t,
      e.bound,
      after,
      result,
      t.links.length === t.no.length * t.yes.length,
    );
    const tr = log.episodes[e.traceIndex];
    tr.results.push({ before: e.bound, test: t, after, result, ...answer });
    e.remaining = answer.remaining;
    // Any failed prediction cancels the unexecuted suffix. An ambiguous
    // image preserves the candidate set in the log, without licensing it.
    if (!answer.measured || !result || !e.remaining.length) {
      tr.stopped = 'unverified exchange';
      delete h.relayField.enquête;
      return;
    }
    e.returned = after;
  }
  function resume({ h, scene, pose, o, remaining }) {
    const f = h.relayField,
      e = f.enquête;
    delete f.enquête;
    const tr = log.episodes[e.traceIndex];
    if (!pose || !e.returned || e.returned !== o.observation_ref) {
      tr.stopped = 'unbound return';
      return;
    }
    const m = {
      ...e.laws,
      activeActor: h.shape.inks.indexOf(scene.active.ink),
      floor: new Set(f.floor),
      water: new Set(f.water),
    };
    if (m.activeActor < 0) return;
    const line = [];
    for (const [actor, action] of e.intent) {
      const t = relaySingleSteps(m, pose).find((t) => t.actor === actor && t.action === action);
      if (!t) {
        tr.stopped = 'unreachable';
        return;
      }
      line.push(t);
      pose = t.after;
    }
    if (
      !line.length ||
      !m.goals.every((g) => pose.actors.includes(g)) ||
      coût(line, m.activeActor) > remaining
    ) {
      tr.stopped = 'no witness';
      return;
    }
    f.relationEvidence.push(e.returned);
    delete e.returned;
    h.relay = cut(f, e, line, m, o.observation_ref);
  }
  return { propose, observe, resume };
}
