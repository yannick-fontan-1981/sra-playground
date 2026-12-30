#!/usr/bin/env node
// Node 24 adapter. No solver subprocess, HTTP service, or board lookup.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { basename, dirname, extname } from 'node:path';
import { finish } from '../src/gsa/search-coordinator.ts';
import { readCollection, readGrid, decodeRoute } from '../src/gsa/transport/collection.ts';
import { defaults } from '../src/gsa/transport/defaults.ts';
import { diagnosticSettings } from '../src/gsa/transport/diagnostics.ts';
import { describe, prepareFiles, fileReporter } from '../src/gsa/transport/interchange.ts';
import { diagonalMode, readOptions, resolveOptions } from '../src/gsa/transport/options.ts';
import { parallelPortfolio } from '../src/gsa/transport/portfolio.ts';
import { Run } from '../src/gsa/transport/run.ts';
import { refuteOne } from '../src/gsa/transport/refute.ts';
import { World } from '../src/gsa/transport/world.ts';
import { meetingAudit } from '../src/gsa/transport/meet-audit.ts';
import { checkGridWitness } from '../src/gsa/transport/witness-check.ts';
import { collectHeap, thread } from './transport-pool.mjs';

const output = (fn) => (file, data) => {
  mkdirSync(dirname(file), { recursive: true });
  fn(file, data, 'utf8');
};
const files = {
  log: (line) => console.error(line),
  read: (file) => readFileSync(file, 'utf8').replace(/^\uFEFF/, ''),
  append: output(appendFileSync),
  write: output(writeFileSync),
};

