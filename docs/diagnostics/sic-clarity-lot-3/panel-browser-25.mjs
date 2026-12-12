// Build an independent browser sample from the same native timelines as panel-25.
// Nothing in this file grants a field, changes the text or starts another game.
import assert from 'node:assert/strict';
import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
import {readAuditJournal} from '../../../scripts/sic-choice-rationale-audit.mjs';
import {evidenceOf, variants, levelView} from '../../../scripts/build-sic-exact-field-reviews.mjs';
import {explanationPresentation} from '../../../src/sic/resolution-explanation-migration.ts';

const root = process.argv[2];
const report = JSON.parse(readFileSync(join(root,'report.json')));
const {sourceSha,requestedGames,games} = report;
assert.equal(report.verified,true);
assert.equal(sourceSha,process.env.GITHUB_SHA);
assert.deepEqual(games.map(r=>r.code),requestedGames);
const targets = JSON.parse(readFileSync(new URL('panel-targets-25.json',import.meta.url)));
const folder = join(root,'projection');
mkdirSync(join(folder,'field-review-viewer'),{recursive:true});
copyFileSync('src/sic/exact-field-reviews.json',join(folder,'field-reviews.json'));
const cases = [];
for (const {code:game,actions} of games) {
  const known = new Set(), index = new Map(), levels = new Map();
  let palette;
  for (const {event:r,error} of readAuditJournal(join(root,game,'native.jsonl.audit.jsonl'))) {
    assert.ok(!error);
    if (r.kind!=='action') continue;
    const {summary:step,level,sequence} = r;
    assert.equal(r.sourceSha,sourceSha);
    assert.equal(r.code??r.game,game);
    assert.equal(sequence,index.size+1);
    index.set(sequence,level);
    evidenceOf(step,known,index);
    if (!levels.has(level)) levels.set(level,[]);
    levels.get(level).push(step);
    palette = r.publicBefore.palette;
    if (!targets[game].includes(sequence)) continue;
    if (game === 'LF52' && sequence === 23) {
      assert.ok(step.proof?.before && step.proof.after);
      assert.notDeepEqual(step.proof.before,step.proof.after);
    }
    const expected = {};
    for (const field of ['reason','expectation','result']) {
      const options = variants(step,game,palette,known,field).map(x=>explanationPresentation(x));
      expected[field] = options.find(x=>x.status==='composed_qualified')??options[0];
      assert.ok(expected[field]?.text,game+sequence+field);
    }
    cases.push({game,level,sequence,step,expected});
  }
  assert.equal(index.size,actions);
  assert.deepEqual(cases.filter(c=>c.game===game).map(c=>c.sequence),targets[game]);
  const payload = {sourceSha,game,palette,levels:[...levels].map(([level,timeline])=>levelView(level,timeline))};
  writeFileSync(join(folder,'field-review-viewer',game+'.json.gz'),gzipSync(JSON.stringify(payload)));
}
writeFileSync(join(folder,'field-review-viewer.json'),JSON.stringify({sourceSha,cases,requestedGames}));
