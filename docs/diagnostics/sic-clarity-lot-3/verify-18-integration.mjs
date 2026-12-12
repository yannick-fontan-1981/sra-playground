// Rebuild both trajectories from their native audit and check the installed catalogue.
// Only the selected actions are sent to Chromium. No additional game is started.
import assert from 'node:assert/strict';
import { expectedImages as countImages } from './image-count-22.mjs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { readFieldReviews } from '../../../scripts/sic-exact-field-catalogue.mjs';
import { createProjection } from '../../../scripts/build-sic-exact-field-reviews.mjs';
import { readAuditJournal } from '../../../scripts/sic-choice-rationale-audit.mjs';

const out = resolve(process.argv[2]), projection = join(out, 'projection');
const file = name => join(projection, name);
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const local = name => read(new URL(name, import.meta.url));
const hash = value => createHash('sha256').update(value).digest('hex');
const registry = 'src/sic/exact-field-reviews.json';
const source = read(join(out, 'report.json'));
const request = local('replay-request.json');
const games = ['SS01', 'SS05'];
const fields = { Why: 'reason', Check: 'expectation', Observed: 'result' };
const counts = { SS01: [36,32,42,79,61,116,37,41], SS05: [36,65,51,87,31,26,59,38] };
const previous = local('series-17-review.json');
const rounds = [[...previous.decisions, { ...previous.witness, approved: ['Check', 'Observed'] }],
  local('series-18-review.json').decisions];
