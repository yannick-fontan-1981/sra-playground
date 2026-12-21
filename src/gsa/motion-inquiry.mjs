// Matched motion trials. The selector only sees the current perception and past commands.
import { MotionTree } from './motion-tree.mjs';
import { enclosed } from './semantic-world.mjs';
const pos = (t) => t?.bbox.slice(0, 2);
const same = (p, q) => p[0] === q[0] && p[1] === q[1];
const minus = (p, q) => [p[0] - q[0], p[1] - q[1]];
const zero = [0, 0];
const key = (c) => JSON.stringify([c.id, c.data ?? null]);
export function selectTrial(tree, forecast, command, available, all = false) {
  const candidatesByPair = [];
  if (!available.includes(command.id)) return all ? [] : undefined;
  let best;
  for (const q of forecast.questions) {
    if (!q.anchor || q.outside) continue;
    const a = tree.unique.get(q.a),
      b = tree.unique.get(q.b);
    const candidates = new Set([...a.history.keys(), ...b.history.keys()]);
    // Public discrete controls. Never invent a point, release, reset or wait.
    for (const id of available) if (id >= 1 && id <= 5) candidates.add(key({ id }));
    for (const k of candidates) {
      const [id, data] = JSON.parse(k);
      if (k === key(command) || !available.includes(id) || id === 7) continue;
      const da = a.history.get(k)?.step,
        db = b.history.get(k)?.step;
      const split = da && db && !same(da, db);
      const score =
        (split ? 8 : !da || !db ? 2 : 0) +
        Number(q.relations.includes('container')) +
        Number(!same(q.response, q.alternatives[0].models[0].position));
      const candidate = {
        score,
        drive: command,
        perturb: data == null ? { id } : { id, data },
        expectedSplit: !!split,
        a: q.from,
        b: q.at,
        witness: q.reference.fixed,
        contained: q.relations.includes('container'),
        driveDelta: minus(q.to, q.from),
        own: q.priorResponse === null ? null : minus(q.response, q.at),
        perturbDelta: [da ?? null, db ?? null],
      };
      if (all) candidatesByPair.push(candidate);
      if (!best || score > best.score) best = candidate;
    }
  }
  return all ? candidatesByPair : best;
}
// Require consistent identity through every frame. A contrast is not evidence of
// physical attachment: the alternative command may also change hidden state.
export function readBranch(plan, rows) {
  if (rows.length < 3) return { state: 'interrupted' };
  const t = new MotionTree(rows[0]);
  const initial = [plan.a, plan.b, plan.witness].map((p) => {
    const matches = [...t.unique.values()].filter((a) => same(pos(a), p));
    return matches.length === 1 ? matches[0].id : undefined;
  });
  if (initial.some((id) => !id) || new Set(initial).size !== 3) return { state: 'unbound' };
  const trace = [];
  for (const frame of rows.slice(1)) {
    t.forecast({ id: null });
    t.observe(frame);
    const [a, b, w] = initial.map((id) => t.unique.get(id));
    if (!a || !b || !w) return { state: 'lost', trace };
    if (!same(pos(w), plan.witness)) return { state: 'moving reference', trace };
    trace.push({ a: pos(a), b: pos(b), inside: enclosed(b, a) });
  }
  const [start, end] = trace.slice(-2);
  const da = minus(end.a, start.a),
    db = minus(end.b, start.b);
  const separate = !same(minus(start.b, start.a), minus(plan.b, plan.a));
  return {
    state: 'visible',
    trace,
    separate,
    da,
    db,
    travel: !same(da, zero),
    follow: same(da, db),
    left: plan.contained && !start.inside,
    stable: same(db, zero),
  };
}
export function contrast(control, probe) {
  if ([control, probe].some((x) => x.state !== 'visible')) return 'unreadable';
  if (control.separate || !probe.separate) return 'unmatched separation';
  if (!control.travel || !same(control.da, probe.da)) return 'unmatched driver';
  if (!control.follow) return 'control breaks link';
  if (probe.follow) return 'follow persists';
  return probe.left ? 'exit and loss' : 'offset and loss';
}

// The hypothesis is universal only within this local pair and movement.
// Keep the observations independent from the extrapolation they once licensed.
export function revisePair(control, probe, reverse = false) {
  const swap = (b) => (reverse ? { ...b, da: b.db, db: b.da, travel: b.db?.some(Boolean), left: false } : b);
  const a = swap(control),
    b = swap(probe);
  const test = contrast(a, b);
  const matched = ['follow persists', 'offset and loss', 'exit and loss'].includes(test);
  if (!matched) return { test, unconditional: 'open' };
  return {
    test,
    unconditional: b.follow ? 'compatible' : 'refuted',
    observations: [a, b].map((x) => ({ offsetChanged: x.separate, source: x.da, response: x.db })),
    retain: ['observed control response', 'observed probe response'],
    withdraw: b.follow ? [] : ['propagate displacement without checking offset'],
    next: b.follow ? 'vary control independently' : 'restore offset and repeat',
  };
}

// Scoped to a single orientation and an uninterrupted pair of tracks.
// Test the stronger claim (invariance) before retaining the weaker local rule.
export function revisedMotion(plan, control, probe, reverse, positions) {
  const revision = revisePair(control, probe, reverse);
  if (revision.unconditional !== 'refuted' || !positions) return { choice: 'suspend' };
  const { a, b } = positions;
  const restored = same(minus(b, a), minus(plan.b, plan.a));
  const start = reverse ? a : b;
  const [before, after] = revision.observations;
  // Predict only under the same driver displacement. The changed-offset
  // prediction is deliberately tested against other offsets, not asserted.
  const d = restored ? before.response : after.response;
  return {
    choice: restored ? 'restored' : 'separated',
    required: before.source,
    predicted: start.map((x, i) => x + d[i]),
    always: start.map((x, i) => x + before.source[i]),
  };
}
export function testRevision(plan, control, probe, rows) {
  const reverse = revisePair(control, probe).unconditional !== 'refuted';
  if (rows.length !== 4) return { status: 'interrupted' };
  const first = readBranch(plan, rows.slice(0, 3));
  if (first.state !== 'visible') return { status: first.state };
  const prediction = revisedMotion(plan, control, probe, reverse, first.trace.at(-1));
  if (prediction.choice === 'suspend') return { status: 'suspend' };
  const branch = readBranch(plan, rows);
  if (branch.state !== 'visible') return { prediction, status: branch.state };
  if (!same(prediction.required, reverse ? branch.db : branch.da))
    return { prediction, status: 'unmatched driver' };
  const target = branch.trace.at(-1)[reverse ? 'a' : 'b'];
  return {
    prediction,
    status: 'matched',
    target,
    hit: same(prediction.predicted, target),
    always: same(prediction.always, target),
  };
}
