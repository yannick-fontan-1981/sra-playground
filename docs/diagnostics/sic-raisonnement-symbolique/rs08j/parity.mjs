// Confirm that the production reader compiles to the same JS as the
// tested arm. The native benchmark alone stops at three credits.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import assert from 'node:assert/strict';
const commit = '7e21cc68764d54afed6fcc1390f6f3818ed48030';
const path = 'src/sic/motion-study.ts';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).replaceAll('\r', '');
const pilot = git('show', commit + ':docs/diagnostics/sic-raisonnement-symbolique/rs08j/bounded.mjs');
const tag = '  let route: RelayStep[] | undefined;';
const insert = '  if(model.gates.length>1)model.guidingControls=model.gates.map(g=>g.control!);';
assert.ok(pilot.includes("'" + insert + "\\n' + tag"));
const baseline = git('show', commit + ':' + path);
assert.equal(baseline.split(tag).length, 2);
const expected = baseline.replace(tag, insert + '\n' + tag);
const compiled = (source) =>
  ts
    .transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, removeComments: true },
    })
    .outputText.replace('model.gates.map(g => g.control)', 'model.gates.map((g) => g.control)');
assert.deepEqual(git('diff', '--name-only', commit, '--', 'src').trim().split('\n'), [path]);
assert.equal(compiled(readFileSync(path, 'utf8')), compiled(expected));
console.log('Only the route ordering changed. The compiled JS matches the tested variant.');
