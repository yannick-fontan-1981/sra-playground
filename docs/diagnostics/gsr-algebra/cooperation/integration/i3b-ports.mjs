// Rebuild the argument protocol from source, including defaults inside nested expressions.
import ts from 'typescript';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import bindings from './i3-bindings.json' with { type: 'json' };
const cache = new Map(),
  signatures = {};
const names = {
  'memoire-gi03.view': ['archive'],
  'vision-ga05.scene': ['visibleEvents', 'id', 'palette'],
  'vision-ga05.segment': ['segmentationFrame', 'partition', 'budget'],
  'perspective-gi06.perspective': ['perspective', 'budget'],
  'motifs-gi06.align': ['records', 'situation', 'perspectiveGraph', 'budget'],
};
for (const [, , group, , , , mod, method] of bindings) {
  const key = mod + '.' + method;
  if (group === 'GT01' || signatures[key]) continue;
  if (!cache.has(mod)) {
    const f = new URL('../exhaustivite/base/suite/' + mod + '.mjs', import.meta.url);
    cache.set(
      mod,
      ts.createSourceFile(
        f.pathname,
        readFileSync(f, 'utf8'),
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.JS,
      ),
    );
  }
  const source = cache.get(mod);
  const nodes = source.statements.flatMap((s) =>
    ts.isVariableStatement(s) ? [...s.declarationList.declarations] : [s],
  );
  const found = nodes.find((s) => s.name?.getText() === method);
  const fn = found?.initializer ?? found;
  assert(fn?.parameters, key);
  signatures[key] = fn.parameters.map((p, i) => {
    const n = p.name;
    assert(ts.isIdentifier(n) || ts.isObjectBindingPattern(n), key);
    const fields = n.elements
      ?.filter((e) => !e.dotDotDotToken)
      .map((e) => (e.propertyName ?? e.name).getText());
    const role = names[key]?.[i] ?? (fields ? key + '.record' + (i + 1) : n.text);
    const defaults = n.elements
      ?.filter((e) => !!e.initializer)
      .map((e) => (e.propertyName ?? e.name).getText());
    // GA01 forwards an omitted search limit to the underlying bounded solver.
    // B237 can synthesize the invariant if no proposed claim is supplied.
    const inherited =
      (role === 'budget' && mod.endsWith('-ga01')) || (key === 'reseaux-ga03.invariant' && role === 'claim');
    return {
      role,
      ...(fields && !n.elements.some((e) => e.dotDotDotToken)
        ? { fields, ...(defaults?.length ? { defaults } : {}) }
        : {}),
      ...(inherited || p.initializer || p.dotDotDotToken ? { optional: true } : {}),
      ...(p.dotDotDotToken ? { many: true } : {}),
    };
  });
}
assert.equal(Object.keys(signatures).length, 293);
const file = new URL('i3b-ports.json', import.meta.url);
const text =
  '{\n' +
  Object.entries(signatures)
    .map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v))
    .join(',\n') +
  '\n}\n';
if (process.argv.includes('--write')) writeFileSync(file, text);
else assert.equal(readFileSync(file, 'utf8'), text);
console.log(Object.keys(signatures).length, 'signatures');
