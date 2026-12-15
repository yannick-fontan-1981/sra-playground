// Source re-examination on observations of RS-10T. No new game or reward.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const json = (p) => JSON.parse(readFileSync(p));
const gz = (p) => JSON.parse(gunzipSync(readFileSync(p)));
const hash = (obj) => createHash('sha256').update(JSON.stringify(obj)).digest('hex');
let suppressed;
const calls = new Set(),
  opened = new Set();
globalThis.rs10u = (id) => {
  (id === 'C12' ? opened : calls).add(id);
  return suppressed === id;
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    const anchor = url.endsWith('/src/sic/expected-coherences.ts')
      ? 'yield {\n        id: rule.id,'
      : url.endsWith('/src/sic/inner-voice-return.ts')
        ? 'return facts.filter('
        : null;
    if (!anchor) return m;
    const s = String(m.source).replaceAll('\r', '');
    assert.equal(s.split(anchor).length, 2);
    const tap = anchor.startsWith('yield')
      ? "if(rule.id==='C12' && globalThis.rs10u(rule.id))continue;"
      : "if(globalThis.rs10u('P07'))return [];";
    return { ...m, source: s.replace(anchor, tap + anchor) };
  },
});
const { createNativeV6Runtime, NATIVE_V6_REFERENCE_COMMIT } = await import(
  '../../../../src/logos-engine/v6-native-runtime.ts'
);
const { defaultRecoveryPack } = await import('../../../../src/sic/active-recovery.ts');
const { publicFrameHash } = await import('../../../../src/logos-engine/v6-native-observer.ts');
const cwd = join('reference/v6', NATIVE_V6_REFERENCE_COMMIT, 'source/agents/yf_arc3_v6');
const data = {
  common: json(join(cwd, 'laya_proto/common_frontier_policy.drm.json')),
  strategy: json(join(cwd, 'morphology_policy/strategy.drm')),
};
const recovery = { ...defaultRecoveryPack, solver: 'sic', relationMode: 'active' };
const cmds = (arr) =>
  arr?.map((a) =>
    a.action_ref === 'ACTION6' ? a.action_ref + ':' + a.data.x + ',' + a.data.y : a.action_ref,
  ) ?? [];
const criterion = (p) => p?.steps?.[0]?.resolutionExplanation?.choice?.criterion ?? null;
const { NativeKnowledgeStore } = await import('../../../../src/logos-engine/v6-knowledge-store.ts');
async function selected(sample, rows, id) {
  const { observation, inputs, remaining, state, context } = structuredClone(sample);
  const engine = await createNativeV6Runtime(data, { recovery });
  const family = engine.families.find((f) => f.id === sample.family);
  if (!family) return { error: 'unavailable' };
  await family.attachPrograms?.(new NativeKnowledgeStore('rs10t', observation.observation_ref));
  if (family.nativeState && family.restoreNative) family.restoreNative(state);
  else family.restore(state);
  const execution = { ...context, remainingLevelActions: remaining, yieldControl: async () => {} };
  calls.clear();
  opened.clear();
  suppressed = id;
  try {
    const p = await family.propose(observation, rows, inputs, remaining, execution);
    return {
      commands: p?.status === 'proposed' ? cmds(p.actions) : [],
      criterion: criterion(p),
      calls: [...calls].sort(),
      ids: [...opened].sort(),
      status: p?.status ?? 'no_proposal',
    };
  } finally {
    suppressed = undefined;
  }
}

function samples(code) {
  const f = new URL('./' + code + '.json.gz', import.meta.url);
  if (existsSync(f)) return gz(f);
  const ref = json(new URL('../rs10t/receipts/index.json', import.meta.url)).games[code];
  const base = join('.sic-iv08', '10T', 'catalogue', ref.origin.name, 'strict.jsonl.' + code + '.');
  const cases = gz(base + 'contexts.gz');
  const { records, errors } = gz(base + 'rs.gz');
  assert.deepEqual(errors, []);
  const frames = gz(base + 'frames.gz');
  const kept = cases
    .filter((s) => s.linked.includes('C12'))
    .map((s) => {
      const t = records.find((row) => row.ref === s.at);
      assert.ok(t && t.index === 0 && s.family === t.family);
      return { sample: s, order: t.order, rows: frames[t.order - 1] };
    });
  writeFileSync(f, gzipSync(JSON.stringify(kept), { level: 9 }));
  return kept;
}
const log = [];
for (const code of process.argv.slice(2)) {
  assert.ok(['SIGN', 'SMLP'].includes(code));
  for (const { sample: s, rows, order } of samples(code)) {
    assert.equal(s.at.split(':frame:').at(-1), await publicFrameHash(rows));
    const before = cmds(s.actions);
    const full = await selected(s, rows);
    const withoutC = await selected(s, rows, 'C12');
    const withoutP = await selected(s, rows, 'P07');
    const control = await selected(s, rows);
    assert.deepEqual(control, full);
    const row = {
      code,
      order,
      level: s.observation.level_epoch,
      at: s.at,
      key: hash(s),
      before,
      priorCriterion: s.criterion,
      full,
      withoutC,
      withoutP,
    };
    log.push(row);
    console.log(
      code,
      order,
      before.join(' '),
      full.commands.join(' ') || '-',
      full.criterion === s.criterion,
      full.ids,
      full.calls,
      withoutC.commands.join(' ') || '-',
      withoutP.commands.join(' ') || '-',
    );
  }
}
if (process.env.RS_REPORT) writeFileSync(process.env.RS_REPORT, JSON.stringify(log, null, 2) + '\n');
