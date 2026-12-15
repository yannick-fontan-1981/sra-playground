// Allow reuse only for successful, same-repository runs. Work from the checked
// out SHA recorded in the receipts, not the PR head (which can predate a merge).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync, writeFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { historicalReplayReferences, replayCampaignBudgets } from './sic-replay-budgets.mjs';

import { openReceipt, readCohort } from './sic-active-receipts.mjs';
const env = process.env;
const command = (cmd, ...args) =>
  execFileSync(cmd, args, {
    encoding: 'utf8',
    timeout: 45000,
    maxBuffer: 8 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
const git = (...args) => command('git', ...args);
const api = (path) => JSON.parse(command('gh', 'api', 'repos/' + env.GITHUB_REPOSITORY + '/actions/' + path));
const read = (dir, file) => readFileSync(join(dir, file), 'utf8');
const json = (dir, file) => JSON.parse(read(dir, file));
const hash = (raw) => createHash('sha256').update(raw).digest('hex');
const lines = (raw) =>
  raw
    .trim()
    .split(/\r?\n/)
    .map((s) => JSON.parse(s));
const producers = {
  continuity: ['sic-continuity.yml', '730a955f9805c8c5508b4b2094df9df479969f17'],
  strict: ['sic-strict-replays.yml', '8e706f00667217422e786d7e777a5f5d93cbedf1'],
  audit: ['sic-rs05i.yml', '99d08ebda4453b8c51c9b9de994ebb7b5cea2a2a'],
};
const historical = 'docs/architecture/sic-v8-level6-campaign-7bb9f152.json';
const reference = 'docs/architecture/sic-replay-reference-levels-20261126.json';
export const targets = {
  CGWL: 6,
  DC22: 6,
  ETAG: 6,
  GRAV: 6,
  LF52: 10,
  SK48: 8,
  SNAR: 6,
  SPOR: 6,
  WA30: 9,
  WEAV: 6,
  SS08: 8,
  SS09: 8,
};
const helper = 'scripts/sic-replay-reuse.mjs';
const auditRoot = 'docs/diagnostics/sic-raisonnement-symbolique/rs05i';

export function compatible(sha, kind, head = 'HEAD') {
  assert.match(sha, /^[a-f0-9]{40}$/);
  const [file, legacy] = producers[kind],
    workflow = '.github/workflows/' + file;
  // Pin the last pre-reuse producers. All future producers must use the
  // current workflow and the current reader. Ignore reports, never game code.
  const old = git('rev-parse', sha + ':' + workflow);
  const current = git('rev-parse', head + ':' + workflow);
  const migrated = {
    continuity: 'ec38106a596786830dfd75fc8a18a86edfacf850',
    strict: '4b754aabd8fae0e8bdf9eb42d8d6eed242d78514',
    audit: legacy,
  };
  if (old === legacy && current !== migrated[kind]) return false;
  if (
    old !== legacy &&
    (old !== git('rev-parse', head + ':' + workflow) ||
      git('rev-parse', sha + ':' + helper) !== git('rev-parse', head + ':' + helper))
  )
    return false;
  const changes = git(
    'diff',
    '--name-only',
    '--no-renames',
    sha,
    head,
    '--',
    '.',
    ':(exclude)docs/diagnostics/**',
    ':(exclude).github/workflows/**',
    ':(exclude)' + helper,
    ':(exclude)tests/**',
    ':(exclude)README.md',
  );
  if (changes) return false;
  return (
    kind !== 'audit' ||
    !git(
      'diff',
      '--name-only',
      sha,
      head,
      '--',
      auditRoot + '/audit.mjs',
      auditRoot + '/campaign.mjs',
      'docs/diagnostics/sic-raisonnement-symbolique/rs05b',
    )
  );
}

function candidates(kind) {
  const [file] = producers[kind];
  const history = api('workflows/' + file + '/runs?status=success&per_page=6').workflow_runs;
  for (const run of history) {
    if (
      run.head_repository?.full_name !== env.GITHUB_REPOSITORY ||
      run.repository?.full_name !== env.GITHUB_REPOSITORY ||
      run.path !== '.github/workflows/' + file ||
      run.conclusion !== 'success' ||
      String(run.id) === env.GITHUB_RUN_ID
    )
      continue;
    try {
      const files = api('runs/' + run.id + '/artifacts?per_page=100').artifacts.filter((a) => !a.expired);
      const pattern =
        kind === 'continuity' ? /^sic-continuity-([a-f0-9]{40})-/ : /^sic-strict-([a-f0-9]{40})$/;
      const sha =
        kind === 'audit' ? run.head_sha : files.map((a) => a.name.match(pattern)?.[1]).find(Boolean);
      if (!sha || !files.length || !/^[0-9a-f]{40}$/.test(sha)) continue;
      try {
        git('cat-file', '-e', sha + '^{commit}');
      } catch {
        git('fetch', '--no-tags', '--depth=1', '--filter=blob:none', 'origin', sha);
      }
      if (
        sha !== run.head_sha &&
        (run.event !== 'pull_request' ||
          git('cat-file', '-p', sha)
            .split('\n')
            .filter((l) => l.startsWith('parent '))[1] !==
            'parent ' + run.head_sha)
      )
        continue;
      if (!compatible(sha, kind)) continue;
      const names = files.map((a) => a.name);
      return { kind, sha, id: run.id, names };
    } catch (e) {
      console.log('Ignoring unavailable run', run.id, e.message.split('\n')[0]);
    }
  }
}

export function validateStrict(r, code, actor = false) {
  const target = targets[code];
  assert.ok(target && r.code === code && r.mode === 'sic' && r.parallelWorkers === 1);
  assert.equal(r.relations?.mode, 'active');
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.levels, target);
  assert.equal(r.target, target);
  assert.equal(r.actions, r.authority);
  assert.equal(r.levelStats.length, target);
  assert.equal(
    r.actions,
    r.levelStats.reduce((n, l) => n + l.actions, 0),
  );
  if (!actor) {
    assert.deepEqual(r.recoveries, { reset: 0, undo: 0 });
    assert.equal(r.levelStats.at(-1).acquiredRecords, r.actions);
  }
  const budgets = replayCampaignBudgets(
    code,
    target,
    historicalReplayReferences(json('.', historical)),
    json('.', reference),
  );
  r.levelStats.forEach((l, i) => {
    assert.deepEqual(l.budget, budgets[i]);
    assert.equal(l.level, i + 1);
    assert.equal(l.won, true);
    assert.ok(Number.isSafeInteger(l.actions) && l.actions >= 0 && l.actions <= l.budget.actions);
    const ms = actor ? l.activeMs : l.scoredMs;
    assert.ok(Number.isFinite(ms) && ms >= 0 && ms <= l.budget.activeTimeMs);
  });
}

export function verifyCohort(source, request, manifest, raw) {
  const { name, cohort, end, cap } = request;
  const codes = cohort
    .replace(/^source:/, '')
    .split(',')
    .sort();
  const { reusedFrom, ...binding } = manifest;
  assert.deepEqual(binding, {
    schema: 'sic.continuity-ci.v1',
    sha: source.sha,
    runId: String(source.id),
    name,
    cohort,
    codes,
    start: 1,
    end,
    cap,
    solver: 'sic',
    parallelWorkers: 1,
    file: name + '.jsonl',
    sha256: hash(raw),
  });
  const rows = lines(raw);
  assert.deepEqual(rows.map((r) => r.code).sort(), codes);
  for (const r of rows)
    assert.ok(
      r.start === 1 &&
        r.initialCompleted === 0 &&
        r.finish === end &&
        r.cap === cap &&
        r.parallelWorkers === 1 &&
        r.solver === 'sic' &&
        r.relationMode === 'active',
    );
  return rows;
}

function artifact(source, mode, key) {
  if (source.kind === 'audit') {
    const lots = json('docs/diagnostics/sic-raisonnement-symbolique/rs05b', 'lots.json');
    const lot = lots.find((l) => l.codes.split(',').includes(key));
    return lot && 'rs05b-' + lot.label;
  }
  if (mode === 'cohort') return 'sic-continuity-' + source.sha + '-' + key;
  if (mode === 'actor') return 'observed-actor-' + source.sha + '-' + key;
  return 'sic-strict-' + source.sha;
}

export async function restore(source, mode, key, dir, output, request) {
  const { sha, kind, id } = source;
  mkdirSync(output, { recursive: true });
  if (mode === 'cohort') {
    assert.equal(kind, 'continuity');
    const raw = read(dir, key + '.jsonl');
    const rows = verifyCohort(source, request, json(dir, key + '.manifest.json'), raw);
    const { checkRun } = await import('./verify-sic-continuity.mjs');
    rows.forEach((row) => checkRun(row));
    writeFileSync(join(output, key + '.jsonl'), raw);
  } else {
    const actor = mode === 'actor';
    assert.ok(kind === 'audit' || kind === (actor ? 'continuity' : 'strict'));
    let row;
    if (kind === 'continuity') row = json(dir, 'result.jsonl');
    else {
      assert.equal(read(dir, 'source.sha').trim(), sha);
      const raw = read(dir, 'strict.jsonl');
      if (kind === 'strict') {
        const manifest = json(dir, 'manifest.json');
        assert.equal(manifest.schema, 'sic.strict-qualified.v1');
        assert.equal(manifest.sha, sha);
        assert.equal(manifest.runId, String(id));
        assert.equal(manifest.sha256, hash(raw));
      }
      const matches = lines(raw).filter((r) => r.code === key);
      assert.equal(matches.length, 1);
      row = matches[0];
    }
    validateStrict(row, key, actor);
    const out = actor ? 'result.jsonl' : 'strict.jsonl';
    if (!actor)
      writeFileSync(
        join(output, out + '.levels'),
        row.levelStats.map((level) => JSON.stringify({ code: key, level })).join('\n') + '\n',
      );
    writeFileSync(join(output, out), JSON.stringify(row) + '\n');
  }
}

// Run the original contracts on pre-existing, independently bound evidence
// before provisioning *any* replay job. The final workflow gate then reads
// the usual files. A miss falls through to the per-game path.
export async function materialize(profile, root, sha, runId, attempt, lookup = openReceipt) {
  assert.ok(['continuity', 'strict'].includes(profile));
  assert.match(sha, /^[a-f0-9]{40}$/);
  assert.match(String(attempt), /^[1-9]\d*$/);
  const direct = Object.keys(targets).filter(
    (code) => ['SS08', 'SS09'].includes(code) === (profile === 'continuity'),
  );
  const plans = [],
    missing = [];
  function save(dir, file, contents) {
    plans.push([dir, file, contents]);
  }
  const summary = [];
  const record = (code, n, origin) =>
    summary.push({ code, commands: n, source: origin.sha, run: origin.id ?? 'local', file: origin.name });
  for (const code of direct) {
    const saved = lookup(code);
    if (!saved) {
      missing.push(code);
      continue;
    }
    const { run, origin } = saved;
    const actor = profile === 'continuity';
    validateStrict(run, code, actor);
    const dir = actor
      ? join(root, 'actors', code)
      : join(root, 'parts', 'sic-strict-part-' + sha + '-' + code + '-attempt-' + attempt);
    save(dir, actor ? 'result.jsonl' : 'strict.jsonl', JSON.stringify(run) + '\n');
    save(dir, 'origin.json', JSON.stringify(origin) + '\n');
    if (!actor) {
      save(
        dir,
        'strict.jsonl.levels',
        run.levelStats.map((level) => JSON.stringify({ code, level }) + '\n').join(''),
      );
      save(dir, 'source.sha', sha + '\n');
    }
    record(code, run.actions, origin);
  }
  if (profile === 'continuity') {
    const { continuityCohorts, checkRun } = await import('./verify-sic-continuity.mjs');
    for (const request of continuityCohorts()) {
      const { name, cohort, end, cap } = request;
      const codes = cohort
        .replace(/^source:/, '')
        .split(',')
        .sort();
      const rows = [],
        origins = {};
      for (const code of codes) {
        const saved = lookup(code);
        if (!saved?.physical) {
          missing.push(code);
          continue;
        }
        const row = readCohort(code, end, cap, saved);
        checkRun(row);
        rows.push(row);
        origins[code] = { active: saved.origin, physical: saved.physicalOrigin };
        record(code, row.issued, saved.origin);
      }
      if (rows.length !== codes.length) continue;
      const raw = rows.map((r) => JSON.stringify(r) + '\n').join('');
      const manifest = {
        schema: 'sic.continuity-ci.v1',
        sha,
        runId: String(runId),
        ...request,
        codes,
        start: 1,
        solver: 'sic',
        parallelWorkers: 1,
        file: name + '.jsonl',
        sha256: hash(raw),
        reusedFrom: { evidence: origins },
      };
      verifyCohort({ sha, id: runId }, request, manifest, raw);
      save(join(root, 'continuity'), manifest.file, raw);
      save(join(root, 'continuity'), name + '.manifest.json', JSON.stringify(manifest, null, 2) + '\n');
    }
  }
  if (!missing.length) {
    for (const [dir, file, contents] of plans) {
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, file), contents);
    }
  }
  return { complete: !missing.length, missing, summary };
}
async function prepared(mode, key, output, request) {
  const actor = mode === 'actor';
  if (mode === 'cohort') {
    const { checkRun } = await import('./verify-sic-continuity.mjs');
    const rows = [],
      pending = [],
      origins = {};
    for (const code of request.cohort.replace(/^source:/, '').split(',')) {
      const saved = openReceipt(code);
      if (!saved?.physical) {
        pending.push(code);
        continue;
      }
      const row = readCohort(code, request.end, request.cap, saved);
      checkRun(row);
      rows.push(row);
      origins[code] = { active: saved.origin, physical: saved.physicalOrigin };
    }
    if (!rows.length) return;
    mkdirSync(output, { recursive: true });
    writeFileSync(join(output, key + '.jsonl'), rows.map((r) => JSON.stringify(r) + '\n').join(''));
    appendFileSync(env.GITHUB_ENV, 'REUSE_SIC_ORIGIN=' + JSON.stringify({ evidence: origins }) + '\n');
    if (pending.length)
      appendFileSync(
        env.GITHUB_ENV,
        'SIC_MISSING_COHORT=' +
          (request.cohort.startsWith('source:') ? 'source:' : '') +
          pending.join(',') +
          '\n',
      );
    return { hit: !pending.length, codes: Object.keys(origins) };
  }
  const saved = openReceipt(key);
  if (!saved) return;
  const { run, origin } = saved;
  validateStrict(run, key, actor);
  mkdirSync(output, { recursive: true });
  writeFileSync(join(output, actor ? 'result.jsonl' : 'strict.jsonl'), JSON.stringify(run) + '\n');
  writeFileSync(join(output, 'origin.json'), JSON.stringify(origin) + '\n');
  if (!actor)
    writeFileSync(
      join(output, 'strict.jsonl.levels'),
      run.levelStats.map((level) => JSON.stringify({ code: key, level }) + '\n').join(''),
    );
  return { hit: true, codes: [key] };
}

