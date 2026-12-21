import { induceAccumulator } from '../../../../../src/gsa/event-accumulation.mjs';
import { read, publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
const results = read('AN396-vector.json').results.map((r) => {
  const samples = r.arms
    .filter((t) => t.observed && t.x && t.next)
    .map((t) => ({ events: [t.x, t.next], actual: t.observed }));
  const ranked = induceAccumulator(samples);
  const [winner] = ranked;
  const sequences = [];
  for (let a = 1; a <= 5; a++)
    for (let b = 1; b <= 5; b++) for (let c = 1; c <= 5; c++) sequences.push([a, b, c]);
  const protocol = sequences.sort((a, b) => hash(a).localeCompare(hash(b))).slice(0, 20);
  const record = {
    code: r.code,
    samples: samples.length,
    searched: ranked.length,
    winner,
    rivals: ranked.filter((x) => x.correct === winner.correct),
    protocol,
  };
  console.log(winner, record.rivals.length);
  return record;
});
publish('AN396-accumulator.json', { results });
