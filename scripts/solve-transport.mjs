#!/usr/bin/env node
// Node 24 adapter. No solver subprocess, HTTP service, or board lookup.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname } from 'node:path';
import { finish } from '../src/gsa/search-coordinator.ts';
import { readCollection, readGrid, decodeRoute } from '../src/gsa/transport/collection.ts';
import { defaults } from '../src/gsa/transport/defaults.ts';
import { describe, prepareFiles, fileReporter } from '../src/gsa/transport/interchange.ts';
import { readOptions, resolveOptions } from '../src/gsa/transport/options.ts';
import { parallelPortfolio } from '../src/gsa/transport/portfolio.ts';
import { refuteOne } from '../src/gsa/transport/refute.ts';
import { World } from '../src/gsa/transport/world.ts';
import { meetingAudit } from '../src/gsa/transport/meet-audit.ts';
import { thread } from './transport-pool.mjs';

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

function pool(cfg) {
  const jobs = [];
  function worker(i) {
    if (!cfg.cpuprofile && !cfg.memprofile) return thread(i);
    const suffix = jobs.length ? '.worker-' + jobs.length : '';
    const name = (p) => p && p + suffix;
    const { promise, resolve } = Promise.withResolvers();
    jobs.push(promise);
    return thread(i, { cpu: name(cfg.cpuprofile), heap: name(cfg.memprofile) }, (err, profiles) =>
      resolve({ err, profiles }),
    );
  }
  async function flush() {
    for (const job of jobs) {
      const { err, profiles } = await job;
      if (err) throw err;
      for (const [file, value] of profiles) files.write(file, JSON.stringify(value));
    }
  }
  return { worker, flush };
}
async function main(args) {
  if (args.length === 1 && ['--help', '-h', '-help'].includes(args[0])) {
    console.log('node scripts/solve-transport.mjs [flags] FILE.xsb [1-based index]');
    for (const [key, v] of Object.entries(defaults).sort(([a], [b]) => a.localeCompare(b)))
      console.log('-' + key + '=' + JSON.stringify(v));
    return 0;
  }
  const { values, rest } = readOptions(args);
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
    const path = pathFile ? decodeRoute(w.problem, files.read(pathFile).trim()) : undefined;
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
  const report = fileReporter(w, cfg, files, data);
  const { worker, flush } = pool(cfg);
  if (cfg.memtrace) files.write(cfg.memtrace, '');
  const started = performance.now();
  let result;
  try {
    result = await parallelPortfolio(w, cfg, {
      ...data,
      worker,
      log: cfg.trace ? files.log : undefined,
      write: files.write,
      report,
      trace: cfg.memtrace ? (sample) => files.append(cfg.memtrace, JSON.stringify(sample) + '\n') : undefined,
      collect: () => globalThis.gc?.(),
    });
  } finally {
    await flush();
  }
  const json = describe(level, w, result, performance.now() - started, process.resourceUsage().maxRSS * 1024);
  console.log(JSON.stringify(json, null, 2));
  return json.solved ? 0 : 1;
}
try {
  process.exitCode = await main(process.argv.slice(2));
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
