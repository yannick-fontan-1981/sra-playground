import { games, start, digest, step, comparable } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { signature, delayPrior } from '../../../../../src/gsa/delay-prior.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { anticipate } from '../../../../../src/gsa/opening-reaction.mjs';
import { opening } from '../../../../../src/gsa/opening-laws.mjs';
import assert from 'node:assert/strict';
const source = unpack('AN474'),
  checks = read('AN479.json').checks;
const examples = source.flatMap(({ fold, scene, split, sizes, rows }, i) =>
  split === 'development' && checks[i].aliases
    ? [
        {
          fold,
          scene,
          x: signature(
            sizes,
            rows.map((t) => t.c),
          ),
          change: checks[i].different > 0,
        },
      ]
    : [],
);
const dev = read('AN457.json').partitions.development,
  fits = read('AN465c.json').fits;
const records = [],
  unavailable = new Set(read('AN474-fourth.json').unavailable.map(([code]) => code));
for (const { code, fold, split } of games.filter((g) => !unavailable.has(g.code))) {
  const s = await start(code, 4),
    { b, commands } = s;
  const frame = b.frame;
  const sizes = [...new MotionTree(frame).tracks.values()].map((t) => t.area);
  const prior = delayPrior(signature(sizes, commands), examples, fold, hash(frame));
  assert.ok(!prior.families.includes(fold));
  const pos = dev.indexOf(fold),
    fit = pos < 0 ? 0 : 1 + (pos % 2);
  const scores = commands.map((c) => anticipate(opening(frame, c, b.availableActionIds), fits[fit]).p);
  const lock = scores.indexOf(Math.max(...scores)),
    point = commands.findIndex((c) => c.id === 6);
  const probes = commands.map((_, i) => {
    const used = i % 3 === 0 ? i : i % 3 === 1 && point >= 0 ? point : (i + 1) % commands.length;
    return commands.findLastIndex((_, j) => j !== used && j !== lock);
  });
  const seal = hash([prior, probes]);
  const rows = [];
  for (const [i, c] of commands.entries()) {
    const { d, end } = await s.run(c);
    const j = probes[i];
    const row = { same: s.root === digest(end), direct: digest(end) };
    if (j >= 0 && comparable(b, end) && end.availableActionIds.includes(commands[j].id))
      row.final = digest(await step(d, commands[j]));
    rows.push(row);
  }
  assert.equal(seal, hash([prior, probes]));
  const trials = rows.flatMap((r, i) =>
    r.final && r.same ? [{ i, probe: probes[i], change: r.final !== rows[probes[i]].direct }] : [],
  );
  records.push({
    code,
    fold,
    split,
    seal,
    prior,
    actions: rows.length,
    probed: rows.filter((r) => r.final).length,
    trials,
  });
}
function evaluate(list) {
  const usable = list.filter((g) => g.trials.length);
  const entries = usable.flatMap((g) => g.trials.map((t) => ({ ...t, p: g.prior.p })));
  const sum = (a, f) => a.reduce((s, t) => s + Number(f(t)), 0);
  return {
    games: list.length,
    eligible: usable.length,
    actions: sum(list, (g) => g.actions),
    probed: sum(list, (g) => g.probed),
    n: entries.length,
    positiveGames: usable.filter((g) => g.trials.some((t) => t.change)).map((g) => g.code),
    changed: sum(entries, (t) => t.change),
    tp: sum(entries, (t) => t.change && t.p > 0.5),
    fp: sum(entries, (t) => !t.change && t.p > 0.5),
    brier: sum(entries, (t) => (t.p - Number(t.change)) ** 2) / entries.length,
  };
}
const total = evaluate(records),
  reserved = evaluate(records.filter((g) => g.split !== 'development'));
publish('AN480-delay.json', { total, reserved, records });
console.log(JSON.stringify(total));
console.log(JSON.stringify(reserved));
