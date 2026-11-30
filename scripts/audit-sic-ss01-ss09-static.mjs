import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import ts from 'typescript';

const [output] = process.argv.slice(2);
assert.ok(output);
const roots = [
  ['SS01', 'src/games/sinking-star', { M: 'merchant', '@': 'merchant' }],
  ['SS02', 'experiments/sinking-star-ss02/src', { W: 'warrior', '@': 'warrior' }],
  ['SS03', 'experiments/sinking-star-ss03/src', { T: 'thief', '@': 'thief' }],
  ['SS04', 'experiments/sinking-star-ss04/src', { W: 'wizard', '@': 'wizard' }],
  ['SS05', 'experiments/sinking-star-ss05/src', { B: 'bard', '@': 'bard' }],
  ['SS06', 'experiments/sinking-star-ss06/src', { M: 'merchant', W: 'warrior' }],
  ['SS07', 'experiments/sinking-star-ss07/src', { M: 'merchant', T: 'thief' }],
  ['SS08', 'experiments/sinking-star-ss08/src', { M: 'merchant', W: 'wizard' }],
  ['SS09', 'experiments/sinking-star-ss09/src', { M: 'merchant', B: 'bard' }],
];
const repository = new URL('../', import.meta.url);
const sets = [];
for (const [game, root, rolesByGlyph] of roots) {
  const path = root + '/levels.ts';
  const raw = await readFile(new URL(path, repository));
  const ast = ts.createSourceFile(path, raw.toString('utf8'), ts.ScriptTarget.Latest, true);
  const levels = ast.statements.filter(ts.isVariableStatement).flatMap(node => [...node.declarationList.declarations])
    .find(node => node.name.getText(ast) === game + '_LEVELS');
  assert.ok(levels?.initializer && ts.isArrayLiteralExpression(levels.initializer));
  assert.equal(levels.initializer.elements.length, 8);
  const rows = levels.initializer.elements.map((level, index) => {
    assert.ok(ts.isObjectLiteralExpression(level));
    const fields = new Map(level.properties.filter(ts.isPropertyAssignment)
      .map(property => [property.name.text, property.initializer]));
    const map = fields.get('rows');
    assert.ok(map && ts.isArrayLiteralExpression(map) && map.elements.every(ts.isStringLiteral));
    const symbols = new Set(map.elements.flatMap(row => [...row.text]));
    const roles = [...new Set([...symbols].flatMap(symbol => rolesByGlyph[symbol] ? [rolesByGlyph[symbol]] : []))].sort();
    assert.ok(roles.length === 1 || roles.length === 2);
    const arrayCount = key => {
      const value = fields.get(key);
      return value && ts.isArrayLiteralExpression(value) ? value.elements.length : 0;
    };
    return { level: index + 1, roles, circuits: arrayCount('circuits'), gates: arrayCount('gates'),
      platforms: arrayCount('platforms'), mirrors: arrayCount('mirrors'), legacyDoor: symbols.has('D'),
      water: symbols.has('~'), cargo: symbols.has('o') || symbols.has('*') };
  });
  sets.push({ game, source: path, sourceSha256: createHash('sha256').update(raw).digest('hex'), levels: rows });
}
const all = sets.flatMap(set => set.levels);
const summary = {
  levels: all.length,
  byActorCount: Object.fromEntries([1, 2].map(count => [count, all.filter(row => row.roles.length === count).length])),
  features: Object.fromEntries(['circuits', 'gates', 'platforms', 'mirrors', 'legacyDoor', 'water', 'cargo']
    .map(key => [key, all.filter(level => level[key]).length])),
};
await writeFile(output, JSON.stringify({ scope: 'typescript_definition_ast_only', officialExecutions: 0, summary, sets }, null, 2) + '\n');
console.log(JSON.stringify(summary));
