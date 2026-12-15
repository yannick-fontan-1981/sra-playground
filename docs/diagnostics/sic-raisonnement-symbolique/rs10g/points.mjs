import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import ts from 'typescript';
const schema = JSON.parse(readFileSync(new URL('calculs.json', import.meta.url)));
assert.deepEqual(
  [...new Set(schema.map(([p]) => p))],
  Array.from({ length: 32 }, (_, i) => 'P' + String(i + 1).padStart(2, '0')),
);
const targets = {},
  identities = new Set();
for (const [p, name, list] of schema) {
  const path = 'src/sic/' + name + '.ts';
  const source = readFileSync(path, 'utf8').replaceAll('\r', '');
  const file = ts.createSourceFile(name + '.ts', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const calls = (targets[name] ??= { sha: createHash('sha256').update(source).digest('hex'), items: [] })
    .items;
  for (const fn of list.split(' ')) {
    const label = name + '.' + fn;
    assert.ok(!identities.has(label));
    identities.add(label);
    const candidates = file.statements.filter(
      (t) => ts.isFunctionDeclaration(t) && t.name?.text === fn && t.body,
    );
    assert.equal(candidates.length, 1, label);
    const offset = candidates[0].body.getStart(file) + 1;
    assert.equal(source[offset - 1], '{');
    const line = file.getLineAndCharacterOfPosition(offset).line + 1;
    calls.push({ p, fn, label, offset, line });
  }
}
for (const { items } of Object.values(targets)) items.sort((a, b) => b.offset - a.offset);
writeFileSync(process.argv[2], JSON.stringify(targets, null, 2) + '\n');
console.log({ principles: 32, files: Object.keys(targets).length, functions: identities.size });
