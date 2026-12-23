import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { hash } from './an313-receipts.mjs';
import { publish, read } from './an316-io.mjs';
import { store } from './an352-io.mjs';
import { cat, prior } from './an670.mjs';
import { view } from './an682.mjs';
const revision = '2662224cd5c79fbf2f6ed122c2cc2b9d6f044a8e';
const file = (f) =>
  execFileSync('git', ['show', revision + ':docs/hid/' + f], { maxBuffer: 8 * 1024 * 1024 });
const long = JSON.parse(file('HID-intentions.json')).games;
const games = read('AN313.json').games;
const old = cat(656),
  base = cat(671);
const audit = cat(680).map((r, i) => {
  const hid = r.branches.hid;
  const reference = view(old[i], r, base[i]).joint;
  const historical = long.find((t) => t.code === r.code).after;
  return {
    code: r.code,
    split: r.split,
    fold: r.fold,
    won: reference.pass,
    long: historical.won > 0,
    decision: !hid ? 'retained' : !hid.trace.length ? 'declined' : hid.pass ? 'credit' : hid.stop,
    previous: prior(old[i]).pass,
  };
});
const held = audit.filter((r) => r.split !== 'development' && !r.won);
const candidates = held.filter((t) => !t.long).map((t) => t.code);
publish('AN686.json', { revision, audit, candidates });
const archive = JSON.parse(gunzipSync(file('HID-08/lessons.json.gz')));
const lessons = [];
const allowed = new Set([
  'move',
  'turn',
  'reverse',
  'operate',
  'point',
  'repeat-point',
  'repeat-move',
  'repeat-operate',
]);
for (const { code, levels } of archive) {
  const g = games.find((t) => t.code === code);
  if (g.split !== 'development') continue;
  for (const t of levels) {
    if (!t.won || t.source !== 'manual' || !t.rows.length || t.rows.length > 8) continue;
    // Omit preference, predictions, rival, traces and absolute action data.
    const steps = t.rows.map(([context, , role, features, , , , effect]) => ({ role, features, effect }));
    if (!steps.every((t) => allowed.has(t.role))) continue;
    assert.equal(steps.at(-1).effect, 'credit');
    lessons.push({ fold: g.fold, menu: t.rows[0][0].split('/').slice(0, 3).join('/'), steps });
  }
}
const id = 'AN687';
publish(id + '.json', {
  revision,
  digest: store(id, lessons),
  gamesDigest: hash(games),
  lessons: lessons.length,
  folds: new Set(lessons.map((t) => t.fold)).size,
});
console.log(
  'held',
  held.length,
  'eligible',
  candidates.length,
  'lessons',
  lessons.length,
  'families',
  new Set(lessons.map((t) => t.fold)).size,
);
