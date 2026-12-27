import assert from 'node:assert/strict';
import test from 'node:test';
import {evidence,read,digest} from '../../scripts/unified/harness.mjs';
import {jointEffect,fieldEvidence,checkProjections} from '../../scripts/unified/field-evidence.mjs';
import {compare,chain} from '../../scripts/unified/field-continuations.mjs';

test('the field bench binds the playing decisions, responses and all views to one revision',async()=>{
 const {result}=await fieldEvidence();
 assert(Object.keys(result).length>1);
 for(const t of Object.values(result)){
    assert.equal(t.views,10);assert.equal(t.successful,t.views);
    assert.equal(t.factual.match,t.steps);
    assert.equal(t.factual.correctWins,t.won);
    assert(t.distinctions>0&&t.partial>0&&t.lostContacts>0);
    assert.equal(t.branches.match+t.branches.warnings,t.branches.total);
 }
 const h=read(evidence+'U173c-trials.json.gz').records[0];
 const r=read(evidence+'U173b-withdrawals.json.gz').arms[0].rows[0];
 h.rows[0].branches[0].expected='credit';
 h.proof=digest({levels:h.levels,rows:h.rows});
 assert.throws(()=>checkProjections(r,h));
});

test('the interaction fixes the other mechanisms at their current settings',()=>{
 assert.deepEqual(jointEffect(12,9,7,5),{values:[5,9,7,12],interaction:1});
 assert.equal(jointEffect(9,9,7,5).interaction,-2);
});

test('an intermediate wrong state cannot be rescued by a matching last credit',()=>{
 const q=(expected,risk=false)=>({expected,risk});
 const rivals=Array.from({length:6},()=>[q('x'),q('credit')]);
 const summary=compare([{branches:[{forecast:[q('y'),q('credit')],rivals,
   evidence:[{actual:'x'},{actual:'credit'}]}]}]);
 assert.equal(summary.exact,0);
 assert.equal(summary.correctCredit,0);
 assert.equal(summary.byLaw.settle.onlyRival,1);
});

test('a collision raises a distinct return hypothesis that the next action can contradict',()=>{
 const hazard={x:1,y:0,w:1,h:1,color:4,ink:3,dx:0,dy:0,offsetX:0,offsetY:0};
 const start={objects:[{i:0,type:2}],hazards:[hazard],force:0,held:true};
 const g={w:3,h:2,walls:new Set(),values:[2,3,0,0,0,0],ground:0,
   goals:[[],[],[],[2],[],[]],start};
 assert.deepEqual(chain(g,start,{},[4,2]),[{risk:true,expected:digest(g.values)},{risk:false,expected:'credit'}]);
});
