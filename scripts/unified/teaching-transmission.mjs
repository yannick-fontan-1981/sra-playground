// Learn an association from an exemplar, then distinguish where an
// operation can propagate from where its effects are actually visible.
import assert from 'node:assert/strict';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {sources,compile,read} from '../../src/gsa/factors/topology.mjs';
import {different,influences,success} from '../../src/gsa/factors/interventions.mjs';
import {sameSequence as same} from '../../src/gsa/factors/collections.mjs';
import {signed,checkSigned} from './teaching-claims.mjs';

function address(spec,p){
  const i=spec.controls.findIndex(t=>contains(t,p));
  if(i>=0)return {select:spec.alphabet[i]};
  const j=spec.atoms.findIndex(t=>t.mask.some(([x,y])=>t.x+x===p[0]&&t.y+y===p[1]));
  if(j>=0)return {seed:j};
}
function predict(spec,state,{select,seed}){
  if(select!=null)return {expected:{values:state.values,active:select},mask:[]};
  const tests=influences(spec.neighbors,state.values,spec.needs,seed).predictions;
  const {filtered:mask}=tests;
  const expected={values:state.values.map((t,i)=>mask.includes(i)?state.active:t),active:state.active};
  return {tests,mask,expected};
}
export function distribution(){
  let spec,debts;
  const measure=rows=>read(scan(rows),spec);
  return {
    propose({before,local,law}){
      if(!local.length){
        const matches=sources(scan(before.frame));assert.equal(matches.length,1);
        spec=compile(matches[0]);
        debts=new Map();
      }
      const state=measure(before.frame);
      const c=address(spec,before.command.slice(1));
      assert(c);
      const {evidence:e,forecast:f}=before.message.plan;
      const {expected,tests,mask}=predict(spec,state,c);
      const changed=different(expected.values,state.values);
      const target=success(spec.needs,expected.values);
      const proposals=[...signed(before,law),{id:'credit',expected:target}];
      if(!target)proposals.push({id:'assignment',expected});
      const alternatives=[];
      for(const alt of before.alternatives)if(alt.command[0]===6){
        const a=address(spec,alt.command.slice(1));if(!a)continue;
        const y=predict(spec,state,a);
        const credit=success(spec.needs,y.expected.values);
        proposals.push({id:'fork/'+alt.kind,expected:credit?'accepted':y.expected});
        alternatives.push({kind:alt.kind,a});
      }
      const owed=changed.filter(i=>spec.needs[i]!=null&&spec.needs[i]!==expected.values[i]);
      const restored=changed.filter(i=>debts.has(i)&&spec.needs[i]===expected.values[i]);
      const facts={state,command:c,needs:spec.needs,setting:e.operation,domain:tests,mask,changed,
        recipients:changed.reduce((s,i)=>s+spec.atoms[i].mask.length,0),owed,restored,
        registered:[...debts],costs:[e.direct,e.computed],stored:f.changed,
        hidden:spec.examples.filter(t=>t.implicit).map(t=>t.fields)};
      return {facts,alternatives,proposals};
    },
    observe({after,initial,predictions,before}){
      const {changed,state,owed,restored,domain}=initial.facts;
      const returns=[...checkSigned(predictions,after),{id:'credit',actual:after.credit}];
      const observed=after.frame&&measure(after.frame);
      const actual=observed&&different(state.values,observed.values);
      if(actual&&same(changed,actual)){
        for(const i of owed)debts.set(i,before.index);
        for(const i of restored)debts.delete(i);
      }
      if(observed&&predictions.some(t=>t.id==='assignment'))returns.push({id:'assignment',actual:observed});
      for(const alt of after.alternatives)if(initial.alternatives.some(t=>t.kind===alt.kind)){
        const x=alt.credit?'accepted':measure(alt.frame);
        if(x)returns.push({id:'fork/'+alt.kind,actual:x});
      }
      return {returns,actual,compatible:domain&&actual&&Object.keys(domain).filter(k=>same(
        actual,domain[k].filter(i=>state.values[i]!==state.active))),debts:[...debts]};
    }
  };
}