assert.ok(['series-18', 'series-19', 'series-20', 'series-21', 'series-22', 'series-23', 'series-24','series-25'].includes(request.series));
const series = Number(request.series.slice('series-'.length));
const revision = series >= 19;
if (revision) {
  assert.equal(request.phase, 'strict');
  rounds.push(local('series-19-review.json').decisions);
  for (let i=20; i<=series; i++) rounds.push(local('series-'+i+'-review.json').decisions);
}
const address = (game, sequence) => game + '-' + sequence;
const sampleId = sample => address(sample.game, sample.sequence);
const targets = { SS01: [37,41,56,376,434,438,439,440], SS05: [90,139,140] };
const reviewed = new Map();
assert.equal(source.series, request.series);
assert.equal(source.verified, true);
assert.equal(source.sourceSha, execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim());
assert.deepEqual(source.games.map(g => g.code), games);
assert.deepEqual(source.witnessGames, []);
for (const game of games) {
  assert.ok(request.priorityActions[game].length);
  targets[game] = [...new Set([...targets[game], ...request.priorityActions[game]])].sort((a,b) => a-b);
}
for (const [idx, rows] of rounds.entries()) {
  const seen = new Set();
  for (const row of rows) {
    const key = address(row.game, row.action);
    assert.ok(games.includes(row.game) && Number.isInteger(row.action) && !seen.has(key), key);
    seen.add(key);
    if (idx >= 3) {
      const prior = reviewed.get(key);
      assert.ok(prior, key + ' outside previous trajectory');
      assert.equal(row.level, prior.level);
      for (const name of ['beforeSha256','afterSha256']) assert.equal(row.proof[name], prior.proof[name]);
    }
    assert.deepEqual([...new Set(row.approved)], row.approved);
    assert.ok(row.approved.every(label => Object.hasOwn(fields, label)), key);
    for (const label of reviewed.get(key)?.approved ?? [])
      assert.ok(row.approved.includes(label), key + ' dropped an earlier ' + label);
    reviewed.set(key, row);
  }
  if (idx >= 2) assert.equal(seen.size, 837, 'full review required');
}
assert.ok(reviewed.get('SS01-376').approved.includes('Why'), 'missing reviewed Why at SS01 A376');
if (revision) {
  for (const [game, critical] of Object.entries({ SS01: [374,375,376,377], SS05: [359,388,390] }))
    for (const action of critical) assert.ok(targets[game].includes(action), game + action + ' browser witness');
  for (const [game, minimum] of [['SS01',400],['SS05',491]]) {
    const inherited = rounds[1].filter(r=>r.game===game).reduce((sum,r)=>sum+r.approved.length,0);
    assert.equal(inherited, minimum);
  }
}
if (series >= 25) {
  for (const [game, total] of [['SS01',1216], ['SS05',1099]])
    assert.equal(rounds[7].filter(r=>r.game===game).reduce((n,r)=>n+r.approved.length,0), total);
}
if (series >= 24) {
  for (const [game, total] of [['SS01',1210], ['SS05',1075]])
    assert.equal(rounds[6].filter(r=>r.game===game).reduce((n,r)=>n+r.approved.length,0), total);
}
if (series >= 23) {
  for (const [game, total] of [['SS01',1201], ['SS05',1061]])
    assert.equal(rounds[5].filter(r=>r.game===game).reduce((n,r)=>n+r.approved.length,0), total);
}
if (series >= 22) {
  for (const [game, total] of [['SS01',1139], ['SS05',988]]) {
    const prior = rounds[4].filter(r=>r.game===game);
    assert.equal(prior.reduce((n,r)=>n+r.approved.length,0),total);
  }
}
if (series >= 21) {
  for (const [game, total] of [['SS01',1028], ['SS05',845]]) {
    const prior = rounds[3].filter(r=>r.game===game);
    assert.equal(prior.reduce((n,r)=>n+r.approved.length,0),total);
    const required = game === 'SS01'
      ? [...prior.filter(r=>/^\d+ pixels? changed/.test(r.text.Observed)).map(r=>r.action), 279,280]
      : [153,169,229,261,286,288,294];
    for (const n of required) assert.ok(targets[game].includes(n),address(game,n)+' missing browser witness');
  }
}
// S25 remains the authority for every vote, board, cited frame and legacy
// sentence. Check the joined wording separately, even for reserved candidates.
// An approved successor requires both the old registry token and the signed
// replacement. Run this on the replay AND on the browser verification pass.
const installedTokens = read(registry);
const projectedTokens = structuredClone(installedTokens);
const joined = [];
if (series === 25) {
  const replacements = read('src/sic/exact-field-lot5-revalidations.json');
  const changes = local('series-25-lot5-bindings.json');
  const seen = new Set();
  assert.equal(changes.fields.length,52);
  for (const item of changes.fields) {
    const {game,action,label,prior,successor,text,approved} = item;
    const key = address(game,action), field = fields[label], id = key+'/'+field;
    assert.ok(!seen.has(id) && field && reviewed.has(key),id);
    seen.add(id);
    const row = structuredClone(reviewed.get(key));
    assert.equal(row.approved.includes(label),approved,id+' vote');
    assert.equal(row.signatures[label],prior,id+' original signature');
    assert.equal(hash(row.text[label]),item.priorTextHash,id+' original text');
    assert.equal(row.sha256[label],item.priorTextHash,id+' editorial hash');
    assert.match(successor,/^[a-f0-9]{64}$/);
    assert.notEqual(text,row.legacy[label],id+' fallback');
    const token = installedTokens[game][field][action-1];
    if (approved) {
      assert.equal(token,prior,id+' original registry');
      assert.equal(replacements[prior],successor,id+' revalidation');
      projectedTokens[game][field][action-1]=successor;
      joined.push(item);
    } else {
      assert.ok(!token && !replacements[prior],id+' reserve');
    }
    row.text[label]=text;
    row.sha256[label]=hash(text);
    row.signatures[label]=successor;
    reviewed.set(key,row);
  }
  assert.equal(joined.length,27);
}
if (series >= 20) {
  for (const [game, minimum, missing] of [['SS01',710,26],['SS05',626,32]]) {
    // Reserved candidates never enter the exact registry. Check them too so
    // the editorial comparison and the scoring refer to the code under test.
    const measured = read(join(out, game + '-fields.json'));
    assert.equal(measured.length, counts[game].reduce((sum, n) => sum + n, 0));
    for (const [index, decision] of measured.entries()) {
      const id = address(game, index + 1), row = reviewed.get(id);
      assert.ok(row, id);
      for (const key of ['game','action','level','criterion','decisionRef','afterRef','links','legacy','text','sha256','signatures'])
        assert.deepEqual(decision[key], row[key], id + ' ' + key);
    }
    const prior = rounds[2].filter(r => r.game === game);
    assert.equal(prior.reduce((sum,r)=>sum+r.approved.length,0), minimum);
    const absent = prior.filter(r => !r.text.Check).map(r => r.action);
    assert.equal(absent.length, missing);
    const critical = game === 'SS01' ? [23,45,61,198,199,204,425,433] : [4,11,18,230,231,239,253,297,298,330];
    for (const n of [...absent, ...critical])
      assert.ok(targets[game].includes(n), address(game,n) + ' missing browser witness');
  }
}
const ids = games.flatMap(game => targets[game].map(n => address(game,n)));
const samplesFile = file('field-review-viewer.json');
if (process.argv[3] === '--check-browser') checkBrowser();
else project();

