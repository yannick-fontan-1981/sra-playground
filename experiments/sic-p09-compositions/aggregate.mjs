import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join, resolve, basename, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';
import { auditNovelty } from './novelty.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
async function reportsUnder(path) {
  const files = [];
  for (const item of await readdir(path, { withFileTypes: true })) {
    if (item.isDirectory()) files.push(...await reportsUnder(join(path, item.name)));
    else if (item.name === 'report.json') files.push(join(path, item.name));
  }
  return files.sort();
}
const canonicalEpisode = episode => ({ solved: episode.solved, commands: episode.commands,
  gameTicks: episode.gameTicks, searchStates: episode.searchStates, confirmations: episode.confirmations,
  continuedCommands: episode.continuedCommands, maxOwnersInPlan: episode.maxOwnersInPlan,
  trace: episode.trace.map(row => ({ level: row.level, gameTick: row.gameTick, elapsed: row.elapsed,
    command: row.command, owner: row.owner, effect: row.effect, before: row.before, after: row.after,
    animationFacts: row.animationFacts, actionIndex: row.ticket.actionIndex })),
  plans: episode.plans.map(plan => ({ family: plan.family, actions: plan.actions, effects: plan.effects })) });

export async function aggregate(directory, { output, expectedSha = process.env.GITHUB_SHA } = {}) {
  const groups = { cycle1: [], cycle2: [], 'cycle1-replay': [] };
  const rows = { cycle1: [], cycle2: [], 'cycle1-replay': [] }, fragments = [];
  for (const path of await reportsUnder(directory)) {
    const stage = basename(dirname(path));
    assert.ok(Object.hasOwn(groups, stage), `Unexpected campaign stage ${stage}`);
    const report = JSON.parse(await readFile(path, 'utf8'));
    if (expectedSha) assert.equal(report.source.commit, expectedSha, 'Every runner must evaluate the same commit.');
    const compressed = await readFile(join(dirname(path), report.receipts.file));
    assert.equal(hash(compressed), report.receipts.sha256);
    const records = gunzipSync(compressed).toString().trim().split('\n').map(JSON.parse);
    assert.equal(records.length, report.total.cases);
    assert.equal(report.total.audits, report.total.cases);
    assert.equal(report.total.publicPolicies, report.total.cases);
    for (const record of records) {
      assert.ok(record.audit.frozen.valid && record.audit.candidate.valid);
      assert.ok(record.publicCertificate.publicPolicyVerified);
      assert.deepEqual(record.frozen.limits, record.candidate.limits);
      assert.ok(record.candidate.commands <= record.candidate.limits.commands);
      assert.ok(record.candidate.searchStates <= record.candidate.limits.states);
      if (stage !== 'cycle1-replay' && record.candidate.solved && !record.frozen.solved) assert.ok(record.ablation?.verified);
    }
    groups[stage].push(report); rows[stage].push(...records);
    fragments.push({ stage, family: Object.keys(report.families)[0], sha: report.source.commit,
      sourceDigest: report.source.digest, receiptsSha256: report.receipts.sha256 });
  }
  for (const stage of Object.keys(groups)) {
    assert.equal(groups[stage].length, 6, `${stage} must contain exactly six family fragments.`);
    assert.equal(rows[stage].length, 60);
    assert.equal(new Set(rows[stage].map(row => row.id)).size, 60);
    assert.equal(new Set(rows[stage].map(row => row.signature)).size, 60);
    assert.equal(new Set(rows[stage].map(row => row.family)).size, 6);
  }
  assert.equal(new Set([...rows.cycle1, ...rows.cycle2].map(row => row.signature)).size, 120);
  assert.equal(new Set(fragments.map(row => row.sha)).size, 1);
  assert.equal(new Set(fragments.map(row => row.sourceDigest)).size, 1);
  const replay = new Map(rows['cycle1-replay'].map(row => [row.id, row]));
  let successfulReplay = 0;
  for (const row of rows.cycle1) {
    const later = replay.get(row.id);
    for (const arm of ['frozen', 'candidate']) assert.deepEqual(canonicalEpisode(later[arm]), canonicalEpisode(row[arm]),
      `${row.id}: the same frozen code must reproduce every actual decision in ${arm}.`);
    if (row.candidate.solved) { assert.ok(later.candidate.solved); successfulReplay++; }
  }
  const sum = reports => Object.fromEntries(Object.keys(reports[0].total).map(key =>
    [key, reports.reduce((total, report) => total + report.total[key], 0)]));
  const summarize = stage => ({ total: sum(groups[stage]), families: Object.assign({}, ...groups[stage].map(report => report.families)),
    maxCommands: Math.max(...groups[stage].map(report => report.maxCommands)),
    maxStates: Math.max(...groups[stage].map(report => report.maxStates)),
    failures: groups[stage].flatMap(report => report.failures) });
  const combined = [...rows.cycle1, ...rows.cycle2];
  const report = { schema: 'sic-p09-qualified-v1', sha: fragments[0].sha,
    source: groups.cycle1[0].source, base: groups.cycle1[0].base,
    seeds: { cycle1: 26112809, cycle2: 26112909 }, budgets: { commands: 96, states: 12_000, ticks: 160 },
    cycle1: summarize('cycle1'), cycle2: summarize('cycle2'), replay: summarize('cycle1-replay'),
    regression: { cases: 60, successfulReplay, commandForCommandEqual: true, failures: [] },
    firstGain: rows.cycle1.find(row => row.candidate.solved && !row.frozen.solved)?.firstDifference ?? null,
    novelty: auditNovelty(combined), fragments,
    qualification: { kind: 'constructed_native_two_levels', strictPack: false,
      p05: 'Controlled public trial and stationary countertrial are executed and charged at level one.',
      otherEffects: 'Complete public local inscriptions; no hidden-mechanic learning claim.',
      reserved: 'SS09–SS25 and independent operator data not consumed.' } };
  if (output) {
    await mkdir(output, { recursive: true });
    for (const stage of Object.keys(rows)) {
      const bytes = gzipSync(Buffer.from(rows[stage].sort((a, b) => a.id.localeCompare(b.id)).map(row => JSON.stringify(row)).join('\n') + '\n'), { level: 9 });
      await writeFile(join(output, `${stage}-receipts.jsonl.gz`), bytes);
      report[stage === 'cycle1-replay' ? 'replay' : stage].receipts = { file: `${stage}-receipts.jsonl.gz`, sha256: hash(bytes), bytes: bytes.length };
    }
    await writeFile(join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  }
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const report = await aggregate(args[0], { output: args.includes('--out') ? args[args.indexOf('--out') + 1] : undefined });
  console.log(JSON.stringify({ sha: report.sha, cycle1: report.cycle1.total, cycle2: report.cycle2.total,
    replay: report.regression, novelty: report.novelty.measured }));
}
