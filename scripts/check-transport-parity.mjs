// Replay fixtures refer only to observations, counters and move digests.
// No solution is given to a planner, and the comparison starts after it returns.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual, parseArgs } from 'node:util';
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

function summary(level, w, engine, report, fields) {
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
    ...fields.map((field) => {
      let at = portfolio;
      for (const k of field.split('.')) {
        if (!at || !Object.hasOwn(at, k)) throw Error('Missing recorder field ' + field);
        at = at[k];
      }
      if (typeof at !== 'number' || !Number.isFinite(at)) throw Error('Invalid recorder counter ' + field);
      return at;
    }),
  ];
}

// Archived reports allow a stricter check than the small committed table.
// The clocks of the two processes, heap accounting and timed samples differ.
// A node improvement still has to occur at the same step with the same score.
const checked = new Set();
const tied = [];
const variable = new Set([
  'level',
  'ms',
  'mem_mb',
  'tracked_mb',
  'peak_memory_mb',
  'tracked_peak_mb',
  'samples',
  'nodes_per_sec',
  'bytes',
  'memo_mb',
  'peak_mb',
  'hubgen_gen_mb',
  'hubgen_gen_rate',
]);
function compareReport(archive, actual, id) {
  function visit(expected, result, prefix) {
    for (const [field, value] of Object.entries(expected)) {
      if (variable.has(field) || field.includes('_ms')) continue;
      const key = prefix + field;
      const observed = result?.[field];
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        visit(value, observed, key + '.');
        continue;
      }
      checked.add(key);
      if (key === 'stats.furthest' && value !== observed && !archive.solved) {
        // The Go recorder breaks ties in map iteration order.
        const rows = archive.stats.portfolio;
        const best = Math.max(...Object.values(rows).map((row) => row.progress ?? 0));
        if (
          [value, observed].every((name) => Object.hasOwn(rows, name) && (rows[name].progress ?? 0) === best)
        ) {
          tied.push([id, value, observed, best]);
          continue;
        }
      }
      if (value === 0 && observed === undefined) continue; // sparse numeric counters
      // These tuples mix deterministic counts with elapsed time or MiB.
      const comparable = (v) => {
        if (field === 'improvements') return v?.map((entry) => entry.slice(1));
        if (field === 'idle_ring') return v?.map((entry) => entry.slice(0, 3));
        if (field === 'hub_gen') return v?.slice(0, 2);
        if (field === 'hub_idle_ring') return v?.slice(0, 3);
        if (field === 'hub_rounds') return v && [v[0], v[1], v[3], v[4], v[6], v[7], v[8], v[11]];
        return v;
      };
      if (!isDeepStrictEqual(comparable(value), comparable(observed)))
        throw Error('Archive differs from TypeScript at ' + key);
    }
  }
  visit(archive, actual, '');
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
for (const { name, flags, checks, fields = [] } of suite.profiles) {
  if (!/^[a-z][a-z0-9-]*$/.test(name) || seen.has(name)) throw Error('Invalid or repeated profile name');
  seen.add(name);
  if (requested.size && !requested.has(name)) continue;
  const args = readOptions([...suite.common, ...flags]);
  if (args.rest.length) throw Error('Unexpected positional argument');
  const cfg = resolveOptions(args.values);
  if (!cfg.nodes || cfg.nodes < 1 || cfg.strategy === 'all')
    throw Error('Each profile needs one bounded lane');
  const labels = [...columns, ...fields];
  const inspected = new Set();
  let ok = 0;
  for (const expected of checks) {
    const level = expected[0];
    if (
      !Number.isSafeInteger(level) ||
      !grids[level - 1] ||
      inspected.has(level) ||
      expected.length !== labels.length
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
        const row = summary(level, w, cfg.strategy, report, fields);
        const diff = labels.flatMap((label, i) =>
          row[i] === expected[i] ? [] : [label + ' ' + row[i] + ' (expected ' + expected[i] + ')'],
        );
        if (diff.length) throw Error(source + ' ' + diff.join(', '));
      };
      const result = describe(String(level), w, out);
      compare('TypeScript', result);
      if (values.reports) {
        const id = name + '-' + level;
        const archive = JSON.parse(read(join(values.reports, id + '.json')));
        compare('archive', archive);
        compareReport(archive, result, id);
      }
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
if (values.reports) console.log({ fields: checked.size, tied });
console.log({ runs, solved, failures });
if (failures) process.exitCode = 1;