// Count the images actually supplied by the native observation.
// A white completion can explicitly preserve uncertainty about the contact.
function expectedImages(sample) {
  return countImages(sample, revision, series);
}

function project() {
  mkdirSync(projection, { recursive: true });
  // Keep a negative colour control even if every selected field has passed review.
  const controls = [38,39,40,42,375,377,378];
  const catalogue = readFieldReviews();
  for (const item of joined) {
    const {game,action,label,successor,text,priorTextHash} = item;
    const id = [game,action,fields[label]].join('/');
    const records = catalogue.records.get(id);
    assert.equal(records?.length,1,id);
    const [review] = records;
    assert.equal(review.lot,3,id);
    assert.equal(review.composedHash,priorTextHash,id+' S25');
    catalogue.records.set(id,[{...review,composedHash:hash(text),reviewedSignature:successor}]);
  }
  const data = createProjection(source.sourceSha, projection, {
    ...targets, SS01: [...new Set([...targets.SS01, ...controls])],
  }, catalogue);
  const transitions = new Set(), unchanged = new Set();
  for (const game of source.games) {
    const code = game.code;
    assert.equal(game.verified, true);
    assert.deepEqual(game.counts, counts[code]);
    let sequence = 0, previousReturn;
    for (const { event: row, error } of readAuditJournal(join(out, code, 'native.jsonl.audit.jsonl'))) {
      assert.ok(!error);
      if (row.kind !== 'action') continue;
      assert.equal(row.code, code);
      assert.equal(row.sequence, ++sequence);
      if (row.summary.completed && row.receipt.toLevel === row.receipt.fromLevel + 1
        && row.publicAfter.frames.length === 1 && row.publicAfter.levelsCompleted > row.publicBefore.levelsCompleted)
        transitions.add(address(code, row.sequence));
      if (series >= 23 && code === 'SS01' && [191,269,298].includes(sequence)) {
        const crop = row.summary.proof;
        assert.equal(crop?.label,'Unchanged board');
        assert.deepEqual(crop.before,row.publicBefore.frame);
        assert.deepEqual(crop.after,crop.before);
        assert.equal(row.receipt.frameCount,1);
        assert.deepEqual(row.publicAfter.frames,[row.publicBefore.frame]);
        assert.equal(row.receipt.publicResponse.commandsUnchanged,true);
      }
      if (revision && !row.summary.proof && row.publicBefore && row.publicAfter) {
        const { frames: prior, frameDurationsMs: priorTimes, ...before } = row.publicBefore;
        const { frames, frameDurationsMs: times, ...after } = row.publicAfter;
        // The input envelope can still contain the PREVIOUS command's
        // animation. Check its provenance before comparing the current turn.
        const identical = JSON.stringify(row.publicBefore) === JSON.stringify(row.publicAfter);
        if (identical || (series >= 21 && previousReturn &&
            JSON.stringify(previousReturn) === JSON.stringify(row.publicBefore))) {
          if (series >= 21) {
            assert.deepEqual(prior.at(-1), before.frame);
            if (priorTimes) assert.equal(priorTimes.length, prior.length);
            assert.deepEqual(before, after);
            assert.equal(row.receipt.frameCount, 1);
            assert.deepEqual(frames, [before.frame]);
            if (times) assert.equal(times.length, 1);
          }
          unchanged.add(address(code, row.sequence));
        }
      }
      previousReturn = row.publicAfter;
      data.ingest(row);
    }
    assert.equal(sequence, game.actions);
    data.flush(code);
  }
  const result = data.finish();
  assert.equal(result.totals.actions, 837);
  assert.deepEqual(result.totals.unavailable, { reason: 0, expectation: 0, result: 0 });
  const generated = read(file('field-reviews.json')), installed = projectedTokens;
  for (const code of games) assert.deepEqual(generated[code], installed[code], code + ' registry');
  // Check every approval against the live signature, including decisions outside the browser sample.
  const proofs = new Map(result.proof.map(p => [sampleId(p) + '/' + p.field, p]));
  assert.equal(proofs.size, result.proof.length);
  let approved = 0;
  for (const [key, row] of reviewed) {
    for (const [label, field] of Object.entries(fields)) {
      const id = key + '/' + field;
      const proof = proofs.get(id);
      if (!row.approved.includes(label)) {
        assert.ok(!proof, id + ' should remain reserved');
        continue;
      }
      assert.ok(proof, id + ' missing native proof');
      assert.equal(proof.level, row.level, id);
      assert.equal(proof.signature, row.signatures[label], id + ' signature');
      assert.equal(proof.composedSha256, hash(row.text[label]), id + ' text');
      if (row.sha256) assert.equal(proof.composedSha256, row.sha256[label], id + ' editorial digest');
      if (row.legacy) assert.equal(proof.legacySha256, hash(row.legacy[label] ?? ''), id + ' inherited text');
      approved++;
    }
  }
  assert.equal(approved, proofs.size, 'unexpected exact approvals');
  for (const game of games) {
    assert.deepEqual(result.summaries[game].matched, result.summaries[game].qualified,
      game + ' colour must come from a retained exact approval');
  }
  const projected = read(samplesFile), all = projected.cases;
  const selected = all.filter(sample => ids.includes(sampleId(sample)));
  assert.deepEqual(selected.map(sampleId), ids);
  const hasOrange = sample => Object.values(sample.expected).some(p => p.status === 'prewritten');
  if (!selected.some(hasOrange)) {
    const control = all.find(hasOrange);
    assert.ok(control, 'no orange control available');
    selected.push(control);
  }
  for (const sample of selected) {
    const key = sampleId(sample), row = reviewed.get(key);
    if (expectedImages(sample) === 1) assert.ok(unchanged.has(key), key + ' missing unchanged observation');
    if (expectedImages(sample) === 2) assert.ok(transitions.has(key), key + ' missing transition');
    if (!row) {
      for (const field of Object.values(fields))
        assert.equal(sample.expected[field].status, 'prewritten', key + '/' + field);
      continue;
    }
    for (const [label, field] of Object.entries(fields)) {
      const expected = sample.expected[field], admitted = row.approved.includes(label);
      assert.equal(expected.status, admitted ? 'composed_qualified' : 'prewritten', key + '/' + field);
      if (admitted) assert.equal(expected.text, row.text[label], key + '/' + field);
      else if (row.legacy) assert.equal(expected.text, row.legacy[label], key + '/' + field);
    }
  }
  writeFileSync(samplesFile, JSON.stringify({ ...projected, cases: selected }) + '\n');
  // The browser compares against the full catalogue installed for all games.
  copyFileSync(file('field-reviews.json'), file('partial-field-reviews.json'));
  copyFileSync(registry, file('field-reviews.json'));
  console.log('S'+series+'_MATCHES', JSON.stringify({ approved, targets: selected.length, summaries: result.summaries }));
}

