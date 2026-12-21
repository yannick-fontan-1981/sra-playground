// A receipt never substitutes for a live run.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { PLAYGROUND_GAMES } from '../../../../../src/games/playground-catalog.ts';
import {
  historicalReplayReferences,
  replayCampaignBudgets,
} from '../../../../../scripts/sic-replay-budgets.mjs';
import {
  officialReferences,
  deliveryReferences,
  deliveryBudgets,
} from '../../../../../scripts/sic-active-receipts.mjs';
import catalog from './catalog.json' with { type: 'json' };
const json = (file) => JSON.parse(readFileSync(file));
const sha = (data) => createHash('sha256').update(data).digest('hex');
const source = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
if (process.env.GITHUB_SHA) assert.equal(source, process.env.GITHUB_SHA);
const history = historicalReplayReferences(json('docs/architecture/sic-v8-level6-campaign-7bb9f152.json'));
const refs = json(officialReferences);
assert.deepEqual(
  catalog.map(({ code, levels, group }) => [code, levels, group]),
  PLAYGROUND_GAMES.map(({ code, levels, group }) => [code, levels, group]),
);
assert.equal(new Set(catalog.map((x) => x.code)).size, 137);
assert.equal(
  catalog.reduce((s, g) => s + g.levels, 0),
  923,
);
const modules = readdirSync('src/sic/algebra')
  .filter((n) => n.endsWith('.ts'))
  .map((n) => n.slice(0, -3))
  .sort();
assert.equal(modules.length, 57);
const [arm, key, root, limit = 'auto', remove] = process.argv.slice(2);
const goalFold =
  process.env.GSA_GOAL === '1' ? json(new URL('./I9-training.json', import.meta.url)).index : null;
const i3b = process.env.GSA_ROUTING === '1';
const i3 = process.env.GSA_I3 === '1';
const i2 = ['active', 'observe', 'off', 'plan-i2'].includes(arm) || (i3 && arm === 'base');
const durations = i2
  ? JSON.parse(gunzipSync(readFileSync(new URL('./I1-native.json.gz', import.meta.url)))).games
  : null;
const games = catalog.map(({ code, levels, history: past }) => {
  const budgets = i2 ? deliveryBudgets(code, levels) : replayCampaignBudgets(code, levels, history, refs);
  const seed = parseInt(sha('I1/' + code).slice(0, 8), 16);
  const prior = past[0] && JSON.parse(gunzipSync(readFileSync(past[0].path)));
  const stats = (prior?.packet ?? prior)?.run.levelStats ?? [];
  const weight = i2
    ? 5000 + durations.find((g) => g.code === code).meter.ms
    : 5000 + stats.reduce((s, l) => s + l.ms, 0) + (stats.length < levels ? 90000 : 0);
  assert(Number.isFinite(weight));
  return { code, levels, budgets, seed, weight };
});
const batches = Array.from({ length: i3 ? 24 : 28 }, (_, id) => ({ id, weight: 0, games: [] }));
for (const game of games.sort((a, b) => b.weight - a.weight)) {
  const batch = batches.reduce((a, b) => (a.weight <= b.weight ? a : b));
  batch.games.push(game);
  batch.weight += game.weight;
}
if (i2 && arm === 'plan-i2') {
  console.log(
    JSON.stringify(
      batches.flatMap((b) =>
        (process.env.GSA_A11 === '1'
          ? process.env.GSA_NIGHT === '56' || /^228[a-z]?$/.test(process.env.GSA_NIGHT??'')
            ? ['active', 'observe', 'base', 'off']
            : process.env.GSA_AN === '1'
              ? ['active', 'observe', 'base']
              : ['active', 'base']
          : i3b
            ? process.env.GSA_ADMISSION === '1'
              ? goalFold
                ? process.env.GSA_I11 === '1'
                  ? ['active', 'observe', 'base']
                  : ['active', 'observe']
                : process.env.GSA_RELAY_ONLY === '1'
                  ? ['relay']
                  : ['active', 'observe', 'relay']
              : ['active', 'observe', 'base']
            : i3
              ? ['active', 'observe', 'off', 'base']
              : ['active', 'observe', 'off']
        ).map((arm) => ({
          id: b.id,
          arm,
        })),
      ),
    ),
  );
  process.exit(0);
}
if (arm === 'active' && process.env.GSA_BATCH_CODES === '1') {
  console.log(JSON.stringify(batches[Number(key)].games.map((x) => x.code)));
  process.exit(0);
}
if (arm === 'plan') {
  console.log(JSON.stringify(batches.flatMap((b) => ['meter', 'plain'].map((arm) => ({ id: b.id, arm })))));
  process.exit(0);
}
assert(i2 || ['meter', 'plain'].includes(arm));
const selected = batches[Number(key)]?.games ?? games.filter((g) => g.code === key);
assert(selected.length);
if (!process.env.GITHUB_ACTIONS) assert(selected.length === 1, 'Local probes only');
const dir = join(root, 'receipts');
mkdirSync(dir, { recursive: true });
let failures = 0;
for (const game of selected) {
  const { code, seed, budgets } = game;
  const prefix = join(root, code + '.' + arm);
  const file = prefix + '.' + code + '.meter';
  const started = Date.now();
  try {
    const env = {
      ...process.env,
      I1_ARM: arm,
      ...(goalFold ? { GSA_FOLD: String(goalFold[code]) } : {}),

      I1_SEED: String(seed),
      SIC_REPLAY_REFERENCES: i2 ? deliveryReferences(code) : officialReferences,
      GSA_REMOVE_OFFER: remove ?? '',
      GSA_INTERRUPT_EXACT: '0',
    };
    execFileSync(
      process.execPath,
      [
        '--import',
        new URL('./native-meter.mjs', import.meta.url).href,
        'scripts/check-sic-chronological.mjs',
        code,
        limit,
        prefix,
        '1',
        'sic',
      ],
      { env, stdio: 'inherit' },
    );
    const run = json(prefix);
    const files = [prefix, file, file + '.events'];
    const hashes = files.map((f) => sha(readFileSync(f)));
    const meta = {
      source,
      arm,
      ...(goalFold ? { fold: goalFold[code] } : {}),
      seed,
      code,
      limit,
      remove,
      started,
      ended: Date.now(),
      hashes,
      modules,
      budgets,
      version: process.version,
      key,
    };
    const stamp = join(dir, code + '.' + arm);
    for (const [i, f] of files.entries())
      writeFileSync(stamp + '.' + i + '.gz', gzipSync(readFileSync(f), { level: 2 }));
    writeFileSync(stamp + '.json', JSON.stringify(meta));
    console.log(code, arm, run.levels, run.actions, run.reason, run.message ?? '');
    assert.equal(run.code, code);
    assert.equal(run.target, limit === 'auto' ? game.levels : Number(limit));
    if (process.env.GSA_A11 === '1' || (process.env.GSA_I16 === '1' && arm === 'base')) {
      assert.equal(run.authority, 0);
      assert.equal(run.mode, 'gsa-only');
    } else assert.equal(run.authority, run.actions);
    assert(run.levelStats?.length && !['error', 'harness_error'].includes(run.status));
    run.levelStats.forEach((l, i) => {
      assert.equal(l.level, i + 1);
      assert.deepEqual(l.budget, budgets[i]);
    });
  } catch (e) {
    failures++;
    console.error(code, e.message);
  }
}
assert.equal(failures, 0);
