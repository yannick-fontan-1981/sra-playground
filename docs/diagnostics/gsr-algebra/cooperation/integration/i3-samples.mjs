import { serialize } from 'node:v8';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { schemaSample } from './i3c-schemas.mjs';
import { task } from './i3c-tasks.mjs';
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
  const { gsa, machinePrograms, routing, learnedDispatch } = await import(
    pathToFileURL(join(dir, 'library.mjs')).href
  );
  globalThis.machinePrograms = machinePrograms;
  const lookup = new Map();
  for (const spec of gsa.catalog) {
    const key = spec.module + '.' + spec.method;
    if (!lookup.has(key)) lookup.set(key, spec.id);
  }
  // Feed the judge's original values under their declared roles. Do not
  // guess which interpretation of a shared method was intended by its author.
  const intent = new Map();
  if (process.env.I3B)
    for (const q of routing.queries) {
      if (!intent.has(q.method)) intent.set(q.method, []);
      intent.get(q.method).push(q);
    }
  const routed = new Set();
  const dispatched = new Set();
  const focused = process.env.I3B_FOCUS;
  function route(key, args) {
    const aliases = intent.get(key);
    const { ports, goal, id } =
      aliases.find((q) => q.id === focused) ?? aliases.find((q) => !routed.has(q.id)) ?? aliases[0];
    const facts = Object.fromEntries(ports.map((p, i) => [p.role, p.many ? args.slice(i) : args[i]]));
    // Try unlabelled invocation on the first real inputs. A method-qualified
    // record port would give the answer away, so require lossless field projection.
    let plain = { ...facts },
      free = !routed.has(id);
    const records = ports.filter((p) => p.role.startsWith(key + '.record'));
    for (const p of records) {
      const record = facts[p.role];
      if (!record && p.optional) {
        delete plain[p.role];
        continue;
      }
      if (
        !p.fields ||
        records.length !== 1 ||
        !record ||
        Object.getPrototypeOf(record) !== Object.prototype ||
        !Object.keys(record).every(
          (k) => p.fields.includes(k) && record[k] !== undefined && !Object.hasOwn(plain, k),
        ) ||
        !p.fields.every((k) => Object.hasOwn(record, k) || p.defaults?.includes(k))
      ) {
        free = false;
        break;
      }
      delete plain[p.role];
      Object.assign(plain, record);
    }
    const options = free ? routing.candidates(plain) : [];
    const automatic = options.length === 1 && options[0].id === id;
    if (!focused && !dispatched.has(key) && options.length > 1 && options.every((q) => q.method === key)) {
      const shared = routing.dispatch(plain);
      if (!shared.outcome || shared.method !== key) throw Error('Unrouted method ' + key);
      if (shared.status === 'answer') {
        dispatched.add(key);
        writeFileSync(join(dir, judge + '.' + key + '.shared'), '');
      }
      return shared.outcome;
    }
    const spec = aliases.find((q) => q.id === id);
    const decision =
      process.env.I3C && spec.intents.length && !routed.has(id)
        ? task(routing, spec, args, dir, judge)
        : automatic
          ? routing.solve(plain)
          : routing.solve(facts, goal);
    if (!decision.outcome) throw Error('Unrouted ' + key + ' ' + decision.status);
    if (decision.steps.at(-1) !== id && decision.refused.at(-1) !== id)
      throw Error('Wrong destination ' + id);
    if (!routed.has(id)) {
      if (decision.status === 'answer') routed.add(id);
      if (automatic && decision.status === 'answer') writeFileSync(join(dir, judge + '.' + id + '.free'), '');
      writeFileSync(join(dir, judge + '.' + id + '.routed'), decision.status);
    }
    return decision.outcome;
  }
  const seen = new Set();
  const blind =
    process.env.I3_BLIND &&
    learnedDispatch(routing.queries, JSON.parse(readFileSync(process.env.I3_BLIND)), gsa);
  const tested = new Set();
  function trial(key, args) {
    if (!args.length) return;
    let raw;
    try {
      raw = serialize(args);
    } catch {
      return;
    }
    if (raw.length > 131072) return;
    const fingerprint = createHash('sha256').update(raw).digest('hex');
    if (fingerprint[0] < '8' || tested.has(key + '/' + fingerprint)) return;
    tested.add(key + '/' + fingerprint);
    // The method name is available only to the judge, never to the selector.
    const v = blind(args);
    if (v.status !== 'invoked') return;
    if (v.method !== key) throw Error('Unexpected method ' + v.method + ' for ' + key);
    if (v.outcome.kind === 'answer')
      appendFileSync(
        join(dir, judge + '.blind'),
        JSON.stringify({ fingerprint, method: v.method, witness: v.witness }) + '\n',
      );
    return v.outcome;
  }
  globalThis.capture = (key, args) => {
    const answer =
      (blind && trial(key, args)) ??
      (process.env.I3B ? route(key, args) : gsa.call(lookup.get(key), ...args));
    if (process.env.I3C && answer.kind === 'answer') schemaSample(dir, judge, key, args);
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