function checkBrowser() {
  const viewer = read(join(out, 'viewer', 'viewer.json'));
  const selected = read(samplesFile).cases;
  assert.equal(viewer.verified, true);
  assert.deepEqual(viewer.errors, []);
  assert.equal(viewer.git, source.sourceSha);
  assert.equal(viewer.sourceSha, source.sourceSha);
  assert.equal(viewer.registry, hash(readFileSync(registry)));
  assert.equal(viewer.fields, selected.length * 3);
  assert.equal(viewer.images, selected.reduce((total,s) => total + expectedImages(s), 0));
  assert.deepEqual(viewer.cases.map(c => address(c.game,c.action)), selected.map(sampleId));
  for (const id of ids) assert.ok(selected.some(c => sampleId(c) === id), id);
  for (const [i,entry] of viewer.cases.entries()) {
    assert.equal(entry.images, expectedImages(selected[i]));
    assert.deepEqual(Object.keys(entry.fields), Object.values(fields));
    assert.ok(entry.links.length && entry.links.every(l => l.target > 0 && l.targetLevel > 0));
  }
  console.log('S'+series+'_VIEWER', JSON.stringify({ source: viewer.git, actions: viewer.cases.length,
    fields: viewer.fields, colors: viewer.colors, images: viewer.images, links: viewer.links }));
}
