import { ontology, Beliefs } from './ontology.mjs';
const outcomes = ['quiet', 'local', 'remote', 'linked'];
// Same prequential estimator as AN216-account, now computed BEFORE arbitration.
export function infer(bank, family, prior) {
  let distribution = outcomes.map(() => 0.25);
  const levels = [];
  for (const key of ['all', family, family + '#' + prior]) {
    const counts = outcomes.map((k) => bank.get(key)?.[k] ?? 0);
    const n = counts.reduce((s, c) => s + c, 0);
    levels.push(counts);
    distribution = counts.map((c, i) => (c + 4 * distribution[i]) / (n + 4));
  }
  return { levels, distribution };
}
export function investigation(bank, family, prior, roles, peers) {
  const { levels, distribution } = infer(bank, family, prior);
  const q = ontology.question(
    'activationTest',
    { subject: { id: 'candidate', type: 'component' } },
    ['publicInput'],
    roles,
  );
  // The question concerns role distinctions. Quiet leaves indicator and decoration tied.
  // Reserve no value for an unobservable controlled contrast.
  const values = Object.values(q.predictions),
    n = values.length;
  const resolved = outcomes.map((y) => {
    const k = values.filter((x) => x === y).length;
    return !k || !q.ready ? 0 : 1 - k / n;
  });
  const information = distribution.reduce((s, p, i) => s + p * resolved[i], 0);
  const links = [...new Set(peers.map((p) => p.h.schema))];
  const controlled = peers.some((p) => p.contrast.length);
  const gain = 1 - distribution[0];
  const discrimination = 1 - distribution.reduce((s, p) => s + p * p, 0);
  // A witness/control pair can reject a common change, a lone target cannot.
  const pooled = gain + discrimination + (controlled ? 0.12 : 0);
  const grounded = links.filter((id) => ontology.data.schemas[id].witness === 'target' || controlled);
  const bonus = information * (grounded.length ? (controlled ? 0.5 : 0.25) : 0);
  return { levels, distribution, information, grounded, pooled, bonus };
}

// Resolve the observable assignment, not whether the marks are goals.
// Require a single complete matching, never select the first of several witnesses.
export function assignment(run, left, right, allowed) {
  if (!left.length || left.length !== right.length) return { status: 'unbalanced' };
  // Q02 enumerates the Cartesian power before filtering by Allowed.
  if (right.length ** left.length > 4096 || allowed.length > 18) return { status: 'budget' };
  const evaluate=()=>evaluateAssignment(run,left,right,allowed);
  return run.matches?run.matches.resolve(left,right,allowed,evaluate,run.matchLog,run.source):evaluate();
}
function evaluateAssignment(run,left,right,allowed) {
  const result = run.ask('Q02', {
    'correspondances-gi01.match.record1': { left, right, allowed: allowed.map(([a, b]) => [a, b, 0]) },
  });
  const best = result.proof('Best');
  if (best.length !== 1) return { status: best.length ? 'ambiguous' : 'incompatible' };
  const pairs = result.proof('Chosen').map(([, a, b]) => [a, b]);
  return { status: 'unique', pairs };
}
export function markQuestion(stage, mobile, site, indicator, flags = []) {
  return ontology.question(stage, { mobile, site, indicator }, flags);
}
export function compareRoutes(run, from, goal, paths, remaining) {
  // E01 joins an accessible prefix with an independently established return.
  const rows = run.rows('E01', {
    R: paths.filter((p) => p.from === from).map((p) => [p.from, p.to]),
    S: paths.filter((p) => p.to === goal).map((p) => [p.from, p.to]),
  });
  const options = paths.filter((p) => p.from === from && p.to === goal);
  for (const [, via] of rows) {
    for (const a of paths.filter((p) => p.from === from && p.to === via))
      for (const b of paths.filter((p) => p.from === via && p.to === goal))
        if (a.test?.ready) options.push({ via, cost: a.cost + b.cost, value: a.value });
  }
  return options
    .filter((x) => x.cost <= remaining)
    .sort((a, b) => (b.value ?? 0) - b.cost - ((a.value ?? 0) - a.cost))[0];
}

const at = (e, x, y) => e.bbox[0] === x && e.bbox[1] === y;
export class Inquiries {
  beliefs = new Beliefs();
  issue(role, entity, cmd) {
    const { world: w, trace: t, order } = role;
    const note = { version: ontology.data.version, frame: w.graph.frame, tick: order, cmd };
    if (t.test) {
      const { subject, alternatives } = t.test;
      this.test = ontology.question(
        'activationTest',
        { subject: { id: subject, type: 'component' } },
        ['publicInput'],
        alternatives,
      );
      note.test = this.test;
      this.scope = JSON.stringify([entity.signature, entity.bbox, t.prior]);
    } else this.test = undefined;
    // Never bind a global display to one site solely because both changed.
    if (this.watch) {
      const { mobile, site, since } = this.watch;
      note.departure = { since, question: markQuestion('departureTrial', mobile, site, undefined, []) };
    }
    return note;
  }
  review(role, r, next) {
    const record = {};
    if (this.test) {
      const status = this.beliefs.record('t' + role.order, this.scope, this.test, r.response, role.order);
      record.revision = Object.fromEntries(Object.entries(status).map(([k, x]) => [k, x.state]));
    }
    if (this.watch) {
      const { x, y, signature, target } = this.watch;
      const parts = next?.o?.entities;
      if (!parts || role.previous === 'credit') this.watch = undefined;
      else if (!parts.some((e) => at(e, x, y) && e.signature === signature)) {
        record.departure = parts.some((e) => at(e, x, y) && e.signature === target)
          ? 'mark-restored'
          : 'ambiguous';
        this.watch = undefined;
      }
    }
    if (r.occupied) {
      const { from, to } = r.occupied,
        g = role.world.graph;
      const source = g.nodes.get(from).properties,
        target = g.nodes.get(to).properties;
      const [x, y] = target.box;
      const mobile = { id: from, type: 'component' },
        site = { id: to, type: 'component' };
      this.watch = {
        since: role.order,
        x,
        y,
        mobile,
        site,
        signature: source.signature,
        target: target.signature,
      };
      record.arrival = markQuestion('arrivalTrial', mobile, site, undefined, ['arrival']);
    }
    return record;
  }
}
