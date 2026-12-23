import assert from 'node:assert/strict';
import { start, step, digest, progress } from './an469-native.mjs';
import { transition, flatten } from '../../../../../src/gsa/goal-conditions.mjs';
import { measure } from '../../../../../src/gsa/concept-measures.mjs';
import { modality } from '../../../../../src/gsa/victory-concepts.mjs';
import { testConcept } from '../../../../../src/gsa/concept-invention.mjs';
import { agenda, identity } from '../../../../../src/gsa/response-search.mjs';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
const decode = (n) => (n < 0 ? { id: -n, data: null } : { id: 6, data: { x: n % 64, y: n >> 6 } });
const alt = process.argv.includes('--replicate');
const data = [];
for (let i = 0; i < 3; i++)
  for (const { code, root, arms } of unpack('AN731' + (alt ? '-alt-' : '-') + i)) {
    // Freeze the first weighted decision. Do not search for a favorable example.
    const { checks, log } = arms.localRevision;
    const j = log.findIndex((t) => Math.abs(t.bonus ?? 0) > 1e-10);
    if (j < 0) continue;
    const { candidate, bonus } = log[j],
      path = checks[j].path.map(decode),
      prefix = path.slice(0, -1);
    const s = await start(code, 1, alt ? 'AN623/v1/' : undefined);
    assert.equal(s.root, root);
    let calls = 0;
    async function restore() {
      let b = s.b,
        d;
      const history = [];
      for (const c of prefix) {
        const grid = flatten(b.frame);
        if (!d) {
          const run = await s.run(c);
          b = run.end;
          d = run.d;
        } else b = await step(d, c);
        history.push(transition(grid, flatten(b.frame), c, history.at(-1)?.cmd));
        calls++;
      }
      return { b, d, history };
    }
    const { b, history } = await restore();
    const grid = flatten(b.frame),
      m = measure(grid, history),
      a = path.at(-1),
      obs = m(a);
    const side = testConcept(candidate, obs);
    assert.notEqual(side, null);
    const distance = (x) =>
      Object.keys(obs)
        .filter((k) => k !== candidate.left && k !== candidate.right)
        .reduce(
          (z, k) =>
            z + (x[k] === undefined ? 1 : Math.abs(obs[k] - x[k]) / (1 + Math.abs(obs[k]) + Math.abs(x[k]))),
          0,
        );
    const options = agenda(b.frame, b.availableActionIds, history.at(-1)?.grid, prefix, [], [], true)
      .map((t) => t.cmd)
      .filter((c) => identity(c) !== identity(a) && modality(m(c)) === modality(obs))
      .map((c) => ({ c, side: testConcept(candidate, m(c)), dist: distance(m(c)) }))
      .sort((u, v) => u.dist - v.dist);
    const other = options.find((t) => t.side === !side),
      same = options.find((t) => t.side === side);
    async function probe(c) {
      const run = await restore();
      assert.equal(digest(run.b), digest(b));
      const end = run.d ? await step(run.d, c) : (await s.run(c)).end;
      calls++;
      return {
        seen: checks
          .slice(0, j)
          .some(
            (t) =>
              t.path.length === prefix.length + 1 &&
              t.path.at(-1) === identity(c) &&
              prefix.every((q, k) => identity(q) === t.path[k]),
          ),
        changed: grid !== flatten(end.frame),
        after: digest(end),
        pass: progress(s.b, end) && end.levelsCompleted > s.b.levelsCompleted,
      };
    }
    const selected = await probe(a);
    assert.equal(selected.after, checks[j].after);
    const r = { code, index: j, rule: candidate, positive: bonus > 0, selected };
    if (other) r.opposite = await probe(other.c);
    if (same) r.same = await probe(same.c);
    r.calls = calls;
    data.push(r);
  }
publish(alt ? 'AN737-alt.json' : 'AN737.json', data);
console.log(
  data.length,
  data.filter((r) => r.opposite).length,
  data.reduce((s, t) => s + t.calls, 0),
);
