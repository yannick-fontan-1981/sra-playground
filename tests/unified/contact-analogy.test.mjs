import assert from 'node:assert/strict';
import test from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {createContactReader} from '../../src/gsa/factors/contact-world.mjs';
import {rememberArrangement} from '../../src/gsa/factors/contact-analogy.mjs';
import {emblems} from '../../src/gsa/factors/marks.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
function trial(x=1,y=2,g=4,h=6){
 const frame=Array.from({length:21},()=>Array(21).fill(0));
 frame[7][3*g+1]=h;frame[7][3*x+1]=9;frame[7][3*y+1]=7;
 return {frame,menu:[1,2,3,4],remaining:16};
}
function format(){
 const m=emblems(tiles({w:21,h:21,rows:trial().frame},3,[0,0]));
 const find=t=>[...m.signs.keys()].find(k=>k.startsWith(t+'/'));
 const group={id:2,tags:[find(7)],copies:1,h:[1,0],k:[2,0],history:[['chain']]};
 const plan={route:[{command:4}],contract:{group,relay:false,distinguishing:find(6),target:[18]}};
 return {marks:{tag:find(9),d:3},grounds:new Set([m.at([0,0]).code]),plan};
}
function start(extra={}){
 const a=createContactReader({restore:true,coexist:true,inherit:'mechanism',...extra});
 const {marks,plan,grounds}=format();
 a.nextLesson=rememberArrangement(marks,plan,grounds);
 a.boundary();
 return a;
}
test('A recollection does not contain a script, an object count or a location',()=>{
  const {marks,plan,grounds}=format();
  const lesson=rememberArrangement(marks,plan,grounds);
  assert.deepEqual(Object.keys(lesson).sort(),['contact','d','goal','grounds','h','k','relay','tag']);
  assert.equal(rememberArrangement(marks,{...plan,route:[1,2]},grounds),undefined);
  assert.equal(rememberArrangement(marks,undefined,grounds),undefined);
  const w=start();
  const current=w.consider(trial(2,3,5));
  assert.equal(current.proof.recall.accepted,true);
  assert.equal(current.proof.steps,2);
  assert.deepEqual(current.proof.target,[19]);
  const prepared=w.commit(current);
  assert(!prepared.questions[0].active.includes('drift'));
  assert.equal(prepared.questions[0].predictions.drift,undefined);
  const effect=w.receive({...trial(3,4,5),credit:false});
  assert.equal(effect.analogy.check,'consistent displacement');
  assert.equal(effect.analogy.revoked,false);
  assert(!w.nextLesson);
  const end=w.consider(trial(3,4,5));
  assert.equal(end.proof.steps,1);
  w.commit(end);
  const result=w.receive({credit:true});
  assert.equal(result.stored,true);
  w.boundary();
  assert.equal(w.consider(trial(1,2,5)).proof.steps,3);
});
test('A failed movement retracts the tentative roles without a search budget refund',()=>{
  for(const keepMismatch of [false,true]){
    const w=start({keepMismatch});
    const proposal=w.consider(trial());
    w.commit(proposal);
    const left=w.aims.remaining;
    assert(proposal.proof.meter.expanded>0);
    const reply=w.receive({...trial(),credit:false});
    assert.equal(w.aims.remaining,left);
    assert.equal(reply.analogy.check,'miss');
    assert.equal(reply.analogy.revoked,!keepMismatch);
    assert.equal(!!w.marks,keepMismatch);
    assert.equal(w.accounts.subjects.length,+keepMismatch);
    assert.equal(w.nextLesson,undefined);
    if(!keepMismatch)assert.equal(w.consider(trial()).proof.need,'establish control');
  }
});
test('The original public goal must have been projected before the credit',()=>{
  const w=start();
  const proposal=w.consider(trial());
  assert.equal(proposal.proof.steps,2);
  w.commit(proposal);
  const response=w.receive({credit:true});
  assert.equal(response.outcome.confirmed,false);
  assert(!w.nextLesson);
  w.boundary();
  assert.equal(w.consider(trial()).proof.recall,undefined);
});
test('A lost role causes abstention about the earlier arrangement',()=>{
  const w=start();
  const choice=w.consider(trial(1,2,4,3));
  assert.equal(choice.proof.recall.accepted,false);
  assert.equal(choice.proof.need,'establish control');
  assert.equal(w.accounts.subjects.length,0);
});
test('Cross-credit reconstruction rebinds five new populations without following an old path',()=>{
  const cohort=read('docs/unified/evidence/U625a-contacts.json.gz');
  const [a,b,c,d]=cohort.arms;
  assert.deepEqual(cohort.arms.map(x=>x.total.gestures),[734,729,727,727]);
  assert(cohort.arms.every(x=>x.total.won===9&&x.total.finished===1));
  assert.deepEqual(a.rows.map(r=>r.hash),read('docs/unified/evidence/U622b-contacts.json.gz').arms[2].rows.map(r=>r.hash));
  assert.deepEqual(c.rows.map(r=>r.hash),d.rows.map(r=>r.hash));
  assert.equal(b.changes.length,1);assert.equal(c.changes.length,1);
  const row=c.rows.find(r=>r.finished);
  const openings=row.decisions.filter(d=>d.before.candidate.proof.recall).map(d=>d.before.candidate.proof);
  assert.deepEqual(openings.map(t=>t.recall.copies),[2,3,4,3,4]);
  assert.deepEqual(openings.map(t=>t.steps),[10,19,18,21,19]);
  assert.equal(row.decisions.filter(t=>t.replyA?.analogy?.check==='consistent displacement').length,5);
  assert.equal(row.decisions.filter(t=>t.replyA?.stored).length,6);
  assert.deepEqual(row.proof.reached,[26,36,55,73,94,113]);
});
test('Scale flexibility can be withdrawn independently from provisional revision',()=>{
  const [same,hold,revise]=read('docs/unified/evidence/U625b-contacts.json.gz').arms;
  assert.equal(same.total.won,6);
  assert.equal(same.total.gestures,114);
  assert.equal(revise.total.gestures,113);
  assert.equal(hold.rows[0].hash,revise.rows[0].hash);
  assert.equal(revise.changes[0].at,56);
  assert.equal(same.rows[0].decisions.filter(d=>d.before.candidate.proof.recall?.accepted).length,2);
});
test('Ten public transformations recover the same earlier control and two additional completions',()=>{
  const older=read('docs/unified/evidence/U622c-projections.json.gz');
  const view=read('docs/unified/evidence/U625c-projections.json.gz');
  assert.equal(view.records.length,180);
  for(const row of view.records){
    const item=older.records.find(t=>t.code===row.code&&t.view===row.view);
    assert.equal(row.before.proof.hash,item.after.proof.hash);
    assert(row.before.won<=row.after.won);
  }
  const changed=view.records.filter(r=>r.firstChange);
  assert.equal(changed.length,10);
  assert.equal(new Set(changed.map(t=>t.code)).size,1);
  assert(changed.every(t=>t.before.count>t.after.count&&t.after.recalled===5&&t.after.rescinded===0));
  assert.deepEqual(changed.filter(t=>t.before.won<t.after.won).map(t=>t.view).sort(),['halfturn','vertical']);
  assert.equal(view.result.all.replayed,15688);
});
