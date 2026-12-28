import test from 'node:test';
import assert from 'node:assert/strict';
import {examineDetour,homeward} from '../../src/gsa/factors/visible-windows.mjs';
import {References} from '../../src/gsa/factors/references-history.mjs';
const graph=(back=true)=>({
  command:'go',first:{i:1},position:t=>[t.i,1],signature:t=>t.i,
  menu:['go','retrieve','leave'],remaining:6,
  step:({i},op)=>{
    if(op==='go'&&i<2)return {state:{i:i+1}};
    if(op==='leave'&&i===1)return {state:{i:0}};
    if(op==='retrieve'&&i===2&&back)return {state:{i:1}};
  }
});
const origins=new Map([['0,1','view']]);
const evidence={compatible:true,evidence:{last:'source'}};
test('the proposed intervention can strand an otherwise reversible plan',()=>{
  assert.deepEqual(homeward(graph(false),origins).commands,['go','leave']);
  const no=examineDetour(graph(false),origins,['go','go'],evidence,.12);
  assert.equal(no.witness.status,'no witness');
  const yes=examineDetour(graph(),origins,['go','go'],evidence,.12);
  assert.deepEqual(yes.witness.commands,['go','go','retrieve','leave']);
  assert.equal(yes.extra,2);
  assert(yes.gain>no.gain);
  assert.equal(examineDetour({...graph(),remaining:3},origins,['go','go'],evidence,.12).trust,0);
  assert.equal(examineDetour(graph(),origins,['go','go'],{},.12).trust,0);
  assert.equal(examineDetour(graph(),origins,['go','illegal'],evidence,.12).witness.status,'interrupted');
});
test('a return after using a tool resolves a tied choice before selection',()=>{
  const memory=new References(true,true);
  memory.vistas.origins=()=>origins;
  const plans=[false,true].map(v=>({slot:{reference:evidence},route:['go','go'],
    excursion:graph(v),utility:1,calculation:{length:2,contacts:[{after:2}],provisions:[]}}));
  memory.weigh(plans,.12);
  assert(plans[1].utility>plans[0].utility);
  assert.equal(plans[1].calculation.detour.provenance,'source');
});
