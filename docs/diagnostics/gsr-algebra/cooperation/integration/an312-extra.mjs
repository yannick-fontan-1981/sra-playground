// Test the rule frozen in 29cd074 on longer branches. The command-only
// control learns the last action that restored the geometry in the short trials.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import original from './AN312.json' with { type: 'json' };
import { readBranch, revisedMotion } from '../../../../../src/gsa/motion-inquiry.mjs';
const file = (n) => new URL(n, import.meta.url);
const save = process.argv.includes('--write');
const selected = original.cases.filter((g) => g.restoration?.length);
const previous = JSON.parse(gunzipSync(readFileSync(file('AN311-arms.gz'))));
const archive = file('AN312-extra.gz');
const records = save
  ? selected.map((x) => JSON.parse(gunzipSync(readFileSync(join(process.argv[3], x.code + '.extended.gz')))))
  : JSON.parse(gunzipSync(readFileSync(archive)));
assert.deepEqual(
  records.map((x) => x.code),
  selected.map((x) => x.code),
);
const totals = {},
  games = [];
const same = (p, q) => p.every((x, i) => x === q[i]);
const sum = (o, k, n = 1) => (o[k] = (o[k] ?? 0) + n);
const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
import { replays } from './an289-receipts.mjs';
const observed = new Map();
for await (const { code, packets } of replays())
  if (selected.some((x) => x.code === code))
    observed.set(code, new Set(packets.map((packet) => hash(packet[0]))));
for (const row of [...previous, ...JSON.parse(gunzipSync(readFileSync(file('AN293-arms.gz'))))])
  if (observed.has(row.code))
    for (const packet of row.arms.flat()) observed.get(row.code).add(hash(packet[0]));
for (const { code, plan, arms, pairs } of records) {
  const {
    result: { control, probe, direct },
    restoration,
  } = selected.find((x) => x.code === code);
  const known = previous.find((x) => x.code === code);
  assert.deepEqual(plan, known.plan);
  assert.deepEqual(arms.slice(0, 2), known.arms.slice(0, 2));
  const commands = restoration.filter((r) => r.prediction?.choice === 'restored').map((r) => r.command);
  const reverse = direct.unconditional !== 'refuted';
  const all = arms[1][1][5].filter((id) => id >= 1 && id <= 5);
  assert.deepEqual(
    pairs,
    all.flatMap((i) => all.map((j) => [i, j])),
  );
  assert.equal(pairs.length, arms.length - 2);
  const counts = {},
    cases = [];
  const count = (k) => {
    sum(counts, k);
    sum(totals, k);
  };
  const seen = observed.get(code);
  for (const [i, arm] of arms.slice(2).entries()) {
    count('trials');
    const path = pairs[i];
    assert.deepEqual(arm.slice(0, 2), arms[1].slice(0, 2));
    assert.deepEqual(arm[2], known.arms[2 + all.indexOf(path[0])][2]);
    if (
      arm.length !== 5 ||
      arm.some((p) => p[2] !== plan.level || p[3] !== arm[0][3] || p[4] !== 'NOT_FINISHED')
    ) {
      count('interrupted');
      continue;
    }
    const rows = arm.map((p) => p[0]);
    const first = readBranch(plan, rows.slice(0, 4));
    if (first.state !== 'visible') {
      count(first.state);
      continue;
    }
    const start = first.trace.at(-1);
    const law = revisedMotion(plan, control, probe, reverse, start);
    assert.notEqual(law.choice, 'suspend');
    const change = reverse ? probe.da : probe.db;
    const position = reverse ? start.a : start.b;
    const separate = position.map((x, i) => x + change[i]);
    const last = commands.includes(path[1]) ? law.always : separate;
    const fresh = !seen.has(hash(arm[3][0]));
    seen.add(hash(arm[3][0]));
    const final = readBranch(plan, rows);
    if (final.state !== 'visible') {
      count(final.state);
      continue;
    }
    if (!same(law.required, reverse ? final.db : final.da)) {
      count('unmatched driver');
      continue;
    }
    const actual = reverse ? final.trace.at(-1).a : final.trace.at(-1).b;
    const metrics = {
      law: same(actual, law.predicted),
      command: same(actual, last),
      always: same(actual, law.always),
      stay: same(actual, position),
    };
    count('matched');
    count(law.choice);
    if (metrics.law) count(law.choice + 'Hit');
    if (fresh) count('fresh');
    if (!same(last, law.predicted)) {
      count('disagree');
      if (metrics.law) count('lawOnly');
      if (metrics.command) count('commandOnly');
    }
    for (const [k, v] of Object.entries(metrics))
      if (v) {
        count(k);
        if (fresh) count('fresh_' + k);
      }
    cases.push({ path, fresh, law, last, actual, metrics });
  }
  games.push({ code, commands, counts, cases });
}
if (save) writeFileSync(archive, gzipSync(JSON.stringify(records)));
const body = JSON.stringify({ totals, games, sha256: hash(records) }) + '\n';
if (save) writeFileSync(file('AN312-extra.json'), body);
assert.equal(readFileSync(file('AN312-extra.json'), 'utf8').trim(), body.trim());
console.log(totals);
