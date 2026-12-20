// Replay existing tests via the portable registry, one process per independent judge.
// Hits count method executions, never separate proofs for multiple IDs sharing a method.
import { pathToFileURL } from 'node:url';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join, basename } from 'node:path';
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import bindings from './i3-bindings.json' with { type: 'json' };
const suite = fileURLToPath(new URL('../exhaustivite/base/suite/', import.meta.url));
const wanted = new Set(bindings.filter((x) => x[2] !== 'GT01').map((x) => x[6] + '.' + x[7]));
const [dir, judge] = process.argv.slice(2);
if (judge) {
  const { gsa, machinePrograms } = await import(pathToFileURL(join(dir, 'library.mjs')).href);
  globalThis.machinePrograms = machinePrograms;
  const lookup = new Map();
  for (const spec of gsa.catalog) {
    const key = spec.module + '.' + spec.method;
    if (!lookup.has(key)) lookup.set(key, spec.id);
  }
  const seen = new Set();
  globalThis.capture = (key, args) => {
    const answer = gsa.call(lookup.get(key), ...args);
    if (!seen.has(key)) {
      seen.add(key);
      writeFileSync(join(dir, judge + '.' + key + '.hit'), '');
    }
    return answer.kind === 'answer' ? answer.value : answer.details;
  };
  registerHooks({
    load(url, ctx, next) {
      const result = next(url, ctx);
      if (!url.startsWith('file:') || !url.endsWith('.mjs')) return result;
      const path = fileURLToPath(url);
      if (!path.startsWith(suite)) return result;
      const mod = basename(path, '.mjs'),
        prefix = mod + '.';
      if (mod === 'piles') {
        result.source =
          'export const {' + Object.keys(machinePrograms).join(',') + '}=globalThis.machinePrograms;';
        return result;
      }
      let extra = '';
      const source = String(result.source).replace(
        /export (function\*?|const) (\w+)(?=[\s(=])/g,
        (src, kind, name) => {
          const id = prefix + name;
          if (!wanted.has(id)) return src;
          extra +=
            '\nexport function ' +
            name +
            '(...args){return globalThis.capture(' +
            JSON.stringify(id) +
            ',args)}\n';
          return kind + ' original_' + name;
        },
      );
      if (extra) result.source = source + extra;
      return result;
    },
  });
  await import('../exhaustivite/base/suite/' + judge + '.mjs');
} else {
  mkdirSync(dir, { recursive: true });
  const jobs = new Set([
    'controle-archives',
    'controle-motifs-gi06',
    'controle-perspective-gi06',
    'controle-memoire-gi03',
    'controle-unification-gi07',
    'controle-bornes-ga02',
  ]);
  const coverage = new Set();
  for (const f of readdirSync(suite).filter((x) => /^controle-.*\.mjs$/.test(x))) {
    const src = readFileSync(join(suite, f), 'utf8');
    for (const [, names, mod] of src.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/([\w-]+)\.mjs/g)) {
      for (const name of names.split(',')) {
        const id = mod + '.' + name.trim().split(/\s/)[0];
        if (wanted.has(id) && !coverage.has(id)) {
          coverage.add(id);
          jobs.add(f.slice(0, -4));
        }
      }
    }
  }
  const list = [...jobs];
  if (list.some((job) => existsSync(join(dir, job + '.pass')) || existsSync(join(dir, job + '.fail'))))
    throw Error('Use a new folder for each qualification');
  async function execute() {
    for (let j; (j = list.shift()); ) {
      const result = await new Promise((resolve) => {
        const child = spawn(process.execPath, [fileURLToPath(import.meta.url), dir, j], {
          timeout: Number(process.env.I3_LIMIT ?? 30000),
          stdio: ['ignore', 'ignore', 'pipe'],
        });
        let msg = '';
        child.stderr.on('data', (d) => {
          if (msg.length < 500) msg += String(d).slice(0, 500);
        });
        child.on('close', (code, signal) => resolve({ code, signal, msg }));
      });
      writeFileSync(join(dir, j + (result.code === 0 ? '.pass' : '.fail')), JSON.stringify(result));
    }
  }
  await Promise.all(Array.from({ length: 3 }, execute));
  const passed = readdirSync(dir).filter((x) => x.endsWith('.pass')).length;
  console.log({ judges: jobs.size, passed });
  if (passed !== jobs.size) process.exitCode = 1;
}
