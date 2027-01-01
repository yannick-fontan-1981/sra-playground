import test from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {discover,populationReport} from '../../src/gsa/knowledge/common/response-populations.mjs';
import {readEffect} from '../../src/gsa/knowledge/common/effect-thread.mjs';
import {useEffect,predictUse,validUse} from '../../src/gsa/knowledge/common/effect-uses.mjs';

const meter=(budget={})=>measure({...initialEffort(),...budget},{direct:true});
function picture(local,far,other=false,swap=false){
  const rows=Array.from({length:40},()=>Array(40).fill(9));
  function block(x,y,w,h,col){
    for(let i=0;i<h;i++)for(let j=0;j<w;j++)rows[y+i][x+j]=col;
  }
  local.forEach((v,i)=>block(5+i*9,4,3,3,1+v));
  far.forEach((v,i)=>block(1+i*7,20,5,2,7-v));
  if(other)far.forEach((v,i)=>block(3+i*8,30,3,2,4+v));
  return scan(swap?rows.map((r,i)=>r.map((_,j)=>12-rows[j][i])):rows);
}
const inputs=[[0,0,0],[1,0,0],[1,1,0]];
const states=[[1,0,0,0],[0,0,1,0],[0,1,1,0]];
const requests=[{id:'term',ref:'basis',law:{effect:'apply-change'}}];
function trial(options={},other=false,swap=false,cost=meter()){
  const views=inputs.map((l,i)=>picture(l,states[i],other,swap));
  const commands=[0,1].map(i=>({d:6,p:swap?[5,6+i*9]:[6+i*9,5]}));
  const {proof,model}=discover(views,commands,cost,options);
  const x={options,law:{mode:'operation',matrix:model}};
  if(model)populationReport(x,views.at(-1),commands.at(-1));
  return {x,proof,model,scene:views.at(-1)};
}
function issue(x,remaining=5,cost=meter()){
  return useEffect(requests,{menu:[6],cost,remaining},{available:new Map([['response',x]])});
}

function intervene(x,scene,local,far){
  const p=issue(x).offers[0];
  assert.ok(validUse(p,x.report,requests[0]));
  const a=predictUse(x,scene,p.steps[0],meter());
  return readEffect(x,scene,picture(local,far),a,meter());
}

test('Labels, axes and unequal counts of effects are not an ordering of actions',()=>{
  for(const swap of [true,false]){
    const {x,proof}=trial({},false,swap);
    assert.equal(packet([x.report]).length,1);
    assert.equal(proof.sources.length,3);
    assert.equal(proof.recipients.length,4);
    assert.deepEqual(proof.effects.map(t=>t.changes),[[0,2],[1]]);
    const p=issue(x).offers[0];
    assert.deepEqual(p.steps,[{d:6,p:swap?[5,24]:[24,5]}]);
    assert.equal(p.uses.operation.output,null);
    assert.ok(validUse(p,x.report,requests[0]));
    p.steps=[{d:6,p:proof.sources[0]}];
    assert.ok(!validUse(p,x.report,requests[0]));
  }
});
test('Two possible populations do not authorize either as the governing variable',()=>{
  assert.equal(trial({},true).proof.stop,'rival-readouts');
  assert.equal(trial({onceOnly:true}).proof.stop,'missing-relation');
  const {proof}=trial();
  for(const opts of [{byClosure:true},{reversed:true}]){
    assert.deepEqual(trial(opts).proof.effects,proof.effects);
    assert.ok(trial(opts).model);
  }
});
test('Both directions of agreement remain hypotheses, one step cannot always suffice',()=>{
  for(const value of [0,1]){
    const {x,scene}=trial();
    const far=[value,value,value,1-value];
    const a=intervene(x,scene,[1,1,1],far);
    assert.equal(a.status,'confirmed');
    assert.ok(a.revision.discovered);
    assert.equal(issue(x,1).offers.length,0);
    const p=issue(x).offers[0];
    const expected=x.law.matrix.outputs.alphabet.indexOf(7-(1-value));
    assert.equal(p.uses.operation.intended,expected);
    assert.deepEqual(p.uses.operation.path,[0,1]);
    assert.ok(validUse(p,x.report,requests[0]));
    p.uses.operation.intended=1-expected;
    assert.ok(!validUse(p,x.report,requests[0]));
    const wrong=structuredClone(x.report);
    wrong.witness.history[0].changes=[3];
    assert.throws(()=>packet([wrong]));
  }
});

test('A nonterminal alignment is evidence against the inferred goal',()=>{
  const {x,scene,model}=trial();
  intervene(x,scene,[1,1,1],[0,1,0,1]);
  const a=intervene(x,picture(model.inputs,model.signals),[0,1,1],[1,1,1,1]);
  assert.equal(a.status,'confirmed');
  const achieved=model.outputs.alphabet.indexOf(6);
  assert.equal(a.revision.refuted,achieved);
  assert.deepEqual(model.rejected,[achieved]);
  assert.ok(!issue(x).offers.some(p=>p.uses.operation.intended===achieved));
});
test('A context-dependent reversal cannot be treated as a globally reusable change',()=>{
  const {x,scene,model}=trial();
  intervene(x,scene,[1,1,1],[0,1,0,1]);
  const a=intervene(x,picture(model.inputs,model.signals),[0,1,1],[0,1,1,1]);
  assert.equal(a.status,'contradicted');
  assert.equal(a.revision.next,'restrict-to-observed-context');
  assert.equal(model.failures,1);
  assert.ok(!issue(x).offers.some(p=>p.uses.operation.index===0));
});
test('Movements of unrelated marks and unpaid search are not reusable',()=>{
  const {x,scene}=trial();
  assert.equal(intervene(x,scene,[0,1,0],[1,0,0,1]).stop,'not-an-addressable-switch');
  for(const budget of [{walks:0},{search:0},{probes:0},{investigations:0},{edges:0}]){
    const m=meter(budget);
    assert.equal(issue(trial().x,10,m).offers.length,0);
    assert.ok(Object.values(m.report().left).every(v=>v>=0));
  }
  assert.ok(!trial({},false,false,meter({edges:5})).model);
});
