import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const [mode, out] = process.argv.slice(2);
assert.ok(
  ['trace', 'active', 'holdout', 'holdout-legacy', 'holdout-withdrawn', 'contradiction'].includes(mode),
);
const newLayout = mode.startsWith('holdout');
const legacy = mode === 'trace' || mode === 'holdout-legacy';
let direct = [];
globalThis.directP = (values, boxes) => {
  const rare = values.flatMap((v, i) => (values.filter((w) => w === v).length === 1 ? [i] : []));
  if (rare.length === 1 && new Set(values).size === 2) {
    const [x, y, w, h] = boxes[rare[0]];
    direct.push({
      values: values.slice(),
      command: 'ACTION6:' + Math.floor(x + (w - 1) / 2) + ',' + Math.floor(y + (h - 1) / 2),
    });
  }
};
const history = JSON.parse(readFileSync(new URL('../rs06o/transfer.json', import.meta.url)));
let inspect, rows, feedback;
globalThis.captureP = (fn) => {
  inspect = fn;
};
globalThis.auditOrder = (current, graph, available, best, relation, attempts, defer, discriminator) => {
  if (!relation) return;
  rows.push({
    current,
    available: [...available].map((command) => ({
      command,
      tried: attempts.get(command),
      deferred: defer === command,
    })),
    first: best.probe,
    depth: best.depth,
    relation,
    discriminator,
    prior: Object.entries(graph).flatMap(([state, edges]) =>
      edges.filter((e) => e.action === relation).map((e) => ({ state, after: e.destination })),
    ),
  });
};
globalThis.feedbackP = (...args) => feedback(...args);
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    const replace = (key, value) => {
      const s = String(mod.source);
      assert.equal(s.split(key).length, 2, key);
      mod.source = s.replace(key, value);
    };
    if (url.endsWith('/rs05k/peers.mjs')) {
      replace(
        '[unlit, lit, lit, unlit]',
        newLayout ? '[lit, unlit, lit, lit, unlit]' : '[lit, unlit, lit, unlit]',
      );
      if (newLayout) {
        replace('[13, 11] : [2, 4]', '[6, 9] : [12, 1]');
        replace(
          '[27, 5 + 14 * i, 7, 9] : [6 + 14 * i, 16, 9, 7]',
          '[14, 4 + 11 * i, 9, 5] : [7 + 11 * i, 37, 5, 9]',
        );
      }
      replace('const done =', 'globalThis.directP(values,boxes); const done =');
      replace(
        'if (i >= 0) values[i] = lit;',
        'if (i >= 0) values[i] = lit; globalThis.feedbackP(values,lit,unlit);',
      );
    }
    if (url.endsWith('/rs05f/native.mjs')) {
      replace('room(code, ...config)', 'globalThis.scene(code,...config)');
      replace("solver: 'sic'", "solver:'sic',relationMode:'active'");
      replace(
        "assert.equal(actual.family, 'sic_compare_conditional_effects');",
        'assert.equal(actual.index,step.index);continue;',
      );
    }
    if (url.endsWith('/logos-engine/v6-native-runtime.ts')) {
      const p = 'this.relations?.release(this.observation,proposal,family.id,index,this.actions+1);';
      replace(p, 'globalThis.captureP(()=>this.inspectRelations());' + p);
    }
    if (url.endsWith('/sic/visible-peer-change.ts') && mode === 'holdout-withdrawn')
      replace(
        'values, source, event, correspondence:',
        "values, source, event, withdrawn:['C24'], correspondence:",
      );
    if (url.endsWith('/sic/observed-command-frontier.ts')) {
      if (legacy)
        mod.source = execFileSync(
          'git',
          ['show', '072318143abfdbb81300dba36ef36c3f6efa6a35:src/sic/observed-command-frontier.ts'],
          { encoding: 'utf8' },
        );
      const p = 'const original = best.probe;';
      replace(
        p,
        p +
          'globalThis.auditOrder(current,graph,considered,best,relationAction,attempts,deferProbe,!!discriminate);',
      );
    }
    return mod;
  },
});
globalThis.scene = (await import('../rs05k/peers.mjs')).peers;
const { run } = await import('../rs05f/native.mjs');
hook.deregister();
const trials = [];
for (const vertical of mode === 'trace' ? [false] : [false, true]) {
  inspect = undefined;
  rows = [];
  direct = [];
  feedback = (values, lit, unlit) => {
    if (mode === 'contradiction') {
      if (values.every((v) => v === lit)) values[1] = unlit;
    } else if (values[1] === lit && values.at(-1) === unlit) values[newLayout ? 3 : 2] = unlit;
  };
  const r = await run('TEST', [vertical], { control: false, cap: 6 });
  const path = r.steps.map((t) => t.xy);
  const original = history.find((t) => t.vertical === vertical && t.mode === 'ambiguous');
  const report = inspect();
  console.log(JSON.stringify([vertical, path, r.credits, rows.map((r) => r.relation), direct.at(-1)]));
  if (mode === 'trace') assert.deepEqual(path, original.path);
  trials.push({
    vertical,
    credits: r.credits,
    path,
    rows,
    direct,
    receipts: report.receipts,
    proofs: report.proofs,
  });
}
writeFileSync(out, JSON.stringify(trials, null, 2) + '\n', { flag: 'wx' });
