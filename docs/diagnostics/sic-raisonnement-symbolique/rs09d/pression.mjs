import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { nextMotion } from '../../../../src/sic/motion-study.ts';
import { pressureRequirements } from '../../../../src/sic/pressure-hypotheses.ts';
const archive = new URL('pression.json', import.meta.url);
const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
if (process.argv[2]) {
  const lines = readFileSync(join(process.argv[2], 'SS15.actions.passage'), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map(JSON.parse);
  const batch = lines
    .filter((t) => t.kind === 'decision' && t.sequence?.some((s) => s.corner || s.contact))
    .map((t) => {
      const { o, rows, study, remaining, sequence } = t;
      const compact = rows.map((row) => row.map((c) => c.toString(16)).join(''));
      assert.deepEqual(
        compact.map((s) => [...s].map((c) => parseInt(c, 16))),
        rows,
      );
      return { o, compact, study, remaining, commands: sequence.map((s) => s.input), digest: hash(sequence) };
    });
  assert.equal(batch.length, 4);
  writeFileSync(archive, JSON.stringify(batch) + '\n');
}
const batch = JSON.parse(readFileSync(archive));
for (const { o, compact, study, remaining, digest, commands } of batch) {
  const rows = compact.map((s) => [...s].map((c) => parseInt(c, 16)));
  const answer = await nextMotion(structuredClone(study), o, rows, remaining);
  assert.deepEqual(
    answer?.map((s) => s.input),
    commands,
  );
  assert.equal(hash(answer), digest);
  const groups = study.gates.flatMap((g) => (g.group ? [g.group] : []));
  const responsible = groups.filter((g) => pressureRequirements(g)?.mandatory.length);
  assert.ok(responsible.length);
  for (const g of responsible) {
    assert.deepEqual(
      pressureRequirements(g).mandatory,
      g.sites.filter((p) => g.live.every((r) => r.count === r.sites.length && r.sites.includes(p))),
    );
    assert.equal(pressureRequirements({ ...g, proofs: [] }), undefined);
  }
  console.log(
    'SS15',
    o.level_epoch,
    o.revision,
    commands.length,
    responsible.map((g) => pressureRequirements(g).mandatory),
  );
}
