// Local mechanism control. Compare the first return proposal with a replay
// from L1 where only renewal of the same station was suspended.
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { load } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
import { version } from './an96-versions.mjs';
const [archive, ablated, out] = process.argv.slice(2);
const source = version('AN168b').sha;
const files = (dir) => readdirSync(dir, { recursive: true }).filter((x) => x.endsWith('.active.json'));
const controls = [];
for (const file of files(ablated)) {
  const code = file.split(/[\\/]/).at(-1).split('.')[0];
  const read = (root, f) => {
    const { meta, events, r } = load(
      join(root, f.slice(0, -5)),
      catalog.find((x) => x.code === code),
      'active',
      true,
      undefined,
      source,
      true,
    );
    let pilot,
      level = 0,
      step = 0;
    const trace = [];
    assert.equal(r.authority, 0);
    for (const [t, v, , owner, pre, post, credit] of events) {
      if (t === 'level') {
        level++;
        step = 0;
      }
      if (t === 'pilot') pilot = v;
      if (t === 'effect') {
        assert.equal(owner, 'gsa-pilot');
        trace.push({
          level,
          step: ++step,
          pre,
          post,
          credit,
          command: pilot.command,
          repeat: pilot.library.agenda.trajectory?.repeat ?? false,
        });
      }
    }
    return { meta, trace, won: r.levels };
  };
  const a = read(
    archive,
    files(archive).find((x) => x.split(/[\\/]/).at(-1) === code + '.active.json'),
  );
  const b = read(ablated, file);
  for (const k of ['seed', 'fold', 'budgets', 'limit']) assert.deepEqual(a.meta[k], b.meta[k]);
  const proposed = a.trace.findIndex((t) => t.repeat);
  assert(proposed >= 0 && !b.trace.some((t) => t.repeat));
  // Starting a loop may share its first step with leaving the station.
  // Compare the executed actions and hashes until the first real fork.
  const at = a.trace.findIndex((t, i) => b.trace[i] && t.command !== b.trace[i].command);
  assert(at >= proposed && at <= proposed + 1);
  const physical = ({ repeat, ...t }) => t;
  assert.deepEqual(a.trace.slice(0, at).map(physical), b.trace.slice(0, at).map(physical));
  assert.equal(a.trace[at].pre, b.trace[at].pre);
  assert.notEqual(a.trace[at].command, b.trace[at].command);
  controls.push({
    code,
    level: a.trace[at].level,
    firstProposal: a.trace[proposed].step,
    step: a.trace[at].step,
    common: a.trace[at].pre,
    withReturn: a.trace[at].command,
    withoutReturn: b.trace[at].command,
    won: a.won,
    control: b.won,
  });
}
assert.equal(controls.length, 2);
writeFileSync(join(out, 'AN168b-return-control.json'), JSON.stringify({ source, controls }, null, 2) + '\n');
console.log(controls.map(({ code, step, won, control }) => ({ code, step, won, control })));
