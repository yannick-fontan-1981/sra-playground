// Archive one real Chromium run. Always retain its original commit and tree.
// The fingerprint covers the whole checked-in application plus the browser driver.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { join } from 'node:path';

const [task, directory = 'artifacts/prismes', revision = 'HEAD'] = process.argv.slice(2);
const git = (...args) => execFileSync('git', args, { maxBuffer: 64 * 1024 * 1024 });
// Include the entire application and the scripts used to build, serve and
// inspect it. Changing an offline analysis or a CI uploader does not change it.
const drivers = [
  'scripts/prepare-python.mjs',
  'scripts/python-runtime-assets.json',
  'scripts/prismes-local.py',
  'scripts/check-prismes-ui.mjs',
  'scripts/check-bca-summary.mjs',
];
const inputs = git('ls-tree', '-z', revision)
  .toString('utf8')
  .split('\0')
  .filter((line) => !/\t(docs|tests|scripts|\.github)$/.test(line))
  .join('\0');
const key = createHash('sha256')
  .update('prsm.chromium.v2\0')
  .update(inputs)
  .update(git('ls-tree', '-z', revision, '--', ...drivers))
  .digest('hex');
const output = (name, value) => {
  console.log(name, value);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, name + '=' + value + '\n');
};
const names = ['ui-manual.json', 'ui-agent.json', 'bca-summary.json'];
const file = 'prismes-browser.json.gz';
const check = (r) => {
  assert.equal(r.key, key);
  assert.match(r.source, /^[0-9a-f]{40}$/);
  assert.match(r.tree, /^[0-9a-f]{40}$/);
  const [manual, agent, summary] = names.map((n) => r.reports[n]);
  assert.equal(manual.check, 'pass');
  assert.deepEqual(manual.errors, []);
  assert.equal(agent.check, 'pass');
  assert.equal(agent.mode, 'agent');
  assert.equal(Number(agent.before.level), 1);
  assert.equal(agent.before.actions, 0);
  assert.equal(agent.before.completed, 0);
  assert.deepEqual(agent.errors, []);
  assert.equal(agent.after.completed, 6);
  assert.equal(agent.receipts.length, agent.after.actions);
  assert.equal(summary.verified, true);
  assert.equal(summary.pageErrors, 0);
  assert.equal(summary.rows.length, agent.after.actions);
  assert.ok(
    summary.rows.length &&
      summary.rows.every(
        (row) => row.fields.length === 3 && row.fields.every((f) => f.visible && f.text.trim()),
      ),
  );
  console.log(
    'PRSM Chromium',
    r.source,
    'L1–L6, gestures',
    agent.after.actions,
    'visible fields',
    summary.rows.length * 3,
  );
};
if (task === 'capture') {
  const read = (n) => readFileSync(join(directory, n), 'utf8').trim();
  const r = {
    key,
    source: read('source.txt'),
    tree: read('tree.txt'),
    reports: Object.fromEntries(names.map((n) => [n, JSON.parse(read(n))])),
  };
  assert.equal(
    r.tree,
    git('rev-parse', revision + '^{tree}')
      .toString()
      .trim(),
  );
  check(r);
  writeFileSync(join(directory, file), gzipSync(JSON.stringify(r), { level: 9 }));
} else if (task === 'find') {
  output('fingerprint', key);
  const saved = [
    join(directory, file),
    join('docs/diagnostics/gsr/receipts', file),
    new URL('./receipts/' + file, import.meta.url),
  ]
    .filter((p) => existsSync(p))
    .map((p) => JSON.parse(gunzipSync(readFileSync(p))))
    .find((r) => r.key === key);
  if (saved) {
    check(saved);
    mkdirSync(directory, { recursive: true });
    // Do not label a previous measurement as a new browser run.
    writeFileSync(join(directory, 'reused-browser.json'), JSON.stringify(saved));
    if (process.env.GITHUB_STEP_SUMMARY)
      appendFileSync(
        process.env.GITHUB_STEP_SUMMARY,
        'PRSM · matching Chromium evidence from ' + saved.source + ' · **0 games started**\n',
      );
  }
  output('hit', !!saved);
} else throw new Error('Use capture or find');
