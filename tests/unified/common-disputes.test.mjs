import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {disputed} from '../../src/gsa/knowledge/common/scope-dispute.mjs';

const {createCommon}=await detached('acquisition');
const m={tests:[[['echo',true],['companion',false]]],refinements:[['companion',false]],
  declared:true,delay:[1,1],groups:0,support:0,opposition:0,contexts:0,observedCost:[0,0],refutations:0};
const packet={version:1,ancestor:m,profiles:[]};
const centers=[12,28,44];
function picture(stock,positions=centers){
  const f=Array.from({length:48},()=>Array(64).fill(0));
  for(const x of positions){
    for(let j=-4;j<=4;j++)for(let k=-1;k<=1;k++)f[12+k][x+j]=3;
    for(let j=-1;j<=1;j++)f[16][x+j]=8;
    if(x===44)f[10][x]=4;
  }
  for(let i=0;i<stock;i++)for(let j=0;j<3;j++)f[41][12+i*7+j]=8;
  return f;
}
function start(stock,challenge,other={}){
  const actor=createCommon({packet,timing:'combined',challenge,...other});
  const input={frame:picture(stock),remaining:3,menu:[6]};
  const result=actor.consider(input);
  assert.deepEqual(result,actor.consider(input));
  return {actor,command:result?.command,p:actor.trace().proof};
}
test('a local objection must distinguish the inherited restriction from its own law',()=>{
  const job={domain:'a',facts:{alpha:false,beta:true}};
  const p={ancestor:{tests:[[['alpha',true],['beta',true]]],refinements:[['alpha',true]]},
    profiles:[{domain:'a',tests:[[['beta',true]]]}]};
  assert.deepEqual(disputed(p,job).terms,[['alpha',true]]);
  assert.equal(disputed(p,{...job,facts:{alpha:null,beta:true}}),undefined);
  assert.equal(disputed(p,{...job,facts:{alpha:false,beta:false}}),undefined);
  p.profiles[0].tests=p.ancestor.tests;
  assert.equal(disputed(p,job),undefined);
});
test('move a risky prediction off the last step under both admissible outcomes',()=>{
  const a=start(2,'protected'),b=start(2,'withheld');
  assert.deepEqual(a.command,{d:6,p:[44,12]});
  assert.equal(a.p.project.measurement.secure,true);
  assert.equal(a.p.decision.preferred,b.p.decision.preferred);
  assert.deepEqual(a.p.cost,b.p.cost);
  assert.notDeepEqual(b.command,a.command);
  assert.deepEqual(b.command,start(2,'none').command);
  assert.deepEqual(start(2,'protected',{direct:true}).command,a.command);
  assert.deepEqual(start(2,'protected',{reverseOptions:true,repeat:true,invert:true}).command,a.command);
  const receipt=a.actor.commit({command:a.command});
  assert(receipt.aligned);
  const f=a.actor.receive({credit:false,frame:picture(2,centers.slice(0,2)),menu:[6]});
  assert.equal(f.reads[0].revision,'revoke-local-prediction');
  assert.equal(a.actor.experience().measurements.length,1);
});
test('one indispensable unit prevents this inquiry, even if the alternative could restore it',()=>{
  const a=start(1,'protected'),b=start(1,'none'),c=start(1,'first-dispute');
  assert.deepEqual(a.command,b.command);
  assert.notEqual(a.command.p[0],44);
  assert.equal(c.command.p[0],44);
  assert(a.p.attempts.some(t=>t.contested?.some(c=>c.status==='not-protected')));
  assert.throws(()=>start(2,'solve'));
});
test('turning off memories or removing permission never smuggles a question into K',()=>{
  for(const condition of [{readOnly:true},{blocked:true}]){
    const a=start(2,'protected',{acquired:condition});
    const b=start(2,'none',{acquired:condition});
    assert.deepEqual(a.command,b.command);
    assert(!a.p.project.measurement);
  }
});
