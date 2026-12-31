// Off-line correspondence only. No admission, engine, trace or source
// identity enters the model. Both published examiner tables stay here.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { compileAtlas } from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import { applyForm, normalize } from '../../../src/gsa/knowledge/atlas/contracts.mjs';
const digest = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const read = (p) => readFileSync(new URL('../../../' + p, import.meta.url));
const utf = (p) => read(p).toString('utf8').replaceAll('\r\n', '\n');
const evidence = (name) => JSON.parse(gunzipSync(read('docs/unified/evidence/' + name + '.json.gz')));
const names = { M: 'model', P: 'principle' };
export const states = Object.freeze({
  '~': 'projection limitée',
  '+': 'assemblage proposé',
  '!': 'opération manquante',
  '?': 'analyse ouverte'
});
const parts = ['001', '061', '121', '181'];
export const notes = () =>
  parts.flatMap((k) => JSON.parse(utf('tests/knowledge/atlas/inheritance-' + k + '.json')));
// U448e covers the complete test source. A later test double needed
// the actual dispatch prototype. Verify BOTH versions and the exact
// reversible edit; all of the named M and P tests remain byte-identical.
export function verifyTestSource(name,file,hash) {
  if (digest(file)===hash) return;
  const edit=JSON.parse(utf('docs/unified/evidence/C1b-test-adapter.json'));
  assert.equal(edit.name,name);
  assert.equal(edit.from,hash);
  assert.equal(digest(file),edit.to,name);
  assert.equal(file.split(edit.current).length,2);
  assert(!/\bW\d{3} [MP] ·/.test(edit.current+edit.prior));
  assert.equal(digest(file.replace(edit.current,()=>edit.prior)),hash,name);
}
export function lineage() {
  const a = evidence('U576a-lineage');
  const checks = JSON.parse(utf('docs/unified/evidence/U448e-expansion.json'));
  const text = JSON.parse(utf('docs/unified/distillation/widening.json'));
  assert.equal(a.rows.length, 226);
  assert.equal(checks.checked.length, 226);
  assert.equal(text.length, 207);
  const files = new Map();
  for (const [name, hash] of Object.entries(checks.suite)) {
    assert.match(name, /^expansion-[a-z-]+\.test\.mjs$/);
    const file = utf('tests/unified/' + name);
    verifyTestSource(name, file, hash);
    files.set(name, file);
  }
  const contracts = new Set();
  const index = a.rows.map((entry, i) => {
    const verified = checks.checked[i];
    const { id, initial, origin, contract } = entry;
    assert.equal(id, 'W' + String(i + 1).padStart(3, '0'));
    assert.equal(verified.id, id);
    assert.equal(verified.origin, origin);
    assert.equal(verified.contract, contract);
    assert.equal(verified.initial, initial);
    assert.equal(initial, i < text.length);
    assert(!contracts.has(contract));
    contracts.add(contract);
    if (initial) assert.equal(digest([origin, text[i].model, text[i].principle]), contract, id);
    const pair = { id, contract, initial };
    if (!initial) Object.assign(pair, { relation: entry.relation, limit: entry.limit });
    for (const [tag, key] of Object.entries(names)) {
      const { file, check } = verified[tag];
      assert(file && check && files.get(file)?.includes(id + ' ' + tag + ' · ' + check), id + ' ' + tag);
      const { entry: address, axes, called, sharedWith } = entry[tag];
      pair[key] = {
        address,
        axes,
        called,
        sharedWith,
        file,
        check,
        ...(initial && { statement: text[i][key] })
      };
    }
    return pair;
  });
  const addresses = new Map();
  for (const row of index)
    for (const [tag, key] of Object.entries(names)) {
      const address = row[key].address;
      if (!addresses.has(address)) addresses.set(address, []);
      addresses.get(address).push(row.id + tag);
    }
  for (const row of index)
    for (const [tag, key] of Object.entries(names)) {
      const { address, sharedWith } = row[key];
      assert.deepEqual(
        [...sharedWith].sort(),
        addresses
          .get(address)
          .filter((id) => id !== row.id + tag)
          .sort()
      );
    }
  return index;
}

function evaluate(book, row) {
  for (const key of Object.values(names)) {
    const { status, ids } = row[key];
    assert(Object.hasOwn(states, status));
    assert.equal(new Set(ids).size, ids.length);
    if (status === '~') assert.equal(ids.length, 1);
    if (status === '+') assert(ids.length > 1);
    for (const id of ids) assert.equal(book.find('id', id).length, 1, row.id + ' ' + id);
  }
  assert(row.distinction.trim().length >= 55);
  assert([...row.model.ids, ...row.principle.ids].includes(row.operator), row.id);
  const form = book.find('id', row.operator)[0];
  assert.equal(row.pair.length, 2);
  const seen = row.pair.map((probe) => {
    assert.equal(probe.length, form.roles.length + 1);
    const inputs = probe.slice(0, -1);
    const answer = applyForm(form, inputs);
    const target = probe.at(-1);
    assert.deepEqual(
      answer,
      target === null
        ? { status: 'inapplicable' }
        : { status: 'found', value: normalize(form.effect.type, target) },
      row.id
    );
    return { inputs: form.roles.map((r, i) => normalize(r.type, inputs[i])), answer };
  });
  assert.notDeepEqual(seen[0].inputs, seen[1].inputs);
  assert.notDeepEqual(seen[0].answer, seen[1].answer);
  return {
    id: form.id,
    inputs: form.inputs,
    effect: form.output,
    contrast: form.experiment.contrast,
    revision: form.revision,
    interpretations: seen,
    consumers: book.find('condition', form.output).map((f) => f.id)
  };
}

