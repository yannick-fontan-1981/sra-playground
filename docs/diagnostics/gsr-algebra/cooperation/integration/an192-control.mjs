import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { load } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
import { version } from './an96-versions.mjs';
const [archive, ablated, out] = process.argv.slice(2);
const source = version('AN192').sha;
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
          repeat: pilot.library.agenda.trajectory?.vote?.bridge?.control ?? false,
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
  const physical = ({ repeat, ...t }) => t;
  assert.deepEqual(a.trace.map(physical), b.trace.map(physical));
  assert(b.trace.some((x) => x.repeat === 'always-spread'));
  controls.push({ code, actions: a.trace.length, won: a.won, control: b.won });
}
assert.equal(controls.length, 2);
writeFileSync(join(out, 'AN192-control.json'), JSON.stringify({ source, controls }, null, 2) + '\n');
console.log(controls);