async function main() {
  const [mode, output] = process.argv.slice(2);
  const result = (name, val) => appendFileSync(env.GITHUB_OUTPUT, name + '=' + val + '\n');
  assert.equal(git('rev-parse', 'HEAD'), env.GITHUB_SHA);
  if (mode === 'find') {
    const batch = await materialize(
      output,
      'verified',
      env.GITHUB_SHA,
      env.GITHUB_RUN_ID,
      env.GITHUB_RUN_ATTEMPT,
    );
    console.log(
      'GSR',
      output,
      'compatible',
      batch.summary.map((r) => r.code).join(','),
      'missing',
      batch.missing,
    );
    result('complete', String(batch.complete));
    appendFileSync(
      env.GITHUB_STEP_SUMMARY,
      [
        '### GSR · ' + output,
        batch.summary.length + ' compatible games · ' + batch.missing.length + ' missing',
        '',
        '| Game | Commands | Source | Evidence |',
        '|---|---:|---|---|',
        ...batch.summary.map(
          (s) =>
            '| ' +
            s.code +
            ' | ' +
            s.commands +
            ' | ' +
            s.source.slice(0, 12) +
            ' | ' +
            s.run +
            ' · ' +
            s.file +
            ' |',
        ),
        '',
      ].join('\n'),
    );
    const plan = {};
    if (!batch.complete) {
      for (const kind of [output, 'audit']) {
        try {
          plan[kind] = candidates(kind);
        } catch (e) {
          console.log('No reusable evidence:', e.message.split('\n')[0]);
        }
      }
    }
    result('plan', JSON.stringify(plan));
    return;
  }
  const key = mode === 'actor' ? env.GAME : mode === 'cohort' ? env.COHORT_NAME : env.SIC_REPLAY_GAME;
  const plan = JSON.parse(env.SIC_HISTORY || '{}');
  const request = { name: key, cohort: env.COHORT, end: Number(env.LAST_LEVEL), cap: Number(env.ACTION_CAP) };
  const reused = await prepared(mode, key, output, request);
  if (reused) {
    result('hit', String(reused.hit));
    const message = 'GSR · verified active receipts · ' + reused.codes.join(',');
    console.log(message);
    appendFileSync(env.GITHUB_STEP_SUMMARY, message + '\n');
    return;
  }
  {
    for (const source of [
      plan[mode === 'strict' ? 'strict' : 'continuity'],
      mode === 'cohort' ? null : plan.audit,
    ]) {
      if (!source) continue;
      try {
        const name = artifact(source, mode, key);
        if (!name || !source.names.includes(name)) continue;
        const dir = mkdtempSync(join(tmpdir(), 'sic-validated-'));
        command('gh', 'run', 'download', String(source.id), '-n', name, '-D', dir);
        await restore(source, mode, key, dir, output, request);
      } catch (e) {
        console.log('Replaying ' + key + ' after evidence check:', e.message.split('\n')[0]);
        continue;
      }
      {
        const name = artifact(source, mode, key);
        const origin = JSON.stringify({ sha: source.sha, id: source.id, name });
        if (mode === 'cohort') appendFileSync(env.GITHUB_ENV, 'REUSE_SIC_ORIGIN=' + origin + '\n');
        else writeFileSync(join(output, 'origin.json'), origin + '\n');
        const msg = 'SIC ' + key + ' reused from ' + source.sha + ' · run ' + source.id + ' · ' + name;
        console.log(msg);
        appendFileSync(env.GITHUB_STEP_SUMMARY, msg + '\n');
        result('hit', 'true');
        return;
      }
    }
  }
  result('hit', 'false');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
