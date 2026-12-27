import assert from 'node:assert/strict';
import test from 'node:test';
import {editFacts,editMask,historyEffects,learnRevisions,anticipateRevision,
  contrastingPlans,retainTerms,restrictedTerms} from '../../src/gsa/factors/plan-contrasts.mjs';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {training,priorFile,rosters,fit} from '../../scripts/unified/revision-priors.mjs';
import {verifyDesign,proposalFile} from '../../scripts/unified/revision-design.mjs';

test('relative changes are invariant to colour, coordinate and direction renaming',()=>{
  const scene=rows=>({rows,w:5,h:5,inks:new Set(rows.join(''))});
  const a=scene(['00000','00100','00000','00000','00000']);
  const b=scene(['00000','00000','00100','00000','00000']);
  const c=scene(['00000','00000','00100','00010','00000']);
  const invert=s=>scene(s.rows.map(r=>[...r].map(t=>t==='1'?'A':'F').reverse().join('')).reverse());
  const plan=[[2,1],[3,3],1],intervention=[[1,2,[3,3],[2,1]]];
  const effects=historyEffects([a,b,c]);
  assert(editFacts(plan,intervention,effects).independent);
  assert.equal(editMask(plan,intervention,effects),editMask([[2,3],[1,1],2],
    [[1,2,[1,1],[2,3]]],historyEffects([a,b,c].map(invert))));
  assert.equal(editMask([1,2,1],[[1,2]]),editMask([4,3,4],[[1,2]]));
  assert(editFacts([1,2,1],[[1,2]]).sameNet);
  assert(!editFacts([1,4,1],[[1,2]]).sameNet);
  assert(!editFacts([1,1],[[1,1,7]]).recovery);
  assert(editFacts([1,1],[[1,0,1,'undo']]).recovery);
  assert(editFacts([1,1],[[1,0,'reset']]).recovery);
});

test('the prior needs several independent donors and keeps no demonstration',()=>{
  const m=editMask([1,4],[[1,1]]),s=editMask([1,4],[[1,2,4,1]]);
  const basket=[{mask:m,credit:false},{mask:s,credit:true}];
  const one=learnRevisions([Array(300).fill(basket).flat()]);
  assert.equal(anticipateRevision(one,m).chance,.5);
  const model=learnRevisions(Array(5).fill(basket));
  assert(anticipateRevision(model,s).chance>anticipateRevision(model,m).chance);
  const pair=contrastingPlans(model,[1,4,3,4,2]);
  assert.equal(pair[0].kind,pair[1].kind);
  assert.equal(retainTerms(pair[0].mask,restrictedTerms.volume),retainTerms(pair[1].mask,restrictedTerms.volume));
  assert.throws(()=>learnRevisions([[{mask:-1,credit:true}]]));
});
test('withheld cohorts and later outcomes cannot affect a fitted proposal',()=>{
  const saved=read(priorFile);
  assert.equal(digest(fit(undefined,saved.rows)),digest(saved));
  for(const [i,roster]of rosters.entries()){
    const rows=saved.rows.map(r=>r.batch||roster.test.includes(r.code)?
      {...r,credit:!r.credit,mask:0}:r);
    const t=training(roster,rows);
    const ref=saved.splits[i];
    assert.equal(t.hash,ref.hash);
    assert.deepEqual(t.models,ref.models);
    assert.equal(digest(t.random),ref.permuted);
  }
  const pre=read(proposalFile);
  assert.equal(verifyDesign(pre,saved).total,636);
  const p=Object.values(pre.plans)[0].probes[0];
  p.chance=p.chance<.5?.99:.01;
  assert.throws(()=>verifyDesign(pre,saved));
});
