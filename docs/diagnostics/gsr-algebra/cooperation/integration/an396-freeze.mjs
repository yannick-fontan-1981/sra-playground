import { effects, impulse } from '../../../../../src/gsa/delayed-vector.mjs';
import { read, publish } from './an316-io.mjs';
const laws = [];
for (const g of read('AN396-counterexamples.json').results) {
  const examples = g.trained.map((t) => ({
    x: impulse(t.lagMotion, !t.facts.visible),
    y: impulse(t.effect, false),
  }));
  const rivals = effects(examples);
  const spec = read('AN389.json').laws.find((t) => t.code === g.code);
  const lag = spec.best[0].lag;
  const protocol = [];
  for (const context of [0, 1]) {
    for (const id of [1, 2, 3, 4, 5]) {
      for (const extra of [2, 6]) {
        protocol.push({ context, id, extra, mode: 'additional change' });
      }
      protocol.push({ context, id, extra: lag - 1, mode: 'repeat' });
      protocol.push({ context, id, extra: lag - 1, mode: 'second input' });
    }
  }
  laws.push({ code: g.code, examples, rivals, lag, refs: spec.refs, protocol });
}
publish('AN396-hypotheses.json', { laws });
console.log(laws.map((x) => [x.examples.length, x.rivals.length, x.protocol.length]));
