import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

export const roleGlyph = { warrior: 'W', thief: 'T', wizard: 'Z', bard: 'B', merchant: 'M' };

export async function originalRuleKernel(game) {
  assert.ok(Number.isInteger(game) && game >= 10 && game <= 25);
  const path = new URL('../experiments/sinking-star-ss' + game + '/src/core.ts', import.meta.url);
  const source = await readFile(path, 'utf8');
  const ast = ts.createSourceFile('core.ts', source, ts.ScriptTarget.Latest, true);
  assert.ok(ast.statements.every(statement => !ts.isImportDeclaration(statement)
    && !ts.isImportEqualsDeclaration(statement)
    && (!ts.isExportDeclaration(statement) || !statement.moduleSpecifier)));
  const type = ast.statements.find(statement => ts.isTypeAliasDeclaration(statement) && statement.name.text === 'HeroKind');
  const klass = ast.statements.find(statement => ts.isClassDeclaration(statement) && statement.name?.text.endsWith('PuzzleSession'));
  assert.ok(type && ts.isUnionTypeNode(type.type) && klass);
  const roles = type.type.types.map(member => {
    assert.ok(ts.isLiteralTypeNode(member) && ts.isStringLiteral(member.literal));
    assert.ok(Object.hasOwn(roleGlyph, member.literal.text));
    return member.literal.text;
  });
  const core = await import(path.href);
  return { core, Session: core[klass.name.text], roles, digest: createHash('sha256').update(source).digest('hex') };
}

export function openSyntheticWorld(Session, spec) {
  const session = new Session([spec], 'LAB0');
  return { observe: () => session.observe(), step: (id, data) => session.action(id, data),
    undo: () => session.undo(), reset: () => session.reset() };
}
