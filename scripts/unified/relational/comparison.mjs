// Closed development contracts. No native course, frozen test generator,
// outcomes from other experiments or supplied design links are loaded.
import assert from 'node:assert/strict';
import {measure} from '../../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {profiles} from '../../../src/gsa/knowledge/common/faculty-properties.mjs';
import {measurementProperties} from '../../../src/gsa/knowledge/common/effect-properties.mjs';
import {derive} from '../../../src/gsa/knowledge/common/derive-affinities.mjs';
export const profile=()=>profiles(undefined,measurementProperties);
export const meter=(withdraw=[])=>measure(initialEffort(),{withdraw});
export const table=(rows,observed,choices)=>({
  past:rows.map((values,role)=>({role,source:'observation',values,frame:4,channel:8,
    follow:values.slice(1).map(()=>1),times:values.map((x,i)=>i)})),
  returns:rows.map((row,role)=>({role,source:'observation',frame:4,channel:8,
    op:2,at:row.length,value:observed[role],...choices?{choice:choices[role]}:{}})),
  deadline:10
});
// Independent specification: compare pairs pointwise without the atlas,
// class formation, accounting shortcuts or a projection by last value.
export function exhaustive(panel){
  const out=[],items=panel.past;
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
    const x=items[i],y=items[j];
    if(x.values.length!==y.values.length||x.values.some((v,i)=>v!==y.values[i]))continue;
    const a=panel.returns.find(t=>t.role===x.role),b=panel.returns.find(t=>t.role===y.role);
    if(a.value!==b.value&&(a.choice===undefined||a.choice!==b.choice))out.push([i,j]);
  }
  return out;
}
export const firstInput=()=>table([[0,1,1],[0,1,1],[0,1,0]],[1,0,1]);
export const secondInput=()=>table([[0,1,1],[0,1,1],[1,0,0]],[1,0,1]);
export function run(index,panel,controls={}){
  const cost=meter(controls.withdraw);
  const report=derive(index,panel,cost,controls);
  const receipt=cost.report();
  assert(receipt.branches<=30);
  assert(receipt.left.edges>=32&&receipt.left.tests>=2);
  return {report,receipt};
}
