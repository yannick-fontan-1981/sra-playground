import { score } from './i3c-schemas.mjs';
// Node 24 at the repository root. Outputs the portable library, matrix and receipts to a NEW directory.
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const out = resolve(process.argv[2]),
  lab = import.meta.dirname;
mkdirSync(out);
const path = (f) => join(lab, f);
const dest = (f) => join(out, f);
const bundle = dest('library.mjs');
if (process.env.I3C) process.env.I3C = out;
function run(args, env = {}) {
  return execFileSync(process.execPath, args, {
    maxBuffer: 8 * 1024 * 1024,
    windowsHide: true,
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
}
function tests(args, env = {}) {
  const raw = run(['--test', '--test-concurrency=3', '--test-reporter=tap', ...args], env);
  const count = Number(raw.match(/^# pass (\d+)$/m)?.[1]);
  assert(count > 0 && !/^# (?:fail|skipped|cancelled) [1-9]/m.test(raw));
  return count;
}
console.log(run([path('i3-build.mjs'), bundle]).trim());
const { gsa, algebra, routing } = await import(pathToFileURL(bundle));
const lib = tests([path('i3-library.test.mjs'), ...(process.env.I3B ? [path('i3b-routing.test.mjs')] : [])], {
  I3_BUNDLE: bundle,
});
const loop = tests([path('i1-review.test.mjs'), path('i2-loop.test.mjs')]);
const units = tests(
  [
    path('i3-probes.test.mjs'),
    'tests/gsr-algebra*.test.ts',
    ...['regression', 'method-memory', 'motion-beliefs', 'relational-concept'].map(
      (k) => 'tests/sic-' + k + '.test.ts',
    ),
  ],
  { NODE_V8_COVERAGE: dest('coverage') },
);
const invoked = new Map();
for (const file of readdirSync(dest('coverage')).filter((f) => f.endsWith('.json'))) {
  for (const src of JSON.parse(readFileSync(dest('coverage/' + file))).result) {
    const m = src.url.match(/\/sic\/algebra\/([\w-]+)\.ts$/)?.[1];
    if (!m) continue;
    for (const fn of src.functions)
      if (fn.functionName && fn.ranges[0].count > 0) {
        if (!invoked.has(m)) invoked.set(m, new Set());
        invoked.get(m).add(fn.functionName);
      }
  }
}
assert.deepEqual([...invoked.keys()].sort(), Object.keys(algebra).sort());
console.log({ lib, loop, units, modules: invoked.size });
console.log(run([path('i3-samples.mjs'), out]).trim());
const files = readdirSync(out),
  judges = files
    .filter((f) => f.endsWith('.pass'))
    .map((f) => f.slice(0, -5))
    .sort();
assert.equal(judges.length, 122);
const hits = {};
for (const f of files.filter((f) => f.endsWith('.hit')).sort()) {
  const [judge, m, k] = f.split('.');
  assert(judges.includes(judge));
  (hits[m + '.' + k] ??= []).push(judge);
}
// These methods are exercised directly by the standalone archive / perspective / roles test.
const extra = ['perspective-gi06.perspective', 'motifs-gi06.align'];
const method = (c) => c.module + '.' + c.method;
const entries = gsa.catalog.map((c) => ({
  ...c,
  shared: gsa.catalog.filter((other) => method(other) === method(c)).length,
  exercise:
    c.group === 'GT01' ? 'formula' : hits[method(c)] ? 'judge' : extra.includes(method(c)) ? 'direct' : null,
}));
assert.equal(entries.length, 443);
assert(entries.every((c) => c.exercise));
if (process.env.I3B) {
  const receipts = new Map();
  function collect() {
    for (const f of readdirSync(out).filter((f) => f.endsWith('.routed'))) {
      const [judge, id] = f.split('.');
      assert(judges.includes(judge));
      if (readFileSync(dest(f), 'utf8') === 'answer') receipts.set(id, judge);
    }
  }
  collect();
  let retries = 0;
  for (const c of entries) {
    if (c.exercise !== 'judge' || receipts.has(c.id)) continue;
    for (const judge of hits[method(c)]) {
      // Fresh judge process for a shared binding with fewer calls than labels.
      run([path('i3-samples.mjs'), out, judge], { I3B_FOCUS: c.id });
      retries++;
      collect();
      if (receipts.has(c.id)) break;
    }
  }
  const sharedMethods = new Set(
    readdirSync(out)
      .filter((f) => f.endsWith('.shared'))
      .map((f) => f.slice(f.indexOf('.') + 1, -7)),
  );
  if (process.env.I3C) {
    score(out, routing.queries);
    const cues = new Map();
    for (const file of readdirSync(out)
      .filter((f) => f.endsWith('.cue'))
      .sort()) {
      const r = JSON.parse(readFileSync(dest(file)));
      if ((cues.get(r.id)?.wants?.length ?? 100) > (r.wants?.length ?? 99)) cues.set(r.id, r);
    }
    const covered = routing.queries.filter((q) => q.intents.length);
    assert.equal(covered.length, 222);
    const cases = covered.map((q) => {
      const r = cues.get(q.id);
      assert(r, 'No real task ' + q.id);
      return { ...r, goal: q.goal, method: q.method };
    });
    writeFileSync(dest('I3C-tasks.json'), JSON.stringify(cases, null, 2) + '\n');
    console.log(
      'real tasks',
      cases.length,
      'unassisted',
      cases.filter((x) => !x.wants?.length && x.wants).length,
      'unresolved',
      cases.filter((x) => !x.wants).length,
    );
  }
  const auto = new Set(
    readdirSync(out)
      .filter((f) => f.endsWith('.free'))
      .map((f) => f.split('.')[1]),
  );
  const matrix = routing.queries.map((q) => {
    const c = entries.find((e) => e.id === q.id);
    const tested = c.exercise !== 'judge' ? c.exercise : receipts.get(q.id);
    assert(tested, 'No successful route ' + q.id);
    const roles = q.required;
    const peers = routing.candidates(Object.fromEntries(roles.map((k) => [k, true]))).map((q) => q.id);
    const automatic =
      c.exercise === 'formula'
        ? peers.length === 1
        : c.exercise === 'direct'
          ? c.id === 'Y03'
          : auto.has(c.id);
    const byMethod = automatic || sharedMethods.has(q.method) || q.method === 'motifs-gi06.align';
    return {
      id: c.id,
      goal: q.goal,
      method: q.method,
      shared: c.shared,
      roles,
      peers,
      tested,
      automatic,
      byMethod,
    };
  });
  const single = matrix.filter((row) => row.peers.length === 1 && row.peers[0] === row.id).length;
  console.log({
    routed: matrix.length,
    single,
    retries,
    methodsWithoutGoal: new Set(matrix.filter((x) => x.byMethod).map((x) => x.method)).size,
    automatic: matrix.filter((x) => x.automatic).length,
  });
  const fields = Object.keys(matrix[0]);
  writeFileSync(
    dest('I3B-routes.csv'),
    [fields, ...matrix.map((row) => fields.map((k) => row[k]))]
      .map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(','))
      .join('\n') + '\n',
  );
}
const methods = new Set(entries.filter((c) => c.group !== 'GT01').map(method));
const modules = Object.fromEntries([...invoked.keys()].sort().map((k) => [k, [...invoked.get(k)].sort()]));
const summary = {
  capabilities: entries.length,
  shared: entries.filter((c) => c.shared > 1).length,
  methods: methods.size,
  formulas: entries.filter((c) => c.group === 'GT01').length,
  modules: invoked.size,
  judges: judges.length,
  unitTests: units,
  libraryTests: lib,
  ledgerTests: loop,
};
console.log(summary);
const sha256 = createHash('sha256').update(readFileSync(bundle)).digest('hex');
writeFileSync(
  dest('I3-library.json'),
  JSON.stringify({ summary, sha256, modules, judges, hits, entries }, null, 2) + '\n',
);
const csv = [
  [
    'id',
    'name',
    'group',
    'contract',
    'proof',
    'verdict',
    'module',
    'method',
    'signature',
    'shared',
    'exercise',
  ],
  ...entries.map((c) => Object.values(c)),
];
writeFileSync(
  dest('I3-library.csv'),
  csv.map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(',')).join('\n') + '\n',
);
