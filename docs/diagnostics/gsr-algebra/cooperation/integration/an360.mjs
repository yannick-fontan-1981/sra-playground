// Constructed challenge. The judge generates two public frames and withholds
// later frames. The learner only sees the tracked variables and observed deltas.
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { bindings, remember } from '../../../../../src/gsa/law-perception.mjs';
import { Atlas, meaning, identity, rebuild } from '../../../../../src/gsa/law-atlas.mjs';
import { frames, generate, synthesize, project, reference } from '../../../../../src/gsa/vector-laws.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
const plus = ([a, b], [x, y]) => [a + x, b + y];
const turn = ([a, b]) => [-b, a];
const rot = (d, k) => (k ? rot(turn(d), k - 1) : d);
function challenge(index, angle, reverse = false) {
  const dim = 64 + angle * 4,
    offset = [angle, angle + 1],
    action = { id: angle + 1 };
  let u = rot(
    [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ][index % 4],
    angle,
  );
  const v = rot(
    [
      [2, 0],
      [0, -1],
      [0, 2],
      [-1, 0],
      [0, 1],
      [-2, 0],
    ][index % 6],
    angle,
  );
  let a = plus([26, 27], offset),
    b = plus([45, 36], offset);
  function grid() {
    const rows = Array.from({ length: dim }, () => Array(dim).fill(0));
    rows[a[1]][a[0]] = 1 + angle;
    rows[b[1]][b[0]] = rows[b[1]][b[0] + 1] = 8 + angle;
    rows[5].fill(14, 4, 7);
    return rows;
  }
  const t = new MotionTree(grid()),
    past = new Map();
  const id = [...t.unique.values()].find((p) => p.area === 1).id;
  a = plus(a, u);
  b = plus(b, v);
  t.forecast(action);
  t.observe(grid());
  remember(t, action, past);
  const fields = bindings(t, action, past).get(id);
  const ref = hash([grid(), action]);
  return {
    ref,
    fields,
    advance() {
      // Judge in its own coordinates. No formula or position enters training.
      const prev = a;
      u = reverse ? [u[0] + v[1], u[1] - v[0]] : [u[0] - v[1], u[1] + v[0]];
      a = plus(a, u);
      b = plus(b, v);
      return a.map((x, i) => x - prev[i]);
    },
  };
}
const synth = process.argv.includes('--fit');
const { programs } = generate();
if (synth) {
  const examples = [0, 1].flatMap((k) =>
    Array.from({ length: 12 }, (_, i) => {
      const w = challenge(i, k);
      return { ...w.fields, ref: w.ref, actual: w.advance() };
    }),
  );
  const ranked = synthesize(examples, programs);
  const winner = ranked.find((t) => examples.every((x) => equal(project(t.law, x) ?? [NaN, NaN], x.actual)));
  assert.ok(winner);
  const guard = frames(examples[0])
    .filter((path) => examples.every((x) => path.every(([k, v]) => x.relation[k] === v)))
    .at(-1);
  assert.ok(examples.every((x) => guard.every(([k, v]) => x.relation[k] === v)));
  const concept = {
    meaning: meaning(guard, winner.law),
    proofs: examples.map((e) => e.ref),
    score: winner.net,
    cost: winner.cost,
    induced: true,
  };
  publish('AN354.json', { concept, training: examples.length, programs: programs.length });
  console.log('learned', JSON.stringify(winner));
} else {
  const snapshot = read('AN357.json');
  const rebuilt = rebuild(unpack('AN357'), null);
  assert.deepEqual(rebuilt.rules, snapshot.prior);
  const { concept } = read('AN354.json');
  const transfer = new Atlas([concept]);
  const trials = [];
  for (let i = 0; i < 12; i++) {
    const w = challenge(i, 2),
      x = w.fields;
    const p = transfer.recall(x),
      flat = transfer.recall(x, { flat: true }),
      base = reference(x);
    assert.deepEqual(p.v, flat.v);
    const swapped = {
      ...x,
      vectors: { ...x.vectors, companion: x.vectors.drift, drift: x.vectors.companion },
    };
    const permuted = transfer.recall(swapped).v;
    const actual = w.advance();
    const falseFriend = challenge(i, 3, true);
    const first = transfer.recall(falseFriend.fields);
    const incompatible = !equal(first.v, falseFriend.advance());
    const blocked = new Set(incompatible ? [identity(first.rule.meaning)] : []);
    const local = transfer.recall(falseFriend.fields, { blocked });
    const back = transfer.recall(challenge(i, 0).fields);
    trials.push({
      index: i,
      first: p.v,
      actual,
      hit: equal(p.v, actual),
      flat: equal(flat.v, actual),
      noRecall: equal(base, actual),
      permuted: equal(permuted, actual),
      suspended: incompatible && !local.rule,
      sourceRetained: !!back.rule,
    });
  }
  const metrics = Object.fromEntries(
    ['hit', 'flat', 'noRecall', 'permuted', 'suspended', 'sourceRetained'].map((k) => [
      k,
      trials.filter((t) => t[k]).length,
    ]),
  );
  publish('AN360.json', { nativeRebuilt: rebuilt.rules.length, law: concept.meaning, metrics, trials });
  console.log(metrics);
}