function pool(cfg, withheldLane) {
  const jobs = [];
  const fuse = cfg['mem-fuse'] ? process.env.SOKSOLV_FUSEPROF : undefined;
  function worker(i) {
    if (!cfg.cpuprofile && !cfg.memprofile && !fuse) return thread(i, undefined, undefined, withheldLane);
    const suffix = jobs.length ? '.worker-' + jobs.length : '';
    const name = (p) => p && p + suffix;
    const { promise, resolve } = Promise.withResolvers();
    jobs.push(promise);
    return thread(
      i,
      { cpu: name(cfg.cpuprofile), heap: name(cfg.memprofile), fuse: name(fuse) },
      (err, profiles) => resolve({ err, profiles }),
      withheldLane,
    );
  }
  async function flush(result) {
    const trip = result?.stats.details?.errors?.includes('memory (fuse)');
    if (trip) {
      const { mapped, tracked } = result.stats.details.memory;
      files.log('MEMFUSE mapped=' + mapped + ' tracked=' + tracked + ' limit=' + cfg.mem * 1048576);
    }
    for (const job of jobs) {
      const { err, profiles } = await job;
      if (err) throw err;
      for (const [file, value, purpose] of profiles) {
        if (purpose !== 'fuse' || trip) files.write(file, JSON.stringify(value));
      }
    }
  }
  return { worker, flush };
}
let watchdog;
function armWatchdog(level, w, cfg, start) {
  const deadline = start + cfg.t * 1000 + 1000;
  function check() {
    const now = performance.now();
    if (now < deadline) {
      watchdog = setTimeout(check, Math.max(1, Math.min(0x7fffffff, deadline - now)));
      return;
    }
    const out = new Run(w, cfg, cfg.strategy).end('timeout');
    const result = describe(level, w, out, now - start, process.resourceUsage().maxRSS * 1024);
    // Only the command-line entry point owns stdout and process termination.
    writeSync(1, JSON.stringify({ ...result, reason: 'timeout (watchdog)' }, null, 2) + '\n');
    process.exit(1);
  }
  check();
}
async function main(args) {
  if (args.length === 1 && ['--help', '-h', '-help'].includes(args[0])) {
    console.log('node scripts/solve-transport.mjs [flags] FILE.xsb [1-based index]');
    for (const [key, v] of Object.entries(defaults).sort(([a], [b]) => a.localeCompare(b)))
      console.log('-' + key + '=' + JSON.stringify(v));
    return 0;
  }
  const { values, rest } = readOptions(args);
  const env = process.env;
  if (env.SOKSOLV_COMPACT === '0') values.compact ??= false;
  if (env.SOKSOLV_CLOSE_HOLES === '0') values['close-holes'] ??= false;
  if (env.SOKSOLV_EXACT_REACH === '1') values['exact-reach'] ??= true;
  if (env.SOKSOLV_DIAG_DEAD) values['diag-dead'] ??= diagonalMode(env.SOKSOLV_DIAG_DEAD);
  const cfg = resolveOptions(values);
  const [file, number = '1'] = rest;
  if (!file || rest.length > 2) throw Error('Expected FILE.xsb [1-based index], following the options');
  const index = Number(number);
  const levels = readCollection(files.read(file));
  if (!Number.isSafeInteger(index) || index < 1 || index > levels.length)
    throw RangeError('Invalid level ' + number + ' for collection of ' + levels.length);
  const w = new World(readGrid(levels[index - 1]), cfg['close-holes']);
  const level =
    basename(file, extname(file)).replace(/_\d+$/, '').toLowerCase().replace(/[ _]/g, '-') + '-' + index;
  if (cfg['refute-root']) {
    console.log(JSON.stringify(finish(refuteOne(w, cfg))));
    return 0;
  }
  if (cfg['meet-audit']) {
    const pathFile = cfg['meet-audit-path'],
      targetFile = cfg['meet-audit-targets'];
    const path = pathFile
      ? decodeRoute(w.problem, files.read(pathFile).trim(), w.solved(w.start.boxes), 'witness')
      : undefined;
    if (pathFile && !path) throw Error('Invalid reference path');
    // Preserve unsigned 64-bit identifiers beyond Number.MAX_SAFE_INTEGER.
    const targets = targetFile
      ? JSON.parse(files.read(targetFile), (name, v, context) =>
          name === 'key' ? BigInt(context.source) : v,
        ).audit.balanced_hits
      : undefined;
    const census = finish(meetingAudit(w, cfg, { path, targets }));
    console.log(JSON.stringify(census, (_, v) => (typeof v === 'bigint' ? JSON.rawJSON(String(v)) : v)));
    return 0;
  }
  const data = prepareFiles(w, cfg, files);
  data.diagnostics = diagnosticSettings(env);
  if (cfg['fx-trace']) files.write(cfg['fx-trace'], '');
  if (env.P4WIT) (data.inspection ??= {}).witness = true;
  const oracle = env.SOKSOLV_SOLUTION?.trim();
  if (oracle) {
    const commands = decodeRoute(w.problem, oracle, w.solved(w.start.boxes), 'witness');
    if (!commands) throw Error('Invalid diagnostic solution');
    (data.inspection ??= {}).oracle = commands;
  }
  const handle = fileReporter(w, cfg, files, data);
  const seen = new Map();
  function report(type, value) {
    if (type !== 'oracle') return handle(type, value);
    for (const row of value) {
      const prior = seen.get(row.lane);
      if (!prior) seen.set(row.lane, row);
      else {
        prior.Min = Math.min(prior.Min, row.Min);
        prior.Max = Math.max(prior.Max, row.Max);
        if (!prior.Hits) prior.first_hit_s = row.first_hit_s;
        prior.Hits += row.Hits;
        prior.stored_probed += row.stored_probed;
      }
    }
  }
  const hang = env.SOKSOLV_TEST_HANG;
  if (hang && !cfg.t) throw Error('SOKSOLV_TEST_HANG requires a positive time limit');
  const { worker, flush } = pool(cfg, hang);
  if (cfg.memtrace) files.write(cfg.memtrace, '');
  const started = performance.now();
  if (cfg.t) armWatchdog(level, w, cfg, started);
  if (hang === 'pre') await new Promise(() => {});
  let result, collecting;
  try {
    result = await parallelPortfolio(w, cfg, {
      ...data,
      worker,
      shutdownGraceMs: 250,
      onLate: (lanes) =>
        files.log('shutdown: lanes still running 0.25s past the deadline: [' + lanes.join(' ') + ']'),
      log: cfg.trace || cfg['fa2-debug'] ? files.log : undefined,
      write: files.write,
      report,
      trace: cfg.memtrace ? (sample) => files.append(cfg.memtrace, JSON.stringify(sample) + '\n') : undefined,
      collect: () => {
        collecting ??= collectHeap()
          .catch((e) => files.log(e.message))
          .finally(() => {
            collecting = undefined;
          });
      },
    });
  } finally {
    await collecting;
    await flush(result);
  }
  const meet = result.stats.details?.meet;
  if (env.SOKSOLV_DEBUG_MEET && meet)
    files.log('perimeters: backward ' + meet.back + ' keys inserted, forward ' + meet.front);
  if (oracle)
    files.log(
      'SOLORACLE ' +
        JSON.stringify({
          solution_pushes: oracle.match(/[UDLR]/g)?.length ?? 0,
          lanes: [...seen.values()].sort((a, b) => a.lane.localeCompare(b.lane)),
        }),
    );
  const json = describe(level, w, result, performance.now() - started, process.resourceUsage().maxRSS * 1024);
  if (json.solved) {
    const issue = checkGridWitness(levels[index - 1], json.solution);
    if (issue) throw Error('Invalid solution on the original grid. ' + issue);
  }
  console.log(JSON.stringify(json, null, 2));
  return json.solved ? 0 : 1;
}
try {
  process.exitCode = await main(process.argv.slice(2));
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  clearTimeout(watchdog);
}
