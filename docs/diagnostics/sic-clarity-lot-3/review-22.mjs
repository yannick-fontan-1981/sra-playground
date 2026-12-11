// Apply the recorded field decisions to a completed native review, without replaying.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url));
const root=process.argv[2];
const read=p=>JSON.parse(readFileSync(p));
const prior=read(join(here,'series-21-review.json'));
const byId=new Map(prior.decisions.map(r=>[r.game+'/'+r.action,r]));
const report=read(join(root,'report.json'));
assert.equal(report.series,'series-22');
assert.equal(report.verified,true);
assert.deepEqual(report.games.map(g=>g.code),['SS01','SS05']);
const choices={
  SS01:{
    Why:[3,4,5,6,7,40,183,184,185,186,193,194,195,196,197,356,357,358,359,360,361,362],
    Check:[3,4,5,6,7,193,194,195,196,197,404,405,406,413,414,415,416,417,418,419,420,421,422,426,427,428,429,430,431,432,435,436,437],
    Observed:[36,68,110,189,250,366,403]},
  SS05:{
    Why:[107,108,109,110,111,112,113,114,123,124,125,126,136,137,138,
      240,241,242,243,244,245,246,247,248,249,250,251,252,254,255,256,257,258,259,260,
      262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,278,279,280,281,
      283,285,287,289,290,291,292,293,295,296,331],
    Check:[],Observed:[36,101,152,239,270,296,355,393]}
};
const decisions=[],stats={};
for (const game of ['SS01','SS05']) {
  const rows=read(join(root,game+'-fields.json'));
  const counts={retained:0,new:0,white:{Why:0,Check:0,Observed:0},orange:0};
  for (const raw of rows) {
    const {changed,kind,...row}=raw;
    const before=byId.get(game+'/'+row.action);
    assert.ok(before);
    assert.equal(row.level,before.level);
    assert.equal(row.proof.sourceSha,report.sourceSha);
    for (const k of ['beforeSha256','afterSha256']) assert.equal(row.proof[k],before.proof[k]);
    row.approved=[];
    row.basis={};
    for (const k of ['Why','Check','Observed']) {
      const old=before.approved.includes(k), added=choices[game][k].includes(row.action);
      if (added) assert.equal(old,false,game+row.action+k+' duplicate vote');
      if (old||added) {
        assert.ok(row.text[k]&&row.signatures[k],game+row.action+k+' missing signed candidate');
        row.approved.push(k);
        row.basis[k]=before.text[k]===row.text[k]&&old?before.basis[k]:'22';
        counts.white[k]++;
        counts[old?'retained':'new']++;
      } else counts.orange++;
    }
    decisions.push(row);
  }
  stats[game]=counts;
}
assert.equal(decisions.length,837);
assert.equal(stats.SS01.retained,1139);
assert.equal(stats.SS05.retained,988);
assert.equal(stats.SS01.new,62);
assert.equal(stats.SS05.new,72);
const result={schema:'sic.lot3.positions.v1',source:report.sourceSha,run:report.runId,
  reference:'series-21-review.json',comparison:'series-22.md',decisions};
writeFileSync(join(here,'series-22-review.json'),JSON.stringify(result)+'\n');
const registry=read('src/sic/exact-field-reviews.json');
for (const r of decisions) for (const [k,field] of Object.entries({Why:'reason',Check:'expectation',Observed:'result'})) {
  const fields=registry[r.game]??={}, tokens=fields[field]??=[];
  tokens[r.action-1]=r.approved.includes(k)?r.signatures[k]:null;
  while(tokens.length&&!tokens.at(-1)) tokens.pop();
  fields[field]=tokens;
}
writeFileSync('src/sic/exact-field-reviews.json',JSON.stringify(registry)+'\n');
console.log(JSON.stringify(stats));
