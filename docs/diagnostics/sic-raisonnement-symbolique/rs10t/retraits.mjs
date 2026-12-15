import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import options from './mesure.json' with { type: 'json' };
import points from './points.json' with { type: 'json' };

const path = (n) => new URL(n, import.meta.url);
const read = (file) => readFileSync(file, 'utf8').trim();
const json = (file) => JSON.parse(read(file));
const gun = (file) => JSON.parse(gunzipSync(readFileSync(file)));
const base = process.argv[2] ?? '.sic-iv08/10T';
const actual = join(base, 'catalogue'),
  dest = join(base, 'controle-retraits');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const calls = new Set(),
  opened = new Set();
let suppressed;
globalThis.asPrincipleRS = (key) => calls.add(key);
globalThis.asQuestionRS = (id) => {
  opened.add(id);
  return id === suppressed;
};
// These hooks are local to the isolated reader. No dispatch is imported here.
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    const file = url.match(/\/src\/sic\/([^/]+)\.ts$/)?.[1];
    if (file !== 'expected-coherences' && !Object.hasOwn(points, file)) return m;
    let source = String(m.source).replaceAll('\r', '');
    if (file === 'expected-coherences') {
      const anchor = 'yield {\n        id: rule.id,';
      assert.equal(source.split(anchor).length, 2);
      source = source.replace(anchor, 'if(globalThis.asQuestionRS(rule.id))continue;' + anchor);
    } else {
      const meta = points[file];
      assert.equal(createHash('sha256').update(source).digest('hex'), meta.sha, file);
      for (const { p, offset, fn } of meta.items) {
        assert.equal(source[offset - 1], '{');
        const guard =
          p === 'P19'
            ? "if(t.phase==='transaction')"
            : p === 'P25'
              ? fn === 'askDelay'
                ? 'if(question)'
                : 'if(test)'
              : '';
        source =
          source.slice(0, offset) +
          guard +
          'globalThis.asPrincipleRS(' +
          JSON.stringify(p) +
          ');' +
          source.slice(offset);
      }
    }
    return { ...m, source };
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
const {NativeKnowledgeStore}=await import('../../../../src/logos-engine/v6-knowledge-store.ts');
async function selected(sample, rows, id) {
  const { observation, inputs, remaining, state, context } = structuredClone(sample);
  const engine = await createNativeV6Runtime(data, { recovery });
  const family = engine.families.find((f) => f.id === sample.family);
  if (!family) return { error: 'unavailable' };
  await family.attachPrograms?.(new NativeKnowledgeStore('rs10t',observation.observation_ref));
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
async function examine(sample, t, rows) {
  const a = cmds(sample.actions);
  assert.equal(t.ref, sample.at);
  assert.equal(t.index, 0);
  assert.equal(sample.at.split(':frame:').at(-1), await publicFrameHash(rows));
  assert.equal(t.family, sample.family);
  assert.equal(sample.observation.observation_ref, t.ref);
  assert.equal(a.length, t.length);
  assert.equal(a[0], cmds([{ action_ref: t.actionRef, data: t.data }])[0]);
  const log = {
    order: t.order,
    level: t.level,
    ref: t.ref,
    family: t.family,
    key: hash(sample),
    commands: a,
    criterion: sample.criterion,
    opened: sample.questions,
    used: sample.linked,
    counted: sample.principles,
    cut: [],
  };
  try {
    const r = await selected(sample, rows);
    if (r.error) return { ...log, status: r.error };
    if (!same(a, r.commands)) return { ...log, status: 'other_baseline', other: r.commands };
    if (log.criterion !== r.criterion) return { ...log, status: 'other_criterion', other: r.criterion };
    log.read = r.ids;
    log.calls = r.calls;
    for (const id of r.ids) {
      let x;
      try {
        x = await selected(sample, rows, id);
      } catch (e) {
        log.cut.push({ id, result: 'error', error: String(e.message).slice(0, 120) });
        continue;
      }
      const result = !x.ids?.includes(id)
        ? 'unattested'
        : !x.commands.length
          ? 'suspended'
          : a[0] !== x.commands[0]
            ? 'command'
            : !same(a, x.commands)
              ? 'suffix'
              : log.criterion !== x.criterion
                ? 'criterion'
                : 'same';
      log.cut.push({
        id,
        result,
        ...(['command', 'suffix'].includes(result) ? { alternative: x.commands } : {}),
        ...(x.criterion !== log.criterion ? { criterion: x.criterion } : {}),
        lost: r.calls.filter((k) => !x.calls.includes(k)),
      });
    }
    if (log.cut.some((c) => !['same', 'unattested'].includes(c.result))) {
      const repeat = await selected(sample, rows);
      if (!same(r, repeat)) return { ...log, status: 'unstable', cut: [] };
    }
    return { ...log, status: 'reproduced' };
  } catch (e) {
    return { ...log, status: 'error', error: String(e.message).slice(0, 120), cut: [] };
  }
}
const report = (xs, k) =>
  Object.fromEntries(Object.entries(Object.groupBy(xs, (t) => t[k])).map(([k, v]) => [k, v.length]));
const entries = [];
if (process.argv.includes('--local'))
  for (const label of options.extraFiles) {
    const f = join(base, label + '.jsonl');
    if (existsSync(f)) entries.push(f);
  }
else
  for (const directory of readdirSync(actual)
    .filter((d) => d.startsWith('rs05b-'))
    .sort()) {
    const f = join(actual, directory, 'strict.jsonl');
    if (!existsSync(f)) continue;
    assert.equal(read(join(actual, directory, 'source.sha')), options.target);
    entries.push(f);
  }
mkdirSync(dest, { recursive: true });
for (const file of entries)
  for (const { code } of read(file).split(/\r?\n/).map(JSON.parse)) {
    const name = file + '.' + code,
      output = join(dest, code + '.json');
    if (existsSync(output) && !process.argv.includes('--recheck')) continue;
    if (!existsSync(name + '.contexts.gz')) continue;
    const rows = gun(name + '.frames.gz'),
      cases = gun(name + '.contexts.gz'),
      packet = gun(name + '.rs.gz');
    const records = new Map(packet.records.map((t) => [t.ref, t]));
    const logs = [];
    for (const s of cases) {
      const t = records.get(s.at);
      logs.push(await examine(s, t, rows[t.order - 1]));
    }
    const save = { code, samples: hash(cases), logs };
    if (process.argv.includes('--recheck')) assert.deepEqual(save, json(output));
    else writeFileSync(output, JSON.stringify(save) + '\n', { flag: 'wx' });
    console.log(
      code,
      logs.length,
      report(logs, 'status'),
      report(
        logs.flatMap((l) => l.cut),
        'result',
      ),
    );
  }