const uniq = (xs) => new Set(xs).size;
function stats(rows) {
  const top = {
    count: rows.length,
    programs: uniq(rows.flatMap((r) => [r.model.address, r.principle.address])),
    equalAddress: rows.filter((r) => r.model.address === r.principle.address).length
  };
  for (const key of Object.values(names)) {
    const sides = rows.map((r) => r[key]);
    top[key] = {
      programs: uniq(sides.map((x) => x.address)),
      entered: sides.filter((x) => x.called > 0).length,
      shared: sides.filter((x) => x.sharedWith.length).length,
      ...Object.fromEntries(Object.keys(states).map((k) => [k, sides.filter((x) => x.status === k).length]))
    };
  }
  const forms = rows.flatMap((r) => [...r.model.ids, ...r.principle.ids]);
  const pivots = rows.map((r) => r.pivot.id);
  top.references = uniq(forms);
  top.pivots = uniq(pivots);
  top.domains = Object.fromEntries(
    ['world', 'reasoning', 'mobilization'].map((k) => {
      const inFamily = (f) => f.startsWith(k + '.');
      return [k, [uniq(forms.filter(inFamily)), uniq(pivots.filter(inFamily))]];
    })
  );
  top.composable = rows.filter((r) => r.pivot.consumers.length).length;
  return top;
}
export function analyse(input = notes(), index = lineage(), book = compileAtlas()) {
  assert.equal(input.length, index.length);
  const pivots = new Set();
  const rows = input.map((item, i) => {
    const old = index[i];
    assert.equal(item.id, old.id);
    const pivot = evaluate(book, item);
    const key = digest([
      pivot.id,
      pivot.interpretations
        .map((x) => x.inputs)
        .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))
    ]);
    assert(!pivots.has(key), 'Repeated contrast ' + item.id);
    pivots.add(key);
    return {
      ...old,
      model: { ...old.model, ...item.model },
      principle: { ...old.principle, ...item.principle },
      distinction: item.distinction,
      pivot
    };
  });
  return { rows, summary: stats(rows), waves: parts.map((_, i) => stats(rows.slice(i * 60, i * 60 + 60))) };
}

export function inspect(data, query) {
  const matches = (r) =>
    [
      r.id,
      r.pivot.id,
      r.model.address,
      r.principle.address,
      ...r.model.ids,
      ...r.principle.ids,
      r.model.status,
      r.principle.status
    ].includes(query);
  const rows = data.rows.filter(matches);
  if (!rows.length) throw Error('Unknown form, contract or address');
  return rows;
}

function compact(t) {
  return (
    t.status + ' ' + t.ids.map((id) => id.slice(0, 1).toUpperCase() + id.slice(id.indexOf('.'))).join(' · ')
  );
}
export function table(data) {
  const lines = [
    '# Correspondances entre les 226 paires héritées et les formes de l’atlas',
    '',
    'Le [bilan de lecture](heritage.md) précise les statuts, les limites et la procédure. Chaque ligne examine séparément le modèle et son principe. Le lien sur le numéro mène aux deux essais du calcul retenu. Un test de ce calcul ne valide pas tout le rapprochement.',
    '',
    'Les préfixes W, R et M désignent respectivement le monde, le raisonnement et la mobilisation. Les statuts sont « ~ » pour une projection limitée, « + » pour un assemblage proposé, « ! » pour une opération encore manquante et « ? » pour une analyse ouverte.',
    ''
  ];
  for (const [i, row] of data.rows.entries()) {
    if (i % 60 === 0)
      lines.push(
        '## ' + row.id + ' à ' + data.rows[Math.min(i + 59, data.rows.length - 1)].id,
        '',
        '| Paire | Modèle | Principe | Calcul éprouvé | Ce qui change et ce qui reste à établir |',
        '|---|---|---|---|---|'
      );
    const part = parts[Math.floor(i / 60)];
    const link =
      '[' +
      row.id +
      '](../../../tests/knowledge/atlas/inheritance-' +
      part +
      '.json#L' +
      ((i % 60) + 2) +
      ')';
    lines.push(
      '| ' +
        [link, compact(row.model), compact(row.principle), row.pivot.id, row.distinction].join(' | ') +
        ' |'
    );
    if (i % 60 === 59) lines.push('');
  }
  return lines.join('\n') + '\n';
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const data = analyse();
  const arg = process.argv[2];
  if (arg === '--table') process.stdout.write(table(data));
  else if (arg === '--verify') {
    assert.equal(utf('docs/knowledge/atlas/correspondances.md').trim(), table(data).trim());
    console.log(JSON.stringify(data.summary));
  } else
    console.log(JSON.stringify(arg ? inspect(data, arg) : { ...data.summary, waves: data.waves }, null, 2));
}
