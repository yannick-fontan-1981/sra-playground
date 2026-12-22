import { replays } from './an289-receipts.mjs';
import { hash } from './an313-receipts.mjs';
import { publish, file, read } from './an316-io.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { bindings, remember } from '../../../../../src/gsa/law-perception.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const manifest = read('AN313.json');
const campaign = process.argv.includes('--an458')
  ? 'AN458'
  : process.argv.includes('--an457')
    ? 'AN457'
    : process.argv.includes('--an446')
      ? 'AN446'
      : process.argv.includes('--an445')
        ? 'AN445'
        : process.argv.includes('--an435')
          ? 'AN435'
          : process.argv.includes('--an433')
            ? 'AN433'
            : process.argv.includes('--an397')
              ? 'AN397'
              : 'AN349';
const fresh = campaign !== 'AN349' || process.argv.includes('--fresh');
let receipts;
if (fresh) {
  const body = gunzipSync(readFileSync(file(campaign + '-fresh.gz'))).toString();
  assert.equal(hash(body), read(campaign + '-fresh.json').sha);
  receipts = JSON.parse(body);
}
const archive = [],
  summary = [];
for await (const g of fresh ? receipts : replays()) {
  const { code, fold } = g;
  const spec = manifest.games.find((s) => s.code === code);
  const frames = fresh ? g.frames : g.packets.map((p) => [p[0], p[2], p[3], p[4]]);
  const commands = fresh ? g.commands : g.effects.map((e) => e[1]);
  const stats = { missing: 0, ambiguous: 0, returns: 0, cold: 0, interruptions: 0 },
    rows = [];
  const at = frames.map((p) => hash(p[0]));
  let tree, past, dead, start;
  for (const [i, c] of commands.entries()) {
    const t = Date.now();
    const [r, l, cr] = frames[i],
      [next, n, credit, state] = frames[i + 1];
    if (l !== n || cr !== credit || state !== 'NOT_FINISHED') {
      stats.interruptions++;
      tree = null;
      continue;
    }
    if (!tree) {
      tree = new MotionTree(r);
      start = i;
      past = new Map();
      dead = new Map();
    }
    const action = { id: c.id, data: c.data ?? null };
    const packet = bindings(tree, action, past);
    tree.forecast(action);
    const k = Math.max(i - 3, start);
    const prefix = hash([at.slice(k, i + 1), commands.slice(k, i + 1).map((c) => [c.id, c.data ?? null])]);
    const pending = [];
    for (const [sig, p] of tree.tracks) {
      const fields = packet.get(p.id);
      if (!fields) {
        stats.cold++;
        continue;
      }
      const ref = hash([prefix, p.bbox, p.color, fields.vectors.response]);
      pending.push({ i, start, level: l, id: p.id, prefix, ref, ...fields });
    }
    const old = tree.tracks;
    tree.observe(next);
    for (const [sig, p] of old) if (!tree.tracks.has(sig)) dead.set(sig, i);
    for (const sig of tree.tracks.keys())
      if (dead.has(sig)) {
        if (i - dead.get(sig) <= 3) stats.returns++;
        dead.delete(sig);
      }
    for (const record of pending) {
      const result = tree.unique.get(record.id)?.step;
      if (!result) stats[tree.censored.get(record.id)]++;
      else rows.push({ ...record, actual: result });
    }
    remember(tree, action, past);
    if (Date.now() - t > 180000) throw Error('budget');
  }
  const meta = { code, fold, split: spec.split, steps: commands.length, stats };
  summary.push({ ...meta, count: rows.length });
  archive.push({ ...meta, rows });
}
assert.equal(archive.length, 137);
const total = summary.reduce((n, g) => n + g.count, 0);
if (!fresh) assert.equal(total, 36809);
const name = campaign !== 'AN349' ? campaign + '-observations' : 'AN352-' + (fresh ? 'fresh' : 'history');
const body = JSON.stringify(archive);
const url = file(name + '.gz');
if (process.argv.includes('--write')) writeFileSync(url, gzipSync(body));
assert.equal(hash(gunzipSync(readFileSync(url)).toString()), hash(body));
publish(name + '.json', { total, digest: hash(body), summary });
console.log(name, total, summary.filter((g) => g.count).length);
