// Compare the earlier program's signed claims with an independent
// reading by the shared agent, including all interventions on a turn.
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ground} from '../../src/gsa/factors/setting-grounding.mjs';
import {forecast,chosen,stateOf,rulesOf} from '../../src/gsa/factors/setting-pairs.mjs';
import {hit} from '../../src/gsa/factors/setting-panels.mjs';
import {sameEncoding as same} from '../../src/gsa/factors/collections.mjs';
import {signed,checkSigned} from './teaching-claims.mjs';
const where=(z,p)=>hit(p,z.view.zoom);
function selector(z,p){
  for(const [i,c]of z.controls.entries()){
    const at=t=>same(where(z,t.p),p);
    const input=c.inputs.find(at);
    if(input)return {i,field:'item',value:input.ink};
    for(const t of c.marks){
      if(at(t))return {i,field:'mark',value:c.mark===t.row?null:t.row};
      const dest=t.args.find(at);
      if(dest)return {i,field:'target',row:t.row,value:dest.ink};
    }
  }
}
const read=(z,{i,field,row})=>{
  const c=z.controls[i];
  return field==='target'?c.marks.find(t=>t.row===row)?.target:c[field]??null;
};
const measure=(rows,prior)=>ground(scan(rows),prior,{contexts:true,aliases:true});
export function performers(){
  let memory;
  return {
    propose({before,law,local}){
      if(!local.length&&memory)memory={...memory,live:false};
      const z=measure(before.frame,memory);memory=z.memory;
      const {evidence:k}=before.message.plan;
      const commit=before.command[0]===5,active=chosen(z),physical=stateOf(z);
      const test=forecast(z),edit=commit?undefined:selector(z,before.command.slice(1));
      assert(commit?test:edit);
      const expected=commit?test.after:physical;
      const facts={commit,physical,active,edit,operators:z.controls.map(t=>t.who),
        capacity:rulesOf(z).capacity,reservations:k.funding,effects:k.why,
        beforeExecution:test?.after,argumentBefore:edit&&read(z,edit),
        reused:active.flatMap((t,i)=>t&&t.kind==='carry'?[{who:i,from:t.at,to:t.dest,load:t.item}]:[]),
        concurrent:!!commit&&active.filter(Boolean).length>1};
      const proposals=[...signed(before,law),{id:'credit',expected:!!commit&&test.terminal}];
      if(!commit||!test.terminal)proposals.push({id:'physical',expected});
      if(edit)proposals.push({id:'edited',expected:edit.value});
      else if(!test.terminal)proposals.push({id:'discharge',expected:physical.bags.flat().length-active.filter(t=>t?.kind==='use').length});
      return {facts,proposals};
    },
    observe({initial:{facts:f},predictions,after}){
      const returns=[...checkSigned(predictions,after),{id:'credit',actual:after.credit}];
      const z=after.frame&&measure(after.frame,memory);
      const physical=z&&stateOf(z);
      if(predictions.some(v=>v.id==='physical'))returns.push({id:'physical',actual:physical});
      if(f.edit)returns.push({id:'edited',actual:z&&read(z,f.edit)});
      else if(predictions.some(t=>t.id==='discharge'))returns.push({id:'discharge',actual:physical?.bags.flat().length});
      const contrasts=after.alternatives.map(v=>{
        const n=!v.credit&&measure(v.frame,memory);
        if(n)return {unchanged:same(f.physical,stateOf(n)),settings:chosen(n),credit:v.credit};
        return {credit:v.credit};
      });
      if(z)memory=z.memory;
      return {returns,contrasts};
    }
  };
}
