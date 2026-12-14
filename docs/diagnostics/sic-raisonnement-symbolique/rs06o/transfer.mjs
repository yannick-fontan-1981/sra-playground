import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const [out] = process.argv.slice(2);
let mode, inspect;
globalThis.captureO = (fn) => {
  inspect = fn;
};
globalThis.testPremise = (event) => {
  if (mode === 'missing') return undefined;
  if (mode === 'foreign' && event) return { ...event, command: 'another-command' };
  return event;
};
globalThis.vetoO = () => (mode.startsWith('without-') ? [mode.slice(8)] : []);
globalThis.feedbackO = (values, lit, unlit) => {
  if (mode === 'contradiction' && values.every((v) => v === lit)) values[1] = unlit;
  if (mode === 'ambiguous' && values[1] === lit && values[3] === unlit) values[2] = unlit;
};
// Same native tickets and public frontier as in K.3. Only the observation fixture,
// optional reader withdrawals and the read-only capture are supplied here.
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    const replace = (key, value) => {
      const s = String(mod.source);
      assert.equal(s.split(key).length, 2, key);
      mod.source = s.replace(key, value);
    };
    if (url.endsWith('/rs05k/peers.mjs')) {
      replace('[unlit, lit, lit, unlit]', '[lit, unlit, lit, unlit]');
      replace(
        'if (i >= 0) values[i] = lit;',
        'if (i >= 0) values[i] = lit; globalThis.feedbackO(values,lit,unlit);',
      );
    }
    if (url.endsWith('/rs05f/native.mjs')) {
      replace('room(code, ...config)', 'globalThis.scene(code,...config)');
      replace("solver: 'sic'", "solver:'sic',relationMode:'active'");
      replace(
        "assert.equal(actual.family, 'sic_compare_conditional_effects');",
        'assert.equal(actual.index, step.index);continue;',
      );
    }
    if (url.endsWith('/logos-engine/v6-native-runtime.ts')) {
      const p = 'this.relations?.release(this.observation,proposal,family.id,index,this.actions+1);';
      replace(p, 'globalThis.captureO(()=>this.inspectRelations());' + p);
    }
    if (url.endsWith('/sic/visible-peer-change.ts')) {
      replace(
        'values, source, event, correspondence:',
        'values, source, event:globalThis.testPremise(event),withdrawn:globalThis.vetoO(),correspondence:',
      );
    }
    return mod;
  },
});
globalThis.scene = (await import('../rs05k/peers.mjs')).peers;
const { run } = await import('../rs05f/native.mjs');
hook.deregister();
const history = JSON.parse(readFileSync(new URL('../rs05k3/withdrawal.json', import.meta.url)));
const results = [];
for (const vertical of [false, true]) {
  const trials = [];
  for (mode of [
    'full',
    'missing',
    'foreign',
    'without-C01',
    'without-C08',
    'without-C24',
    'ambiguous',
    'contradiction',
  ]) {
    inspect = undefined;
    const r = await run('TEST', [vertical], { control: false, cap: 6 });
    const path = r.steps.map((t) => t.xy);
    const data = inspect();
    const evidence = data.proofs.flatMap((p) =>
      p.dependencies
        .filter((d) => d.reader === 'peers')
        .map((d) => ({
          source: d.from,
          order: p.order,
          command: p.command,
          forecast: d.predicts,
          basis: d.premises.basis.map((c) => c.id),
          derived: d.premises.derived,
          result: p.effects.find((e) => e.domain === 'peers')?.verdict,
        })),
    );
    for (const e of evidence) {
      assert.equal(e.command, 'ACTION6:' + path[e.order - 1].join(','));
      assert.ok(e.source < e.order);
      assert.deepEqual(e.basis, ['C02', 'C11', 'C13', 'C25']);
    }
    trials.push({ vertical, mode, credits: r.credits, path, evidence });
  }
  console.log(
    trials.map((t) => [
      t.mode,
      t.credits,
      t.path.length,
      t.evidence.map((e) => [e.source, e.order, e.result].join('/')).join(','),
    ]),
  );
  const [base, ...other] = trials;
  assert.equal(base.credits, 1);
  assert.equal(base.evidence.length, 1);
  const first = base.evidence[0];
  assert.equal(first.source, 2);
  assert.equal(first.order, 3);
  if (!vertical) assert.deepEqual(base.path, history.find((t) => t.mode === 'full').path);
  for (const t of other) {
    assert.deepEqual(t.path.slice(0, 2), base.path.slice(0, 2));
    if (t.mode === 'contradiction') {
      assert.deepEqual(t.path.slice(0, 3), base.path);
      assert.equal(t.evidence[0].result, 'contradicted');
    } else if (t.mode === 'ambiguous') {
      // The second gesture has two effects. A later single edit can supply fresh evidence.
      assert.ok(
        t.evidence.every((e) => e.source > 2 && e.order > 3),
        JSON.stringify(t),
      );
    } else {
      assert.equal(t.evidence.length, 0, JSON.stringify(t));
      assert.equal(t.credits, 1);
      assert.notDeepEqual(t.path[2], base.path[2]);
      if (!vertical) assert.deepEqual(t.path, history.find((t) => t.mode === 'source').path);
    }
  }
  results.push(...trials);
}
console.table(
  results.map((t) => ({
    vertical: t.vertical,
    mode: t.mode,
    credits: t.credits,
    steps: t.path.length,
    third: t.path[2].join(','),
    effect: t.evidence[0]?.result,
  })),
);
if (out) {
  const data = JSON.stringify(results, null, 2) + '\n';
  if (existsSync(out)) assert.equal(readFileSync(out, 'utf8').replaceAll('\r', ''), data);
  else writeFileSync(out, data, { flag: 'wx' });
}
