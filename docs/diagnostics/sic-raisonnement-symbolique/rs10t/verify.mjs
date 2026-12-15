import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { verifier } from '../rs10g/verify.mjs';
import options from './mesure.json' with { type: 'json' };
import { openReceipt } from '../../../../scripts/sic-active-receipts.mjs';
const path = (n) => new URL(n, import.meta.url);
const read = (n) => JSON.parse(readFileSync(path(n)));
verifier({ ...options, directory: import.meta.url, cuts: [54, 53] });
const index = read('receipts/index.json');
const names = Object.keys(index.games);
const write = process.argv.includes('--save');
const file = path('retraits.json.gz');
const logs = write
  ? names.map((c) => JSON.parse(readFileSync(join(process.argv[2], 'controle-retraits', c + '.json'))))
  : JSON.parse(gunzipSync(readFileSync(file)));
assert.deepEqual(
  logs.map((r) => r.code),
  names,
);
for (const group of logs) {
  const { code } = group;
  const { run } = openReceipt(code, index.games[code].input);
  assert.match(group.samples, /^[a-f0-9]{64}$/);
  for (const q of group.logs) {
    const e = run.effects[q.order - 1];
    assert.equal(q.family, e[7]);
    assert.equal(q.commands[0], 'ACTION' + e[0] + (e[0] === 6 ? ':' + e[1].x + ',' + e[1].y : ''));
    assert.match(q.key, /^[a-f0-9]{64}$/);
    assert.equal(q.level, Number(q.ref.split(':epoch:')[1].split(':')[0]));
    if (q.status !== 'reproduced') {
      assert.ok(['other_baseline', 'other_criterion'].includes(q.status));
      assert.equal(q.cut.length, 0);
      continue;
    }
    assert.deepEqual(
      q.read,
      q.cut.map((c) => c.id),
    );
    for (const c of q.cut) {
      assert.ok(['command', 'suffix', 'suspended', 'criterion', 'same'].includes(c.result));
      if (c.result === 'command') assert.notEqual(c.alternative[0], q.commands[0]);
      if (c.result === 'suffix') {
        assert.equal(c.alternative[0], q.commands[0]);
        assert.notDeepEqual(c.alternative, q.commands);
      }
      if (c.result === 'criterion') assert.notEqual(q.criterion, c.criterion);
      assert.ok(c.lost.every((p) => q.calls.includes(p)));
    }
  }
}
function group(rows) {
  const cases = rows.flatMap((r) => r.logs.map((q) => ({ ...q, code: r.code })));
  const cuts = cases.flatMap((r) => r.cut.map((c) => ({ ...c, code: r.code, order: r.order })));
  const kinds = ['command', 'suffix', 'suspended', 'criterion', 'same'];
  const unique = (xs) => [...new Set(xs)].sort();
  const stats = (rows) =>
    Object.fromEntries(kinds.map((k) => [k, rows.filter((r) => r.result === k).length]));
  const rules = Array.from({ length: 28 }, (_, i) => {
    const id = 'C' + String(i + 1).padStart(2, '0');
    const local = cuts.filter((t) => t.id === id);
    return {
      id,
      trials: local.length,
      ...stats(local),
      games: unique(local.map((x) => x.code)),
      changed: unique(
        local.filter((x) => ['command', 'suffix', 'suspended'].includes(x.result)).map((x) => x.code),
      ),
    };
  });
  return {
    games: rows.length,
    contexts: cases.length,
    reproduced: cases.filter((c) => c.status === 'reproduced').length,
    trials: cuts.length,
    ...stats(cuts),
    rulesTested: rules.filter((r) => r.trials).length,
    commandsChanged: rules.filter((r) => r.command).length,
    different: rules.filter((r) => r.changed.length).length,
    affectedGames: unique(rules.flatMap((r) => r.changed)).length,
    rules,
  };
}
const summary = {
  catalogue: group(logs.filter((t) => index.games[t.code].origin.id)),
  extras: group(logs.filter((t) => !index.games[t.code].origin.id)),
};
if (write) {
  writeFileSync(file, gzipSync(JSON.stringify(logs), { level: 9 }));
  writeFileSync(path('retraits.json'), JSON.stringify(summary, null, 2) + '\n');
} else assert.deepEqual(summary, read('retraits.json'));
for (const { rules, ...r } of Object.values(summary))
  console.log(
    r,
    'commandes',
    rules
      .filter((x) => x.command)
      .map((r) => r.id)
      .join(' '),
    'effets',
    rules
      .filter((x) => x.changed.length)
      .map((r) => r.id)
      .join(' '),
  );
