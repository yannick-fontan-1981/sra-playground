import { lessons, nominate } from '../../../../../src/gsa/interaction-conditions.mjs';
import { start, step, comparable, progress } from './an469-native.mjs';
import { pointTrial } from './an655-point.mjs';
import { publish, read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
const alt = process.argv.includes('--replicate'),
  suffix = alt ? '-alt' : '';
const report = read('AN658.json').series[Number(alt)],
  sources = unpack('AN653');
const cases = [];
for (const g of read('AN659' + suffix + '.json').checks) {
  if (!report.candidates.includes(g.code)) continue;
  const fold = read('AN313.json').games.find((r) => r.code === g.code).fold;
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined);
  const original = g.withdrawals[0].points,
    short = [];
  for (let mask = 1; mask < 2 ** original.length; mask++) {
    const indices = original.flatMap((p, j) => (mask & (1 << j) ? [j] : []));
    let b = s.b,
      d;
    for (const i of indices) {
      if (!comparable(s.b, b) || !b.availableActionIds.includes(6)) break;
      const cmd = { id: 6, data: original[i] };
      if (!d) {
        const launch = await s.run(cmd);
        b = launch.end;
        d = launch.d;
      } else b = await step(d, cmd);
    }
    if (progress(s.b, b)) short.push(indices);
  }
  short.sort((a, b) => a.length - b.length);
  const ablations = [];
  for (const { drop, pass } of g.withdrawals) {
    if (pass || drop.length !== 1) continue;
    const id = drop[0],
      group = sources.filter((x) => x.fold === id);
    const base = lessons(sources, fold),
      without = lessons(sources, fold, drop);
    async function test(fn) {
      const run = await pointTrial(s, base, 'analogy', (cs, h, _, arm) => nominate(cs, h, fn(h.length), arm));
      return { pass: run.pass, points: run.events.map((e) => e.point) };
    }
    const alone = await test(() => lessons(group, fold));
    const events = [];
    for (const [j] of original.entries()) events.push(await test((t) => (t === j ? without : base)));
    const levels = [];
    for (const l of group) {
      const kept = lessons(
        sources.filter((r) => r !== l),
        fold,
      );
      const single = lessons(
        sources.filter((r) => r.fold !== id || r === l),
        fold,
      );
      levels.push({
        idx: l.idx,
        level: l.level,
        removed: (await test(() => kept)).pass,
        retained: (await test(() => single)).pass,
      });
    }
    ablations.push({ id, alone, events, levels });
  }
  cases.push({ code: g.code, short, ablations });
}
const id = 'AN659C' + suffix;
publish(id + '.json', { digest: report.digest, cases });
console.log(id, cases.length);
