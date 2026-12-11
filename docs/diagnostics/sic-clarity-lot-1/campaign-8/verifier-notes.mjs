// Check ratings separately from approval counts and reproduce the evidence shown to the reviewer.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {applyReading} from '../../../../src/sic-lot-1-projection.ts';
const load=path=>JSON.parse(readFileSync(path));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const base='docs/diagnostics/sic-clarity-lot-1/',dir=base+'campaign-8/',pub='public/sic-lot-1-review/campaign-2/';
const old=load(base+'campaign-2/bilan-21.json').games;
const generating=process.argv[2]==='anchors';
const previous=load(base+'campaign-7/notes.json').reviews;
const reference=load(base+'campaign-7/counts.json');
const reviewer=load(dir+'reviews.json');
const requests=load(dir+'verify.json').requests;
const counts=load(dir+'counts.json'), reviews=generating?previous.map(x=>({game:x.game,source:x.source,first:x.first,second:x.second,third:x.third,fourth:x.fourth,fifth:x.fifth,sixth:x.sixth,seventh:x.seventh})):load(dir+'notes.json').reviews;
const seals=load('src/sic-lot-1-eighth-seals.json');
const read=p=>gunzipSync(readFileSync(pub+p+'.json.gz'));
const channels=['reason','expectation','result'];
const sum=(items,read)=>items.reduce((n,x)=>n+read(x),0);
assert.equal(new Set(reviews.map(x=>x.game)).size,21);
assert.equal(reviews.length,old.length);
for(const r of reviews){
  const g=r.game, orig=old.find(x=>x.game===g), c=counts.find(x=>x.game===g);
  const before=read('viewer/'+g.toLowerCase()),changes=read('eighth/'+g);
  assert.equal(digest(changes),seals[g]);
  const v=applyReading(JSON.parse(before),JSON.parse(changes),digest(before),'eighth');
  assert.equal(v.sourceSha,r.source);
  assert.equal(orig.sourceSha,r.source);
  assert.equal(r.first,orig.previousGrade);
  assert.equal(r.second,orig.grade);
  const prior=previous.find(x=>x.game===g), evaluation=reviewer[g];
  assert.equal(r.third,prior.third);
  assert.equal(r.fourth,prior.fourth);assert.equal(r.fifth,prior.fifth);assert.equal(r.sixth,prior.sixth);assert.equal(r.seventh,prior.seventh);
  assert.deepEqual(c.before,reference.find(x=>x.game===g).after);
  const selected=requests.find(x=>x.actions[g]).actions[g];
  assert.ok(prior.anchorActions.every(n=>selected.includes(n)));
  const scores=[...evaluation.axes,c.coverage.score];
  const judged={anchorActions:selected,scores,gain:evaluation.gain,limits:evaluation.limits,eighth:Math.round(2*sum(scores,x=>x))/10};
  if(generating)Object.assign(r,judged);
  else for(const k of Object.keys(judged))assert.deepEqual(r[k],judged[k]);
  const rows=v.actions.flatMap(a=>[a,...a.recoveries??[]]);
  const after=channels.map(f=>rows.filter(x=>x.fields[f].verdict==='approved').length);
  assert.deepEqual(c.after,after);
  assert.equal(c.white,sum(after,x=>x));
  assert.equal(c.orange,3*rows.length-c.white);
  assert.equal(c.triplets,rows.filter(x=>channels.every(f=>x.fields[f].verdict==='approved')).length);
  const hash=createHash('sha256');
  assert.ok(r.anchorActions.length>=2 && r.gain && r.limits);
  for(const n of r.anchorActions){
    const a=v.actions[n-1];
    assert.equal(a.sequence,n);
    for(const row of [a,...a.recoveries??[]])for(const f of channels){
      const x=row.fields[f];
      hash.update(JSON.stringify([x.id,x.verdict,x.verdict==='approved'?x.candidate:x.legacy])+'\n');
    }
  }
  const actual=hash.digest('hex');
  if(generating)r.anchorDigest=actual;
  else assert.equal(actual,r.anchorDigest,g+' changed anchor');
  assert.ok(r.scores.length===5 && r.scores.every(x=>Number.isFinite(x) && x>=0 && x<=5));
  assert.equal(r.scores[4],Math.round(50*c.coverage.covered/c.coverage.total)/10);
  assert.equal(r.eighth,Math.round(2*sum(r.scores,x=>x))/10);
}
if(generating)writeFileSync(dir+'notes.json',JSON.stringify({provisional:false,axes:load(base+'campaign-7/notes.json').axes,reviews},null,2)+'\n');
console.log(JSON.stringify({games:reviews.length,levels:sum(old,x=>x.levels),commands:sum(old,x=>x.commands),
  recoveries:sum(old,x=>x.recoveries),after:channels.map((_,i)=>sum(counts,x=>x.after[i])),
  white:sum(counts,x=>x.white),orange:sum(counts,x=>x.orange),triplets:sum(counts,x=>x.triplets),
  anchors:sum(reviews,x=>x.anchorActions.length),mean:+(sum(reviews,x=>x.eighth)/reviews.length).toFixed(2),
  atLeastFourHalf:reviews.filter(x=>x.eighth>=4.5).length,atLeastFour:reviews.filter(x=>x.eighth>=4).length}));
