import assert from 'node:assert/strict';
import test from 'node:test';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {learn,fitRoster,trainingFile} from '../../scripts/unified/effect-conditions.mjs';
import {proposalFile} from '../../scripts/unified/revision-design.mjs';
import {priorFile,rosters} from '../../scripts/unified/revision-priors.mjs';
import {designFile,questions,validate} from '../../scripts/unified/dependency-design.mjs';
import {conditions,dependencyKind,knownPlan} from '../../src/gsa/factors/effect-conditions.mjs';
import {variant} from '../../scripts/unified/oracle-archive.mjs';
const scene=(...rows)=>({w:rows[0].length,h:rows.length,rows,inks:new Set(rows.join(''))});

test('touching the second argument before use differs from two independent writes',()=>{
  const plan=[[1,1],[3,1],5];
  const swap=[[1,2,plan[1],plan[0]]];
  const a=scene('00000','01010','00000');
  const b=scene('00000','02010','00000');
  const c=scene('00000','02030','00000');
  const f=conditions(knownPlan(plan,[a,b,c]),swap);
  assert.equal(f.sameHue,true);
  assert.equal(f.sameRegion,false);
  assert.equal(f.changesThere,false);
  assert(f.separate);
  const d=scene('00000','02020','00000');
  const g=conditions(knownPlan(plan,[a,d,c]),swap);
  assert(g.changesThere&&g.modifiesArgument&&g.overlap);
  assert(!g.separate);
  assert.throws(()=>knownPlan(plan,[a,b,c,c]));
  assert.equal(dependencyKind([1,2],[[2,1,'undo']]),undefined);
  assert.equal(dependencyKind([1,2],[[1,2,2,1]]),'swap');
});

test('test pair selection does not depend on either the model or the outcome',()=>{
  const path=[[5,6],1,2,[8,9],4,3,2],tried=JSON.stringify(path.toSpliced(1,1));
  const rows=questions(path,[tried]);
  assert(rows.length>2);
  const seen=new Set([tried,JSON.stringify(path)]);
  for(const [i,q]of rows.entries()){
    const k=JSON.stringify(variant(path,q.edits));
    assert(!seen.has(k));seen.add(k);
    if(i%2)assert.equal(q.kind,rows[i-1].kind);
    assert.equal(q.task,dependencyKind(path,q.edits));
  }
  assert.deepEqual(rows,questions(path,[tried]));
});

test('the new forecasts and exclusions can be reconstructed without the target labels',()=>{
  const data=read(trainingFile),plan=read(designFile),base=read(priorFile);
  assert.equal(digest(learn(undefined,data.rows)),digest(data));
  assert.equal(validate(plan,data,base).games,Object.keys(read(proposalFile).plans).length);
  for(const [i,roster]of rosters.entries()){
    const without=data.rows.filter(r=>!roster.test.includes(r.code));
    assert.deepEqual(fitRoster(roster,without),data.learners[i]);
  }
  const p=Object.values(plan.plans)[0].probes[0];
  p.chance+=.01;
  assert.throws(()=>validate(plan,data,base));
});
