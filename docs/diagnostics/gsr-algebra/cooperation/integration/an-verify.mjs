// Node 24, from the repository root. Read-only replay of the evidence.
// All regenerated tables go into a private temporary directory.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const lab = import.meta.dirname;
const workspace = mkdtempSync(join(tmpdir(), 'gsa-audit-'));
const run = (name, ...args) =>
  execFileSync(process.execPath, [join(lab, name + '.mjs'), ...args], {
    stdio: ['ignore', 'pipe', 'inherit'],
  });
const unpack = (id) => {
  const directory = join(workspace, id);
  run('i1-evidence', 'unpack', directory, join(lab, id + '-native.br'));
  return directory;
};
const table = (where, id) => JSON.parse(readFileSync(join(where, id + '.json')));
const check = (id) => {
  assert.deepEqual(table(workspace, id), table(lab, id), id);
};
const mixed = unpack('I16b');
copyFileSync(join(lab, 'AN8.json'), join(workspace, 'AN8.json'));
for (const id of ['AN8', 'AN26', 'AN40', 'AN51', 'AN56']) {
  const dir = unpack(id);
  if (id !== 'AN8') {
    const timing = table(lab, id + '-actions');
    run('an-night-review', dir, workspace, id, timing.runs[0].headSha);
    check(id);
    copyFileSync(join(lab, id + '-actions.json'), join(workspace, id + '-actions.json'));
  }
  run('an-audit', mixed, dir, workspace, id);
  check(id + '-audit');
  console.log(id, table(lab, id).summary.won, 'credited');
}
run('an-finish', workspace);
check('AN56-bilan');
run('an56-view', join(workspace, 'AN56.html'));
console.log('Evidence reconciled', workspace);
