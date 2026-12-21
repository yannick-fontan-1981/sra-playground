// The held-out family is removed before deriving even the vote counts.
// Each source family contributes at most one vote per graph and observable.
import sources from './inquiry-sources.json' with { type: 'json' };
import { relationalMemory } from '../sic/algebra/analogy.ts';
import { fact } from '../sic/algebra/inference.ts';

function graph([id, mode, shape, previous, joined], site, input, peer, receipt) {
  const facts = [
    fact('arity/' + shape, { input }, receipt),
    fact('operation/' + mode, { site, input }, receipt),
    fact('after/' + previous, { input }, receipt),
    fact('asks/' + id, { site }, receipt),
  ];
  for (const role of joined?.split('+').filter(Boolean) ?? [])
    facts.push(fact('also/' + role, { site, input }, receipt));
  if (shape === 'pair')
    facts.push(fact('compares', { site, peer }, receipt), fact('alternative', { input, peer }, receipt));
  return facts;
}
export class InquiryAnalogy {
  constructor(fold, bank = sources.records) {
    if (!Number.isSafeInteger(fold) || fold < 0) throw Error('Missing held-out family');
    this.fold = fold;
    this.buckets = new Map();
    this.cache = new Map();
    for (const [signature, f, ...counts] of bank) {
      if (f === fold) continue;
      const data = signature.split('/');
      for (const [n, kind] of ['response', 'expectation'].entries()) {
        const [yes, no] = counts.slice(2 * n, 2 * n + 2);
        if (yes === no) continue;
        const receipt = [f, signature, kind].join('/'),
          base = 'donor/' + f;
        const input = base + '/gesture',
          site = base + '/role',
          peer = base + '/peer';
        const sample = {
          group: String(f),
          receipt,
          basis: 'observed',
          premises: graph(data, site, input, peer, receipt),
          result: fact(kind, { site, input }, receipt, no > yes),
        };
        const k = data[0] + '/' + kind;
        if (!this.buckets.has(k)) this.buckets.set(k, []);
        this.buckets.get(k).push(sample);
      }
    }
    for (const [k, x] of this.buckets) this.buckets.set(k, relationalMemory(x));
  }
  rate(job, command, previous, co = []) {
    const id = job.q.id;
    const key = [
      id,
      command.startsWith('ACTION6:') ? 'point' : 'key',
      job.follow && command !== job.follow ? 'pair' : 'single',
      previous,
      [
        ...new Set(
          co
            .filter(
              (other) =>
                other.q.id !== id &&
                ['C01', 'C03', 'C20', 'C21', 'C28'].includes(other.q.id) &&
                other.q.probe[1] === job.q.probe[1],
            )
            .map((other) => other.q.id),
        ),
      ]
        .sort()
        .join('+'),
    ];
    // Canonical representative of a renaming class. Neither a coordinate nor a
    // donor action enters the cache or the proposed continuation.
    const signature = key.join('/');
    if (!this.cache.has(signature)) {
      const scene = graph(key, 'current/site', 'current/input', 'current/peer', 'local');
      const score = { signature };
      for (const kind of ['response', 'expectation']) {
        const result = this.buckets.get(id + '/' + kind)?.(scene, kind, 4096);
        const pred =
          result?.status === 'complete' &&
          result.predictions.find(
            (p) => p.values.input === 'current/input' && p.values.site === 'current/site',
          );
        if (pred) {
          if ([...pred.supporting, ...pred.opposing].includes(String(this.fold)))
            throw Error('Family leakage');
          score[kind] = { yes: pred.supporting.length, no: pred.opposing.length };
        }
      }
      this.cache.set(signature, score);
    }
    return this.cache.get(signature);
  }
}
export function evidence({ yes = 0, no = 0 } = {}) {
  return yes + no < 2 ? 0 : (yes - no) / (yes + no + 2);
}
