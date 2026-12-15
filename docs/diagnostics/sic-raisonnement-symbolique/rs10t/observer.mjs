import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
process.env.RS_POINTS = fileURLToPath(new URL('points.json', import.meta.url));
const points = JSON.parse(readFileSync(process.env.RS_POINTS));
const methods = new Map(Object.values(points).flatMap((o) => o.items.map((i) => [i.label, i.p])));
await import('../rs10g/observer.mjs');
const begin = globalThis.beginRS,
  open = globalThis.openRS,
  count = globalThis.countRS,
  save = globalThis.resultRS,
  issued = globalThis.issuedRS;
const prior = new Set(),
  samples = [],
  calls = new Set(),
  openings = new Map();
let pending, execution;
globalThis.beginRS = (op) => {
  calls.clear();
  openings.clear();
  execution = undefined;
  pending = undefined;
  begin(op);
};
globalThis.countRS = (label) => {
  count(label);
  if (methods.has(label)) calls.add(methods.get(label));
};
globalThis.openRS = (source, id, terms, targeted) => {
  open(source, id, terms, targeted);
  if (!openings.has(source)) openings.set(source, new Set());
  openings.get(source).add(id);
};
globalThis.noteExecution = (ctx) => {
  execution = ctx;
};
globalThis.noteCandidate = (o, family, p, inputs, remaining, memory) => {
  const at = o.observation_ref;
  const questions = [...(openings.get(at) ?? [])],
    principles = [...calls];
  const linked = [...new Set((p.phasePlan?.steps ?? []).flatMap((s) => s?.rules ?? []))];
  const keys = [...questions.map((c) => 'open/' + c), ...linked.map((c) => 'linked/' + c), ...principles];
  const prefix = o.level_epoch + '/' + family.id + '/';
  const fresh = keys.filter((k) => !prior.has(prefix + k));
  if (!fresh.length) return;
  const context = {};
  for (const k of [
    'reasoningMode',
    'relations',
    'remainingLevelActions',
    'observedControlledMotion',
    'retainedCursorRoles',
    'panelFrontier',
    'regulatedTrialRef',
    'observedQueue',
  ]) {
    if (execution?.[k] !== undefined) context[k] = execution[k];
  }
  // The persisted family state is the immutable input of restoreFamilies().
  // Capture no callable, no dispatch capability and no later image.
  pending = {
    keys: fresh.map((k) => prefix + k),
    data: {
      at,
      family: family.id,
      questions,
      principles,
      linked,
      fresh,
      observation: o,
      inputs,
      remaining,
      context,
      state: memory.value('family_state:' + family.id),
    },
  };
};
globalThis.issuedRS = (command, board, p, plan) => {
  issued(command, board, p, plan);
  const selected = pending;
  pending = undefined;
  if (!selected || selected.data.family !== plan?.family) return;
  if (p.binding?.observation_ref && p.binding.observation_ref !== selected.data.at) return;
  for (const k of selected.keys) prior.add(k);
  samples.push({
    ...selected.data,
    actions: p.actions,
    criterion: p.steps[0]?.resolutionExplanation?.choice?.criterion ?? null,
  });
};
globalThis.resultRS = (code) => {
  save(code);
  writeFileSync(
    process.argv[4] + '.' + code + '.contexts.gz',
    gzipSync(JSON.stringify(samples), { level: 3 }),
  );
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/logos-engine/v6-native-runtime.ts')) return m;
    let s = String(m.source);
    const add = (key, ins) => {
      assert.equal(s.split(key).length, 2, key);
      s = s.replace(key, ins + '\n' + key);
    };
    add('this.planning = null;', 'globalThis.noteExecution(this.planning?.execution);');
    add(
      'await family.bind?.(proposal, this.domain);',
      'globalThis.noteCandidate(observation,family,proposal,inputs,this.remaining(),this.knowledge);',
    );
    return { ...m, source: s };
  },
});
