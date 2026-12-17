// A goal is a sequence of observations. Fit once, pre-commit each plan,
// then enumerate the environment solely to check reachability and execution.
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { fit, inputs, codes } from './learn-worlds.mjs';
import { simulate } from '../../../../../src/sic/algebra/behavior.ts';
import { nextExperiment } from '../../../../../src/sic/algebra/sequence.ts';

const words = (alphabet, n) =>
  Array.from({ length: 2 ** n }, (_, j) => Array.from({ length: n }, (_, i) => alphabet[(j >> i) & 1]));
export function compose(inputs, predict, pattern) {
  const criteria = pattern.map((_, i) => String(i));
  const goal = { source: 'request', rule: 'C21', criteria };
  const s = { word: [], outputs: [] };
  let examined = 0;
  for (let i = 0; i < pattern.length; i++) {
    const decision = nextExperiment(
      {
        goal,
        start: s,
        inputs,
        models: new Map([['prediction', predict]]),
        safe: ({ outputs }) => outputs.every((v, i) => v === pattern[i]),
        measure: ({ outputs }) => Object.fromEntries(pattern.map((v, i) => [String(i), v === outputs[i]])),
      },
      pattern.length - i,
      512,
    );
    examined += decision.examined ?? 0;
    if (decision.status !== 'plan') return { examined };
    s.word.push(decision.choice.input);
    s.outputs.push(decision.choice.branches[0].value);
  }
  return { examined, word: s.word };
}
export function policies(fit) {
  const { history, models, factors } = fit;
  const root = new Map(history.map((t) => [t.word[0], t.outputs[0]]));
  const flat = (word) => word.map((i) => root.get(i));
  const table = (word) => factors.predict(word).outputs;
  const machine = (word) => models[1].machine && simulate(models[1].machine, word)?.outputs;
  return { flat, table, machine, available: (word) => machine(word) ?? table(word) };
}
export function evaluate(code, extra) {
  const training = fit(code);
  const { prefixes, experiment } = training;
  const methods = { ...policies(training), ...extra?.(training) };
  const rows = Object.fromEntries(
    Object.keys(methods).map((k) => [k, { planned: 0, success: 0, wrong: 0, examined: 0 }]),
  );
  const bases = words(inputs, 9).filter((w) => !prefixes.has(w.join('')));
  const selected = Array.from({ length: 16 }, (_, i) => bases[Math.floor((i * bases.length) / 16)]);
  assert.equal(new Set(selected).size, 16);
  const tasks = words(['changed', 'still'], 3);
  let reachable = 0;
  for (const prefix of selected) {
    const candidates = tasks.map((pattern) =>
      Object.entries(methods).map(([name, fn]) => {
        const plan = compose(inputs, (word) => fn([...prefix, ...word])?.slice(prefix.length), pattern);
        return { name, ...plan };
      }),
    );
    const reality = new Map(
      words(inputs, 3).map((suffix) => [
        suffix.join(''),
        experiment([...prefix, ...suffix]).outputs.slice(prefix.length),
      ]),
    );
    for (const [i, pattern] of tasks.entries()) {
      const valid = (outputs) => pattern.every((v, j) => outputs[j] === v);
      if ([...reality.values()].some(valid)) reachable++;
      for (const { name, word, examined } of candidates[i]) {
        const row = rows[name];
        row.examined += examined;
        if (!word) continue;
        row.planned++;
        if (valid(reality.get(word.join('')))) row.success++;
        else row.wrong++;
      }
    }
  }
  return { code, tasks: tasks.length * selected.length, reachable, rows };
}
if (import.meta.main) {
  const results = Object.keys(codes).map((code) => evaluate(code));
  writeFileSync(process.argv[2], JSON.stringify(results, null, 2) + '\n');
  for (const { code, reachable, rows } of results)
    console.log(code, reachable, ...Object.values(rows).map((r) => r.success + '/' + r.wrong));
}
