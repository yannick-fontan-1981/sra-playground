/** Build reproducible, complete per-game and per-variant indexes from verified lot extractions.
 * node scripts/sic-choice-rationale-campaign-index.mjs EXTRACTED SOURCE_SHA RUN_ID
 * This preserves the frozen campaign verdict; it never qualifies a new variant.
 */
import assert from 'node:assert/strict';
import { createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { createGunzip, createGzip } from 'node:zlib';
import { artifactDigest } from './sic-choice-rationale-artifact.mjs';

const channels = ['reason', 'expectation', 'result'];
const categories = ['composed_qualified', 'prewritten', 'absent'];
const newCounts = () => ({ actions: 0, recoveries: 0, displayedReasons: 0, campaignQualifiedReasons: 0,
  fields: Object.fromEntries(channels.map(channel => [channel,
    Object.fromEntries([...categories, 'structured_qualification_pending'].map(key => [key, 0]))])) });
const atomicJson = (path, value) => {
  writeFileSync(path + '.part', JSON.stringify(value, null, 2) + '\n');
  renameSync(path + '.part', path);
};
function sumCounts(target, source) {
  for (const key of ['actions', 'recoveries', 'displayedReasons', 'campaignQualifiedReasons']) target[key] += source[key];
  for (const channel of channels) for (const key of [...categories, 'structured_qualification_pending']) {
    target.fields[channel][key] += source.fields[channel][key];
  }
}
export function indexRowCounts(counts, row) {
  assert.ok(['action', 'recovery'].includes(row.kind), 'Only executed operations belong in the index');
  counts[row.kind === 'action' ? 'actions' : 'recoveries']++;
  counts.displayedReasons += Number(Boolean(row.fields.reason.structured));
  counts.campaignQualifiedReasons += Number(row.audit?.qualified === true);
  for (const channel of channels) {
    const field = row.fields[channel];
    assert.ok(categories.includes(field.category), `Unknown ${channel} display category`);
    assert.ok(field.category !== 'prewritten' || field.legacy?.trim(), 'Prewritten requires retained wording');
    assert.ok(field.category !== 'composed_qualified' || field.structured?.trim(), 'Composed requires structured wording');
    assert.ok(field.category !== 'absent' || field.displayText === 'Structured choice rationale unavailable', 'Absence label must remain explicit');
    counts.fields[channel][field.category]++;
    counts.fields[channel].structured_qualification_pending += Number(field.structuredQualificationPending);
  }
}

export async function buildCampaignIndexes(output, sourceSha, runId) {
  assert.match(sourceSha, /^[0-9a-f]{40}$/);
  assert.ok(Number.isSafeInteger(runId) && runId > 0);
  const marker = join(output, 'indexes-complete.json');
  if (existsSync(marker)) renameSync(marker, marker + '.previous');
  const directories = readdirSync(output).filter(name => /^lot-\d\d$/.test(name) && existsSync(join(output, name, 'complete.json'))).sort();
  const totals = newCounts(), perGame = {}, variants = new Map(), lots = [];
  mkdirSync(join(output, 'by-game'), { recursive: true });
  for (const name of directories) {
    const directory = join(output, name), lot = JSON.parse(readFileSync(join(directory, 'complete.json'), 'utf8'));
    assert.equal(lot.sourceSha, sourceSha);
    assert.equal(lot.memberReceiptsVerified, true);
    for (const [member, expected] of Object.entries(lot.members)) {
      assert.deepEqual(await artifactDigest(join(directory, member)), expected, `${name}/${member} extraction digest`);
    }
    const streams = new Map(), actualCounts = newCounts(), actualByGame = {};
    for (const game of Object.keys(lot.byGame)) {
      assert.ok(!perGame[game], `Duplicate game ${game}`);
      actualByGame[game] = newCounts();
      const path = join(output, 'by-game', `${game}.jsonl.gz`), gzip = createGzip({ level: 6 });
      const completed = pipeline(gzip, createWriteStream(path + '.part')); completed.catch(() => {});
      streams.set(game, { path, gzip, completed });
    }
    const uncompressed = createReadStream(join(directory, 'actions.jsonl.gz')).pipe(createGunzip());
    const lines = createInterface({ input: uncompressed, crlfDelay: Infinity });
    for await (const line of lines) {
      const row = JSON.parse(line);
      assert.equal(row.sourceSha, sourceSha);
      assert.ok(streams.has(row.game), `${row.game}: operation outside lot`);
      indexRowCounts(actualCounts, row); indexRowCounts(actualByGame[row.game], row);
      const stream = streams.get(row.game).gzip;
      if (!stream.write(line + '\n')) await once(stream, 'drain');
    }
    assert.deepEqual(actualCounts, lot.counts, `${name}: operation totals`);
    assert.deepEqual(actualByGame, lot.byGame, `${name}: per-game operation totals`);
    for (const [game, stream] of streams) {
      stream.gzip.end(); await stream.completed;
      renameSync(stream.path + '.part', stream.path);
      perGame[game] = { lot: lot.label, ...actualByGame[game], index: {
        path: `by-game/${game}.jsonl.gz`, rows: actualByGame[game].actions + actualByGame[game].recoveries,
        ...await artifactDigest(stream.path),
      } };
    }
    sumCounts(totals, actualCounts);
    const variantReport = JSON.parse(readFileSync(join(directory, 'variants.json'), 'utf8'));
    assert.equal(variantReport.sourceSha, sourceSha);
    assert.equal(variantReport.variants.reduce((sum, variant) => sum + variant.count, 0), actualCounts.actions + actualCounts.recoveries);
    for (const variant of variantReport.variants) {
      const key = `${variant.criterion ?? ''}:${variant.clauseShapeSha256 ?? ''}`;
      if (!variants.has(key)) variants.set(key, { criterion: variant.criterion, clauseShapeSha256: variant.clauseShapeSha256,
        count: 0, campaignQualified: 0, games: {}, examples: [] });
      const combined = variants.get(key);
      combined.count += variant.count; combined.campaignQualified += variant.campaignQualified;
      Object.assign(combined.games, variant.games);
      combined.examples.push(...variant.examples.map(({ game, level, sequence, kind, locations }) => ({
        game, level, sequence, kind, locations, source: `${name}/variants.json`,
      })));
    }
    lots.push(lot.label);
  }
  const counts = Object.fromEntries(Object.entries(totals).filter(([key]) => key !== 'fields'));
  const groups = [...variants.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, value]) => value);
  const index = { sourceSha, runId, lots: lots.length, games: Object.keys(perGame).length, counts, fields: totals.fields,
    perGame: Object.fromEntries(Object.entries(perGame).sort(([a], [b]) => a.localeCompare(b))),
    variantShapes: groups.length, structuredVariantShapes: groups.filter(group => group.criterion && group.clauseShapeSha256).length,
    missingChoiceGroups: groups.filter(group => !group.criterion || !group.clauseShapeSha256).length,
    qualificationBasis: 'Frozen campaign Why audit verdicts only; clause shapes group observations, never qualify them. Expectation/result have no independent semantic admission.',
  };
  atomicJson(join(output, 'all-games-index.json'), index);
  atomicJson(join(output, 'all-variants-index.json'), { sourceSha, runId, counts, variants: groups });
  atomicJson(marker, { sourceSha, runId, lots, complete: lots.length === 26 && index.games === 109,
    generatedAt: new Date().toISOString(), indexScript: await artifactDigest(fileURLToPath(import.meta.url)),
    members: Object.fromEntries(await Promise.all(['all-games-index.json', 'all-variants-index.json'].map(async name =>
      [name, await artifactDigest(join(output, name))]))) });
  return index;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [output, sourceSha, runId] = process.argv.slice(2);
  if (!output || !sourceSha || !runId) throw new Error('Expected extraction output, source SHA and run ID.');
  const result = await buildCampaignIndexes(resolve(output), sourceSha, Number(runId));
  console.log(JSON.stringify({ ...result, perGame: undefined }, null, 2));
}
