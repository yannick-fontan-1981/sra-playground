import { schemaSample } from './i3c-schemas.mjs';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
// Only the independent judge knows which answer it asked for. Measure
// how much of that intention must be supplied in addition to real data.
export function task(routing, q, args, dir, judge) {
  const facts = {},
    records = {};
  if (q.ports.some((p) => p.arity)) Object.assign(facts, { domain: args[0] }, args[1]);
  else
    for (const [i, p] of q.ports.entries()) {
      const v = p.many ? args.slice(i) : args[i];
      if (v === undefined) continue;
      if (p.role.startsWith(q.method + '.record')) records[i + 1] = v;
      else facts[p.role] = v;
    }
  const all = routing.inspect({ facts, records });
  const variants = q.intents
    .reduce((a, token) => a.concat(a.map((v) => [...v, token])), [[]])
    .sort((a, b) => a.length - b.length);
  const wants = variants.find((tags) => {
    const options = tags.length ? routing.inspect({ facts, records, wants: tags }) : all;
    return options.length === 1 && options[0].id === q.id;
  });
  const decision = wants
    ? routing.orient({ facts, records, wants })
    : routing.solve(
        Object.fromEntries(q.ports.map((p, i) => [p.role, p.many ? args.slice(i) : args[i]])),
        q.goal,
      );
  if (decision.status === 'answer') {
    const shared =
      all.length > 1 && all.some((x) => x.id === q.id) && all.every((x) => x.method === q.method);
    if (shared) {
      const proposal = routing.orientMethod({ facts, records });
      if (proposal.status !== 'answer' || proposal.method !== q.method) throw Error('Wrong method ' + q.id);
    }
    if (judge === 'direct') schemaSample(dir, judge, q.method, args);
    if (decision.steps.at(-1) !== q.id) throw Error('Wrong capability for ' + q.id);
    writeFileSync(
      join(dir, judge + '.' + q.id + '.cue'),
      JSON.stringify({
        id: q.id,
        judge,
        wants: wants ?? null,
        methods: new Set(all.map((c) => c.method)).size,
        choices: all.length,
        shared,
      }),
    );
  }
  return decision;
}
