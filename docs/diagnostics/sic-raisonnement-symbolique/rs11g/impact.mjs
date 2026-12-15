// Decision ablations on the native archive. No game or command is loaded.
// A single rule is hidden for one phase, then the actual state is restored.
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const edits = [
  [
    'inner-voice-histories.ts',
    'const groups = new Map<V, H[]>();',
    "if(globalThis.withdraw('P24'))histories=[];",
  ],
  [
    'inner-voice-proof-transfer.ts',
    'const usable = facts.filter',
    "if(globalThis.withdraw('EBG'))return {status:'unknown',answers:[]};",
  ],
  ['expected-coherences.ts', '      yield {', 'if(globalThis.withdraw(rule.id))continue;'],
  [
    'inner-voice-joint-assignments.ts',
    'const axes = [...choices, ...effects];',
    "if(globalThis.withdraw('P18'))return {status:'incomplete',reason:'model',visited:0};",
  ],
  [
    'inner-voice-common.ts',
    'const ids = claims.map',
    "if(globalThis.withdraw('P30'))claims=claims.map(c=>({...c,witness:null}));",
  ],
  [
    'inner-voice-paired-test.ts',
    'if (\n    !observes(test.first, first)',
    "if(globalThis.withdraw('P29'))return;",
  ],
  [
    'inner-voice-refutations.ts',
    'const { source, input, subject, predictions } = test;',
    "if(globalThis.withdraw('P26'))return;",
  ],
];
let removed, seen;
globalThis.withdraw = (id) => {
  seen?.add(id);
  return removed === id;
};
const loaded = new Set();
const hooks = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx),
      entry = edits.find(([file]) => url.endsWith('/sic/' + file));
    if (!entry) return mod;
    const [file, tag, guard] = entry;
    assert.equal(String(mod.source).replaceAll('\r', '').split(tag).length, 2, tag);
    loaded.add(file);
    return {
      ...mod,
      source: String(mod.source)
        .replaceAll('\r', '')
        .replace(tag, guard + tag),
    };
  },
});
const { startHandles, nextHandles, recordHandle } = await import('../../../../src/sic/handle-study.ts');
const { loadHandlePolicy } = await import('../../../../src/logos-engine/v6-handle.ts');
const { handlePoint } = await import('../../../../src/sic/handle-observations.ts');
hooks.deregister();
assert.equal(loaded.size, edits.length);
const policy = await loadHandlePolicy();
const code = process.argv[2] ?? 'HDL3';
assert.ok(['HDL2', 'HDL3'].includes(code));
const { frames, records } = JSON.parse(
  gunzipSync(readFileSync(new URL(`./${code}.observations.gz`, import.meta.url))),
);
const obs = (i) => ({
  observation_ref: records[i].ref,
  level_epoch: records[i].level,
  available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
});
const ids = [
  ...Array.from({ length: 28 }, (_, i) => 'C' + String(i + 1).padStart(2, '0')),
  'P18',
  'P26',
  'P24',
  'P29',
  'P30',
  'EBG',
];
const metrics = Object.fromEntries(ids.map((id) => [id, { seen: [], changed: [] }]));
const signature = (path) =>
  path?.map((t) => t.input + (t.selection ? '/' + t.after.actors[t.actor] : '')).join(' ') ?? '';
function audit(at, read, decide) {
  if (code === 'HDL2' && !at.startsWith('L7/')) return read();
  seen = new Set();
  const actual = read();
  const tested = seen;
  seen = undefined;
  const before = decide(structuredClone(actual));
  for (const id of tested) {
    metrics[id].seen.push(at);
    removed = id;
    const after = read();
    removed = undefined;
    const outcome = decide(after);
    if (outcome !== before) metrics[id].changed.push({ at, before, outcome });
  }
  return actual;
}
let previous;
for (const [start, end] of code === 'HDL3'
  ? [
      [0, 29],
      [29, 78],
    ]
  : [
      [0, 48],
      [48, 89],
      [89, 97],
      [97, 147],
      [147, 202],
      [202, 247],
      [247, 290],
    ]) {
  const plan = (m, i) =>
    m && !m.suspended ? nextHandles(m, frames[i], obs(i), 80 - (i - start), policy) : undefined;
  const choice = (m, i) => signature(plan(m, i));
  const level = records[start].level;

  let study = audit(
    'L' + level + '/start',
    () => startHandles(frames[start], obs(start), policy, structuredClone(previous)),
    (s) => choice(s, start),
  );
  for (let i = start; i < end; ) {
    const step = () => 'L' + level + '/' + (i - start + 1);
    const prepared = audit(
      step() + '/plan',
      () => {
        const copy = structuredClone(study);
        return { path: plan(copy, i), copy };
      },
      (x) => signature(x.path),
    );
    study = prepared.copy;
    const path = prepared.path;
    assert.equal(path?.length, records[i].length);
    for (const t of path) {
      assert.equal(t.input, records[i].actionRef);
      if (i === end - 1) {
        i++;
        break;
      }
      const replay = () => {
        const copy = structuredClone(study);
        recordHandle(copy, t, frames[i], frames[i + 1], obs(i), obs(i + 1), policy);
        return copy;
      };
      const outcome = (m) =>
        m.suspended ? 'suspended' : records[i + 1].index === 0 ? choice(m, i + 1) : 'continue';
      study = audit(step() + '/return', replay, outcome);
      assert.ok(!study.suspended);
      i++;
      if (!records[i - 1].actual.outcome.matched) break;
    }
  }
  previous = study;
}

for (const [id, effect] of Object.entries(metrics))
  if (effect.changed.length) console.error(id, effect.changed.length, effect.changed[0].at);
delete globalThis.withdraw;
console.log(JSON.stringify(metrics, null, 2));
