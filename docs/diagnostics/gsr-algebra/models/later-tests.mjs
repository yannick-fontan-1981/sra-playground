// First independent forecast made after a role has been separated.
// Never use the resolving observation itself as a holdout.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const [dir, arm, file, ...games] = process.argv.slice(2);
const out = {};
for (const code of games) {
  const rows = readFileSync(join(dir, arm + '-' + code + '.audit'), 'utf8')
    .trim()
    .split('\n')
    .map(JSON.parse);
  const tickets = rows.filter((x) => x.kind === 'ticket');
  const fixed = new Map(),
    roles = new Map(),
    withheld = [];
  for (const r of rows.filter((x) => x.kind === 'review')) {
    const index = tickets.findIndex((t) => t.observationRef === r.before && t.actionRef === r.input);
    assert.ok(index >= 0);
    const at = index + 1;
    const previous = fixed.get(r.actor);
    if (previous && previous.at < at && r.offered.length === 1 && r.offered[0].model === previous.role) {
      const parts = (pose) => pose.split('|')[2];
      withheld.push({
        at,
        actor: r.actor,
        role: previous.role,
        since: previous.at,
        input: r.input,
        exact: r.offered[0].outcome === r.actual,
        changedObjects: parts(r.origin) !== parts(r.actual),
      });
    }
    roles.set(r.actor, r.kept);
    if (r.kept.length !== 1) fixed.delete(r.actor);
    else if (!previous || previous.role !== r.kept[0]) fixed.set(r.actor, { at, role: r.kept[0] });
  }
  out[code] = {
    lastRevised: Object.fromEntries(roles),
    identified: Object.fromEntries(fixed),
    laterTests: withheld,
  };
  console.log(
    code,
    fixed.size,
    withheld.length,
    withheld.filter((t) => t.exact).length,
    withheld.filter((t) => t.changedObjects).length,
  );
}
writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
