// Ratings follow the unchanged five-axis rubric, independently of admission counts.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {applyReading} from '../../../../src/sic-lot-1-projection.ts';
const load=p=>JSON.parse(readFileSync(p)),hash=b=>createHash('sha256').update(b).digest('hex');
const root='docs/diagnostics/sic-clarity-lot-1/',d=root+'campaign-10/',pub='public/sic-lot-1-review/campaign-2/';
const prior=load(root+'campaign-9/notes.json'),counts=load(d+'counts.json'),evaluation=load(d+'reviews.json');
const requests=load(d+'verify.json').requests,baseline=load(root+'campaign-2/bilan-21.json').games;
const seals=load('src/sic-lot-1-tenth-seals.json'),generating=process.argv[2]==='anchors';
const history=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth'];
const reviews=generating?prior.reviews.map(r=>Object.fromEntries(['game','source',...history].map(k=>[k,r[k]]))):load(d+'notes.json').reviews;
assert.equal(reviews.length,21);assert.equal(new Set(reviews.map(r=>r.game)).size,21);
for(const r of reviews){
  const p=prior.reviews.find(x=>x.game===r.game),c=counts.find(x=>x.game===r.game),e=evaluation[r.game];
  const raw=gunzipSync(readFileSync(pub+'viewer/'+r.game.toLowerCase()+'.json.gz'));
  const patch=gunzipSync(readFileSync(pub+'tenth/'+r.game+'.json.gz'));
  assert.equal(hash(patch),seals[r.game]);
  const v=applyReading(JSON.parse(raw),JSON.parse(patch),hash(raw),'tenth');
  assert.equal(v.sourceSha,r.source);assert.equal(p.source,r.source);
  for(const k of history)assert.equal(r[k],p[k]);
  const anchorActions=requests.find(q=>q.actions[r.game]).actions[r.game];
  assert(p.anchorActions.every(n=>anchorActions.includes(n)));
  assert(e.axes.length===4&&e.axes.every(n=>Number.isFinite(n)&&n>=0&&n<=5));
  // A refused candidate cannot increase the rating of an unchanged reading.
  if(!c.revised)assert(e.axes.every((n,i)=>n<=p.scores[i]),r.game+' score increased without an installed revision');
  assert(e.axisReasons.length===4&&e.axisReasons.every(s=>typeof s==='string'&&s.trim().length>20));
  assert(e.gain?.trim()&&e.limits?.trim());
  const scores=[...e.axes,c.coverage.score];
  const judged={anchorActions,scores,axisReasons:e.axisReasons,gain:e.gain,limits:e.limits,tenth:Math.round(scores.reduce((a,b)=>a+b,0)*2)/10};
  if(generating)Object.assign(r,judged);else for(const k of Object.keys(judged))assert.deepEqual(r[k],judged[k]);
  const h=createHash('sha256');
  for(const n of anchorActions){
    const a=v.actions[n-1];assert.equal(a.sequence,n);
    for(const op of [a,...a.recoveries??[]])for(const f of ['reason','expectation','result']){
      const x=op.fields[f];h.update(JSON.stringify([x.id,x.verdict,x.verdict==='approved'?x.candidate:x.legacy])+'\n');
    }
  }
  const digest=h.digest('hex');if(generating)r.anchorDigest=digest;else assert.equal(r.anchorDigest,digest);
  assert.equal(scores[4],Math.round(50*c.coverage.covered/c.coverage.total)/10);
  const operations=v.actions.flatMap(a=>[a,...a.recoveries??[]]);
  assert.deepEqual(c.after,['reason','expectation','result'].map(f=>operations.filter(a=>a.fields[f].verdict==='approved').length));
  assert.equal(c.triplets,operations.filter(a=>Object.values(a.fields).every(f=>f.verdict==='approved')).length);
  assert.equal(c.fields,operations.length*3);
}
if(generating)writeFileSync(d+'notes.json',JSON.stringify({provisional:false,axes:prior.axes,reviews},null,2)+'\n');
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
console.log(JSON.stringify({games:21,levels:sum(baseline,x=>x.levels),commands:sum(baseline,x=>x.commands),recoveries:sum(baseline,x=>x.recoveries),white:sum(counts,x=>x.white),orange:sum(counts,x=>x.orange),triplets:sum(counts,x=>x.triplets),anchors:sum(reviews,x=>x.anchorActions.length),mean:+(sum(reviews,x=>x.tenth)/21).toFixed(2),atLeast48:reviews.filter(x=>x.tenth>=4.8).length}));
