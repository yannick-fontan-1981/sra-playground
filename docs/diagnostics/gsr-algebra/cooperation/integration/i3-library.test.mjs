import { schemaSample } from './i3c-schemas.mjs';
import { task } from './i3c-tasks.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { build } from '../exhaustivite/base/suite/requetes.mjs';
import { model } from '../exhaustivite/base/noyau.mjs';
import { registry } from '../exhaustivite/base/suite/registre-commun.mjs';
import { library } from '../../../../../src/sic/gsa-library.ts';
const { gsa, routing, stage, requiredRelations, native, algebra } = await import(
  process.env.I3_BUNDLE ? pathToFileURL(process.env.I3_BUNDLE).href : '../../../../../src/sic/gsa-catalog.mjs'
);

test('Catalogue and executable bindings agree with B261 and SIC', () => {
  assert(registry.current);
  const index = readFileSync(new URL('../exhaustivite/base/suite/INDEX-B261.md', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((line) => /^\| \S+ · /.test(line));
  assert.equal(index.length, 443);
  assert.equal(gsa.catalog.length, 443);
  const modules = readdirSync('src/sic/algebra')
    .filter((f) => f.endsWith('.ts'))
    .map((f) => f.slice(0, -3))
    .sort();
  assert.equal(modules.length, 57);
  assert.deepEqual(Object.keys(algebra).sort(), modules);
  for (const [i, row] of index.entries()) {
    const [title, group] = row.slice(2).split(' | ');
    const id = title.split(' · ')[0],
      name = title.slice(id.length + 3);
    const r = gsa.describe(id);
    assert.equal(r, gsa.catalog[i]);
    assert.deepEqual([r.id, r.name, r.group], [id, name, group]);
    assert.deepEqual(
      [r.contract, r.proof, r.verdict],
      [...row.matchAll(/\((B\d+)\.md\)/g)].map((x) => x[1]),
    );
  }
  assert.throws(() => gsa.call('__proto__'));
  for (const id of [
    ...native.forecast.ids,
    ...native.feedback.ids,
    ...native.prove.ids,
    ...native.agreement.ids,
  ])
    gsa.describe(id);
});

function words(domain, n) {
  if (n === 0) return [[]];
  const tail = words(domain, n - 1);
  return domain.flatMap((x) => tail.map((xs) => [x, ...xs]));
}
test('47 finite formula families against the independent interpreter', () => {
  let cases = 0,
    answers = 0;
  for (const [id, formulas] of Object.entries(build(false))) {
    const signature = requiredRelations(id);
    for (const n of [1, 2, 3, 5, 7])
      for (let seed = 0; seed < 5; seed++) {
        const domain = Array.from({ length: n }, (_, i) => i);
        const tables = {},
          original = {};
        let h = 0;
        for (const [name, arity] of Object.entries(signature)) {
          const rows = words(domain, arity).filter(
            (_, i) => seed === 1 || (seed >= 2 && (i * 17 + h * 5 + seed * 3) % 11 < seed + 1),
          );
          tables[name] = rows;
          original[name] = { arity, rows };
          h++;
        }
        const check = model(domain, original);
        const spec = routing.queries.find((q) => q.id === id);
        const result =
          process.env.I3C && spec.intents.length
            ? task(routing, spec, [domain, tables], process.env.I3C, 'formula').outcome
            : process.env.I3B
              ? routing.solve(
                  { domain, ...tables },
                  routing.candidates({ domain, ...tables }).length === 1 ? undefined : gsa.describe(id).name,
                ).outcome
              : gsa.call(id, domain, tables);
        assert.equal(result.kind, 'answer', id);
        if (process.env.I3C) schemaSample(process.env.I3C, 'formula', spec.method, [domain, tables]);
        assert.equal(result.value.length, formulas.length);
        result.value.forEach(({ columns, rows }, i) => {
          const actual = new Set(rows.map(JSON.stringify));
          for (const tuple of words(domain, columns.length)) {
            const mapping = new Map(columns.map((x, j) => [x, tuple[j]]));
            assert.equal(actual.has(JSON.stringify(tuple)), check(formulas[i], mapping), id);
            answers++;
          }
        });
        cases++;
      }
  }
  assert.equal(cases, 47 * 25);
  console.log({ cases, answers });
});

test('Compose reachability, a universal query and local refutation, preserving lack of evidence', () => {
  const domain = ['a', 'b'];
  const path = gsa.adapt(
    'E03',
    ({ R, S }) => [domain, { R, S }],
    (results) => results[0].rows,
  );
  const all = gsa.adapt(
    'E04',
    (rows) => [domain, { Ouvre: rows }],
    (results) => results[1].rows.length > 0,
  );
  const effect = stage(
    'forecast',
    (covers) =>
      native.forecast
        .run([
          { source: 's', subject: 'coverage', input: 'act' },
          ['reached', 'missed'],
          (m) => (m === 'reached' ? 'yes' : 'no'),
        ])
        .predictions.find((p) => p.model === (covers ? 'reached' : 'missed')).values[0],
  );
  const proof = path.then(all).then(effect);
  assert.equal(
    proof.run({
      R: [['a', 'b']],
      S: [
        ['b', 'a'],
        ['b', 'b'],
      ],
    }),
    'yes',
  );
  assert.equal(proof.run({ R: [['a', 'b']], S: [['b', 'a']] }), 'no');
  assert.throws(() => gsa.call('E03', domain, { R: [] }));
  assert.throws(() => gsa.call('E03', domain, { R: [['a', 'outside']], S: [] }));
  assert.throws(() => gsa.call('E03', [], { R: [], S: [] }));
});
test('An interrupted search cannot silently feed another operation', () => {
  const m = library([[{ id: 'x' }, () => ({ status: 'interrupted' })]]);
  const guard = stage('forbidden', () => assert.fail('unavailable answer consumed'));
  assert.equal(
    m
      .adapt(
        'x',
        () => [],
        (x) => x,
      )
      .then(guard)
      .run(1),
    undefined,
  );
  assert.equal(m.call('x').kind, 'abstain');
  assert.equal(native.agreement.run([]), undefined);
  assert.equal(native.agreement.run(['change', 'still']), 'refuted');
  assert.equal(native.agreement.run(['change', 'change']), 'supported');
});

test('Archive, conditional perspective and role projection use genuine evidence', () => {
  const spec = {
    ticks: [0, 1],
    asOf: 1,
    versions: [{ id: 'a', parents: [] }],
    head: 'a',
    scopes: ['test'],
    events: [
      {
        id: 'i',
        version: 'a',
        scope: 'test',
        source: 'camera',
        revision: 1,
        artifact: { game: 'g', family: 'f', raw: true, uses: [], claims: ['present'] },
      },
    ],
  };
  const view = gsa.call('D01', spec).value;
  const lineage = gsa.call('AA01', view, {}).value;
  assert.deepEqual(lineage('Trace'), [['i', 'i', 'a', 'test', 'camera', 1]]);
  assert.throws(() => gsa.call('D01', { ...spec, events: [...spec.events, ...spec.events] }));
  const rows = [
    ['0', '0'],
    ['0', '1'],
    ['1', '0'],
    ['1', '1'],
  ].map((x) => [x, '1', x[0] === x[1]]);
  const result = gsa.call('E24-02', { rows, query: ['0', '0'] }).value;
  assert.deepEqual(result.before.proof('Independent'), [[]]);
  assert.deepEqual(result.after.proof('Dependent'), [[]]);
  const graph = {
    size: 2,
    actions: ['go'],
    responses: [
      [0, 'go', [1]],
      [1, 'go', [0]],
    ],
    initial: [0],
    signals: ['s', 't'],
    first: 's',
  };
  const p = gsa.call('Y03', graph, 128);
  assert.equal(p.value.status, 'complete');
  assert.equal(gsa.call('Y03', { ...graph, responses: [] }, 128).kind, 'abstain');
  assert.equal(gsa.call('Y03', graph, 1).kind, 'abstain');
  const skill = {
    roles: ['x', 'y'],
    kind: 'make',
    input: 'x',
    output: 'y',
    links: [['near', 'x', 'y']],
    add: [['on', 'x', 'y']],
  };
  const trial = (holds) =>
    gsa.call(
      'AA07',
      [{ id: 'm', skill }],
      { objects: ['left', 'right'], links: [['near', 'left', 'right']], holds },
      p.value.p,
      128,
    );
  if (process.env.I3B) {
    const facts = {
      perspective: graph,
      budget: 128,
      records: [{ id: 'm', skill }],
      situation: {
        objects: ['left', 'right'],
        links: [['near', 'left', 'right']],
        holds: [[1, 'on', 'left', 'right']],
      },
    };
    assert.equal(routing.solve(facts).status, 'ambiguous');
    const shared = routing.dispatch(facts);
    assert.equal(shared.method, 'motifs-gi06.align');
    assert.equal(shared.choices.length, 2);
    if (process.env.I3C)
      for (const spec of routing.queries.filter((q) => q.method === shared.method)) {
        const result = task(
          routing,
          spec,
          [facts.records, facts.situation, p.value.p, facts.budget],
          process.env.I3C,
          'direct',
        );
        assert.deepEqual(result.value('Local'), shared.value('Local'));
      }
    assert.deepEqual(
      shared.value('Local').map(([m, , u, a]) => [m, u, a]),
      [['m', 0, 'go']],
    );
    assert.equal(routing.solve({ perspective: graph, budget: 128 }).status, 'answer');
    const answer = routing.solve(facts, 'Projection sélective et adaptation');
    assert.deepEqual(
      routing.solve(facts, 'Rappel d’un rôle fonctionnel').value('Local'),
      answer.value('Local'),
    );
    assert.deepEqual(answer.steps, ['Y03', 'project/perspectiveGraph', 'AA07']);
    assert.deepEqual(
      answer.value('Local').map(([m, , u, a]) => [m, u, a]),
      [['m', 0, 'go']],
    );
    assert.equal(
      routing.solve({ ...facts, budget: 1 }, 'Projection sélective et adaptation').status,
      'abstain',
    );
  }
  const projection = trial([[1, 'on', 'left', 'right']]);
  assert.equal(projection.kind, 'answer');
  assert.deepEqual(
    projection.value('Local').map(([m, , u, a]) => [m, u, a]),
    [['m', 0, 'go']],
  );
  assert.deepEqual(trial([]).value('Local'), []);
  const noBudget = gsa.call(
    'AA07',
    [{ id: 'm', skill }],
    { objects: ['left', 'right'], links: [], holds: [] },
    p.value.p,
    1,
  );
  assert.equal(noBudget.kind, 'abstain');
});

test('D01 → B02 → B01 → E04: all candidate partitions must agree, only on the visible revision', () => {
  const history = gsa.adapt(
    'D01',
    (x) => [x],
    (x) => x,
  );
  const image = gsa.adapt(
    'B02',
    (x) => [x, 'e', { background: 0 }],
    (x) => x,
  );
  const partitions = gsa.adapt(
    'B01',
    (x) => [x, {}, 256],
    (x) => x.proof,
  );
  const decide = stage('E04', (proof) => {
    const candidates = proof('Segmentation');
    if (!candidates.length) return;
    const votes = candidates.map(([h]) =>
      proof('Together').some(([j, x, y]) => j === h && x === '[0,0]' && y === '[1,0]')
        ? 'supported'
        : 'refuted',
    );
    return [algebra.inference.quantify(votes, 'any'), algebra.inference.quantify(votes, 'all')];
  });
  const chain = history.then(image).then(partitions).then(decide);
  const input = (image, asOf = 1) => ({
    ticks: [0, 1],
    asOf,
    versions: [{ id: 'v', parents: [] }],
    head: 'v',
    scopes: ['board'],
    events: [{ id: 'e', scope: 'board', source: 'sensor', version: 'v', revision: 1, image }],
  });
  assert.deepEqual(chain.run(input([[4, 4]])), ['supported', 'refuted']);
  assert.deepEqual(chain.run(input([[4, 0, 4]])), ['refuted', 'refuted']);
  assert.equal(chain.run(input([[4, 4]], 0)), undefined);
});
