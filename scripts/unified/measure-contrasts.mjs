import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {read,digest,evidence,save,game} from './harness.mjs';
import {bench,signature} from './interventions.mjs';
import {prefix,inputs} from './public-reversal.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {courses,project,certify} from '../../src/gsa/factors/contrast-routes.mjs';
import {uniformCuts,fits} from '../../src/gsa/factors/contrast-catalogue.mjs';
import {allocations} from './invent-contrasts.mjs';
import {extent} from '../../src/gsa/factors/witness-scope.mjs';

export function freeze(origin){
  const {actor,facts}=origin,n=actor.area;
  const catalogue=allocations(2*n);
  const learned=facts.seen.map(t=>({answer:t.answer,features:extent(t.n,n,[t.n,n-t.n])}));
  const cuts=fits(uniformCuts(catalogue.map(t=>t.features)),learned);
  const contact={...origin,cuts};
  const motions=facts.motions.filter(([k])=>facts.menu.includes(k));
  const plans={};
  for(const mode of ['component','material'])plans[mode]=courses(contact,motions,facts.position,{mode});
  const probes=[];
  for(const [mode,p]of Object.entries(plans))for(const route of p.experiments){
    if(probes.some(t=>digest(t.route)===digest(route)))continue;
    probes.push({mode,route});
  }
  const root=project(contact,facts.position,'component');
  assert(root);
  return {root,contact,plans,probes};
}
export async function restore(b,state,index,before){
  let exact=true;
  for(const prior of [...before].reverse()){
    if(!state.canUndo){exact=false;break}
    b.costs.attempted++;
    state=await b.call({action:'undo'});
    if(signature(state)!==prior){exact=false;break}
    b.costs.undo++;
  }
  if(!exact){b.costs.rebuild++;state=await b.prefix(index)}
  assert.equal(signature(state),b.expected(index));
  return state;
}
export async function main(dir){
  const {row,u}=inputs(dir),h=dispatcher(row.seed),b=bench(h,row);
  try{
    const origin=await prefix(b,row,u),{facts}=origin;
    assert.equal(digest(facts),read(evidence+'U548b-origin.json').proof);
    const {root,contact,plans,probes}=freeze(origin),n=contact.cuts.length;
    const locked=digest({facts,plans,probes});
    const {index}=facts,level=row.steps[index-1].level;
    const left=game.get(row.code).budgets[level-1]-row.steps.slice(0,index).filter(t=>t.level===level).length;
    const records=[];
    let state=origin.state;
    for(const {mode,route}of probes){
      const trace=[],before=[];
      let previous=root,reason='observed';
      for(const t of route){
        if(!state.availableActionIds.includes(t.action)){reason='unavailable';break}
        if(before.length>=left){reason='budget';break}
        before.push(signature(state));
        state=await b.call({action:t.action});
        if(state.state!=='NOT_FINISHED'||state.level!==level){reason='terminal';break}
        const result=certify(contact,t,previous,state.frame);
        const visible=scan(state.frame).kinds.get(contact.actor.kind)??[];
        const copy=visible.some(o=>key(o.p)!==key(t.position));
        trace.push({action:t.action,position:t.position,portion:t.portion,split:t.split,
          hash:signature(state),copy,...result});
        if(copy||!result.ok){reason=copy?'other actor':result.reason;break}
        previous=t;
      }
      const total=trace.at(-1),asked=route.at(-1);
      const known=reason==='observed'&&total.response!=null;
      const leftRules=known?asked.votes.filter(v=>v===total.response).length:n;
      state=await restore(b,state,index,before);
      records.push({mode,length:route.length,paid:before.length,trace,reason,known,leftRules,restored:signature(state)});
    }
    assert.equal(locked,digest({facts,plans,probes}));
    const restored=signature(state);
    for(let j=index;j<row.steps.length;j++)state=await b.advance(j);
    const record={protocol:digest(read(evidence+'U548a-protocol.json')),parent:row.hash,origin:digest(facts),
      locked,n,plans,probes,left,records,costs:b.costs,restored,closing:signature(state),proof:digest(records)};
    if(process.argv.includes('--save'))save(evidence+'U548c-access.json',record);
    console.log(record.proof,locked);
    for(const [k,v]of Object.entries(plans))console.log(k,JSON.stringify({...v,experiments:v.experiments.length}));
    for(const t of records)console.log(t.mode,t.length,t.reason,t.trace.at(-1)?.portion,t.trace.at(-1)?.response,t.leftRules);
    console.log(record.n,record.left,JSON.stringify(b.costs));
  }finally{h.close()}
}
if(import.meta.main)await main(process.argv[2]);
