import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {read,digest,evidence,save,game,sum} from './harness.mjs';
import {bench,signature} from './interventions.mjs';
import {prefix,inputs} from './public-reversal.mjs';
import {freeze,restore} from './measure-contrasts.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {auditWider,broaden} from '../../src/gsa/factors/other-witnesses.mjs';

export function prepare(contact){
  const {facts}=contact,motions=facts.motions.filter(([k])=>facts.menu.includes(k));
  const plans={},paths=new Map();
  for(const mode of ['component','material']){
    const plan=plans[mode]=broaden(contact,facts.position,motions,mode);
    for(const r of plan.routes){
      const commands=r.map(t=>t.action).join('/');
      if(!paths.has(commands))paths.set(commands,{});
      paths.get(commands)[mode]=r;
    }
  }
  const probes=[...paths.values()].sort((a,b)=>(a.component??a.material).length-(b.component??b.material).length);
  return {plans,probes:probes.slice(0,40),cut:Math.max(0,probes.length-40)};
}
export async function main(dir){
  const {row,u}=inputs(dir),h=dispatcher(row.seed),b=bench(h,row);
  try{
    const origin=await prefix(b,row,u),{facts}=origin;
    assert.equal(digest(facts),read(evidence+'U548b-origin.json').proof);
    const {root,contact}=freeze(origin),n=contact.cuts.length;
    const plan=prepare(contact),locked=digest({facts,plan});
    const {index}=facts,level=row.steps[index-1].level;
    const left=game.get(row.code).budgets[level-1]-row.steps.slice(0,index).filter(t=>t.level===level).length;
    const records=[];
    let state=origin.state;
    for(const versions of plan.probes){
      const route=versions.component??versions.material;
      const trace=[],before=[];
      let previous=root,reason='observed';
      for(const t of route){
        if(!state.availableActionIds.includes(t.action)){reason='unavailable';break}
        if(before.length>=left){reason='budget';break}
        before.push(signature(state));
        state=await b.call({action:t.action});
        if(state.state!=='NOT_FINISHED'||state.level!==level){reason='terminal';break}
        const result=auditWider(contact,t,previous,state.frame);
        const visible=scan(state.frame).kinds.get(contact.actor.kind)??[];
        const copy=visible.some(o=>key(o.p)!==key(t.position));
        trace.push({action:t.action,position:t.position,portion:t.portion,split:t.split,
          hash:signature(state),unchanged:signature(state)===before.at(-1),copy,...result});
        if(!result.ok||copy){reason=!result.ok?result.reason:'other actor';break}
        previous=t;
      }
      const total=trace.at(-1),asked=route.at(-1);
      const known=reason==='observed'&&total.response!=null;
      const reduced=Object.fromEntries(Object.entries(versions).map(([k,r])=>[k,
        known?r.at(-1).votes.filter(v=>v===total.response).length:n]));
      state=await restore(b,state,index,before);
      records.push({length:route.length,paid:before.length,trace,reason,known,split:!!asked.split,
        reduced,unseen:!!asked.newMaterial,restored:signature(state)});
    }
    assert.equal(locked,digest({facts,plan}));
    const restored=signature(state);
    for(let j=index;j<row.steps.length;j++)state=await b.advance(j);
    const counts={tests:records.length,actions:sum(records,t=>t.paid),
      informative:records.filter(t=>t.split).length,replies:records.filter(t=>t.known).length,
      measures:records.filter(t=>t.known&&t.split).length,
      failedStill:records.filter(t=>!t.known&&t.trace.at(-1)?.still).length,
      same:records.filter(t=>!t.known&&t.trace.at(-1)?.unchanged).length};
    const record={protocol:digest(read(evidence+'U549a-protocol.json')),parent:row.hash,origin:digest(facts),
      locked,n,plan,left,records,counts,costs:b.costs,restored,closing:signature(state),proof:digest(records)};
    if(process.argv.includes('--save'))save(evidence+'U549b-other.json',record);
    console.log(record.proof,locked);
    for(const [k,v]of Object.entries(plan.plans))console.log(k,JSON.stringify({...v,routes:v.routes.length}));
    for(const t of records)console.log(t.length,t.reason,t.trace.at(-1)?.portion,t.trace.at(-1)?.response,t.reduced);
    console.log(record.n,plan.cut,JSON.stringify(b.costs),JSON.stringify(counts));
  }finally{h.close()}
}
if(import.meta.main)await main(process.argv[2]);
