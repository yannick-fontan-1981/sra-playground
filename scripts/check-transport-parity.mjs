// Replay fixtures refer only to observations, counters and move digests.
// No solution is given to a planner, and the comparison starts after it returns.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { boards } from '../src/games/pico/levels.ts';
import { finish } from '../src/gsa/search-coordinator.ts';
import { readCollection, readGrid, decodeRoute } from '../src/gsa/transport/collection.ts';
import { World, replay } from '../src/gsa/transport/world.ts';
import { resolveOptions, readOptions } from '../src/gsa/transport/options.ts';
import { nativeLane } from '../src/gsa/transport/native-lane.ts';
import { describe } from '../src/gsa/transport/interchange.ts';

const read = (path) => readFileSync(path, 'utf8');
const digest = (text) => createHash('sha256').update(text).digest('hex');
const columns = [
  'level',
  'end',
  'expanded',
  'nodes',
  'stored',
  'h0',
  'best_h',
  'best_packed',
  'moves',
  'pushes',
  'solution_sha256',
];

function summary(level, w, engine, report) {
  const { portfolio } = report.stats;
  const p = engine === 'hf' ? (portfolio.toward ?? portfolio.pull) : portfolio[engine];
  if (!p) throw Error('No result for ' + engine);
  let witness = null;
  if (report.solved) {
    const circular = w.solved(w.start.boxes);
    const actions = decodeRoute(w.problem, report.solution, circular, 'witness');
    if (!actions || !replay(w.problem, actions, circular, 'witness')?.solved)
      throw Error('Invalid solution or push notation');
    witness = digest(report.solution);
  }
  return [
    level,
    p.end,
    report.nodes_expanded,
    p.nodes,
    p.stored ?? 0,
    p.h0 ?? 0,
    p.best_h ?? 0,
    p.best_packed ?? -1,
    report.moves,
    report.pushes,
    witness,
  ];
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { suite: { type: 'string' }, collection: { type: 'string' }, reports: { type: 'string' } },
});
const suite = JSON.parse(read(values.suite ?? new URL('../tests/transport-reference.json', import.meta.url)));
const grids = values.collection ? readCollection(read(values.collection)) : boards.map((s) => s.split('\n'));
if (digest(JSON.stringify(grids)) !== suite.boards) throw Error('Wrong collection or level order');
const requested = new Set(positionals);
const seen = new Set();
let failures = 0,
  runs = 0,
  solved = 0;
console.log('Reference', suite.reference);
for (const { name, flags, checks } of suite.profiles) {
  if (!/^[a-z][a-z0-9-]*$/.test(name) || seen.has(name)) throw Error('Invalid or repeated profile name');
  seen.add(name);
  if (requested.size && !requested.has(name)) continue;
  const args = readOptions([...suite.common, ...flags]);
  if (args.rest.length) throw Error('Unexpected positional argument');
  const cfg = resolveOptions(args.values);
  if (!cfg.nodes || cfg.nodes < 1 || cfg.strategy === 'all')
    throw Error('Each profile needs one bounded lane');
  const inspected = new Set();
  let ok = 0;
  for (const expected of checks) {
    const level = expected[0];
    if (
      !Number.isSafeInteger(level) ||
      !grids[level - 1] ||
      inspected.has(level) ||
      expected.length !== columns.length
    )
      throw Error('Invalid or repeated sample in ' + name);
    inspected.add(level);
    runs++;
    try {
      const w = new World(readGrid(grids[level - 1]), cfg['close-holes']);
      const out = finish(nativeLane(cfg.strategy, w, cfg));
      if (out.route && !replay(w.problem, out.route.commands, w.solved(w.start.boxes))?.solved)
        throw Error('Cannot execute the playable prefix');
      const compare = (source, report) => {
        const row = summary(level, w, cfg.strategy, report);
        const diff = columns.flatMap((label, i) =>
          row[i] === expected[i] ? [] : [label + ' ' + row[i] + ' (expected ' + expected[i] + ')'],
        );
        if (diff.length) throw Error(source + ' ' + diff.join(', '));
      };
      compare('TypeScript', describe(String(level), w, out));
      if (values.reports)
        compare('archive', JSON.parse(read(join(values.reports, name + '-' + level + '.json'))));
      ok++;
      if (out.route) solved++;
    } catch (error) {
      failures++;
      console.error(name, level, error.message);
    }
  }
  console.log(name, ok + '/' + checks.length);
}
for (const name of requested) if (!seen.has(name)) throw Error('Unknown profile ' + name);
if (!runs) throw Error('No runs');
console.log({ runs, solved, failures });
if (failures) process.exitCode = 1;
