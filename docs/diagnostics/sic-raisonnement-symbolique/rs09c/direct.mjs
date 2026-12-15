import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { evaluateFeedbackAccounting } from '../../../../src/logos-engine/v6-feedback-sequences-finite.ts';
import { read, replay, hash } from './replay.mjs';
// Share the perception and local hypotheses with the solver. Compute the
// joint answers independently by enumerating possible outcomes at each gate.
const hook = registerHooks({
  load(url, c, next) {
    const m = next(url, c);
    return url.endsWith('/sic/logic-cascade.ts?direct')
      ? { ...m, source: m.source + '\nexport {gateHypotheses};' }
      : m;
  },
});
const { gateHypotheses } = await import('../../../../src/sic/logic-cascade.ts?direct');
hook.deregister();
export { gateHypotheses };
const bit = (mask, i) => Boolean(mask & (1 << i));
export function directCascade({ layout, rows, samples }) {
  const n = layout.controls.length;
  const rules = layout.gates.map((g, i) => gateHypotheses(rows, layout, samples, i));
  const terminals = layout.terminals?.map((t) => t.gate) ?? [layout.terminal];
  const missing = rules.findIndex((group) => !group.length);
  if (missing !== -1) return { missing };
  const possible = [],
    robust = [];
  for (let setting = 0; setting < 2 ** n; setting++) {
    let states = [setting];
    for (const [i, group] of rules.entries()) {
      const next = new Set();
      for (const s of states)
        for (const rule of group) {
          const count = rule.feeds.filter((j) => bit(s, j)).length;
          next.add(bit(rule.truth, count) ? s | (1 << (n + i)) : s);
        }
      states = [...next];
    }
    const goals = states.filter((s) => terminals.every((i) => bit(s, n + i)));
    if (goals.length) possible.push(setting);
    if (goals.length && goals.length === states.length) robust.push(setting);
  }
  const fixed = layout.controls.flatMap((_, i) => {
    const v = bit(possible[0], i);
    return possible.length && possible.every((s) => bit(s, i) === v) ? [[i, Number(v)]] : [];
  });
  return { possible, robust, fixed };
}
export function directAnswers(input, remove = -1) {
  const { alphabet, length, history, revealed, configuration } = input;
  const rows = history.filter((_, i) => i !== remove);
  const marks = [...new Set(rows.flatMap((r) => r.marks))].sort();
  while (marks.length < 3) marks.push('unseen_style:' + marks.length);
  const laws = [];
  for (const exact of marks)
    for (const elsewhere of marks)
      for (const absent of marks)
        if (new Set([exact, elsewhere, absent]).size === 3)
          for (const order of configuration.allocation_orders) laws.push({ exact, elsewhere, absent, order });
  const candidates = [];
  for (let id = 0; id < alphabet.length ** length; id++) {
    const values = Array.from(
      { length },
      (_, i) => alphabet[Math.floor(id / alphabet.length ** (length - i - 1)) % alphabet.length],
    );
    if (revealed.some((v, i) => v !== null && v !== values[i])) continue;
    const code = values.map((v) => 'value:' + v);
    if (
      laws.some((l) =>
        rows.every((r) => {
          const actual = evaluateFeedbackAccounting(
            code,
            r.values.map((v) => 'value:' + v),
            l,
          );
          return r.marks.every((m, k) => m === actual[k]);
        }),
      )
    )
      candidates.push(code);
  }
  if (remove < 0) assert.equal(hash(candidates), input.hash);
  const fixed =
    candidates[0]?.flatMap((v, i) =>
      candidates.every((c) => c[i] === v) ? [[i, Number(v.slice(6))]] : [],
    ) ?? [];
  return { candidates, fixed };
}
if (import.meta.main) {
  const [circuit, code] = read('frozen');
  const panels = await replay(circuit),
    feedback = await replay(code);
  const common = panels.find((x) => x.n === 14);
  const projection = directCascade(common);
  assert.deepEqual(projection, {
    possible: [18, 22, 26, 30, 50, 54],
    robust: [],
    fixed: [
      [0, 0],
      [1, 1],
      [4, 1],
    ],
  });
  const changed = directCascade({ ...common, samples: common.samples.filter((_, i) => i !== 1) });
  assert.deepEqual(changed.fixed, [[4, 1]]);
  assert.equal(changed.possible.length, 16);
  const inputs = feedback.map(({ input }) => directAnswers(input));
  const answer = feedback.find((t) => t.n === 88);
  assert.deepEqual(inputs.at(-1).fixed, [
    [0, 5],
    [2, 5],
    [4, 4],
  ]);
  const counts = answer.input.history.map((_, i) => {
    const result = directAnswers(answer.input, i);
    assert.deepEqual(result.fixed, [[4, 4]]);
    return result.candidates.length;
  });
  assert.deepEqual(counts, [13, 21, 12]);
  console.log(projection, changed.possible.length, inputs.at(-1), counts);
}
