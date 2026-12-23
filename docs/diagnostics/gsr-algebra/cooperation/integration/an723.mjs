import { examples, fit, revise, plan } from '../../../../../src/gsa/method-learning.mjs';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
const terms = unpack('AN722').terms;
// Synthetic intervention bench. Generator and episode verifier are outside
// the agent. Public effects describe only the latest event. The horizon and
// menu are known. Nothing identifies the hidden goal or a successful plan.
function world(seed, length) {
  let state = parseInt(hash(seed).slice(0, 8), 16);
  const draw = (n) => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor((state / 2 ** 32) * n);
  };
  const roles = [0, 1, 2].map((i) => 'r' + hash([seed, i]).slice(0, 12));
  const signals = roles.map((r) => 'e' + hash(r).slice(0, 12));
  const target = Array.from({ length }, () => draw(3));
  const shifted = draw(3);
  function step(history, role) {
    const seq = [...history.map((t) => roles.indexOf(t.role)), roles.indexOf(role)];
    const suffix = seq.slice(-length);
    const ok = suffix.length === length && suffix.every((v, i) => v === target[i]);
    return { role, effect: ok ? 'credit' : signals[(seq.at(-1) + shifted) % 3] };
  }
  const demos = [];
  for (let i = 0; i < 24; i++) {
    const steps = [];
    for (let k = 0; k < 4; k++) {
      const t = step(steps, roles[draw(3)]);
      steps.push(t);
      if (t.effect === 'credit') break;
    }
    demos.push({ steps });
  }
  return { step, roles, demos };
}
const results = [];
for (const length of [1, 2, 3])
  for (let i = 0; i < 32; i++) {
    const { roles, demos, step } = world('AN723/v1/' + i + '-' + length, length);
    const data = examples(demos);
    const learned = revise(examples(demos.slice(0, 16)), examples(demos.slice(16)));
    const methods = {
      role: ['role'],
      teacher: terms,
      local: learned.model.terms,
      reverse: [...terms].reverse(),
    };
    const wins = {},
      costs = {};
    for (const [name, grammar] of Object.entries(methods)) {
      const m = fit(data, grammar),
        history = [];
      for (let k = 3; k > 0; k--) {
        const t = step(history, plan(m, history, roles, k).role);
        history.push(t);
        if (t.effect === 'credit') break;
      }
      wins[name] = history.at(-1).effect === 'credit';
      costs[name] = history.length;
    }
    // Strong control: replay the shortest positive suffix (including a
    // truncated last three from longer traces). No knowledge of target length.
    const prior = demos
      .filter((d) => d.steps.at(-1).effect === 'credit')
      .sort((a, b) => a.steps.length - b.steps.length)[0];
    const played = [];
    for (const t of prior?.steps.slice(-3) ?? []) {
      played.push(step(played, t.role));
      if (played.at(-1).effect === 'credit') break;
    }
    wins.copy = played.at(-1)?.effect === 'credit';
    costs.copy = played.length;
    results.push({
      length,
      i,
      examples: data.length,
      positives: data.filter((t) => t.effect === 'credit').length,
      local: learned.model.terms,
      wins,
      costs,
    });
  }
const summary = [1, 2, 3].map((n) => {
  const rs = results.filter((t) => t.length === n);
  return Object.fromEntries(Object.keys(rs[0].wins).map((k) => [k, rs.filter((t) => t.wins[k]).length]));
});
publish('AN723.json', { terms, summary, results });
console.log(JSON.stringify(summary));
