// Offline composition of experimental repertoires. No scene, score,
// trajectory or game name is supplied to the subject of the experiment.
import {library} from '../../src/gsa/knowledge/atlas/library.mjs';
import {digest} from './harness.mjs';

const families=['world','reasoning','mobilization'];
const rules=new Map(library.map(f=>[f.id,f]));
export const allForms=[...rules.keys()];

export function profile(ids){
  const kinds=Object.groupBy(ids,id=>rules.get(id).family);
  const topics=Object.groupBy(ids,id=>rules.get(id).topic);
  return {size:ids.length,counts:families.map(f=>kinds[f]?.length??0),
    topics:Object.fromEntries(Object.entries(topics).map(([k,v])=>[k,v.length]))};
}

// Largest remainders in the three families, then cover subjects and
// effect types within each family. The seed resolves otherwise equal draws.
export function draw(n,seed,{include=[],exclude=[]}={}){
  const used=new Set(include),blocked=new Set(exclude);
  if(!Number.isInteger(n)||n<0||n>rules.size||!Number.isInteger(seed)||
    used.size!==include.length||include.some(id=>blocked.has(id)||!rules.has(id))||
    exclude.some(id=>!rules.has(id)))throw Error('Invalid subset');
  const quotas=families.map(name=>{
    const pool=library.filter(f=>f.family===name);
    const exact=n*pool.length/rules.size;
    return {pool,quota:Math.floor(exact),rest:exact%1};
  });
  const left=n-quotas.reduce((sum,k)=>sum+k.quota,0);
  for(const t of quotas.toSorted((a,b)=>b.rest-a.rest).slice(0,left))t.quota++;
  for(const {pool,quota}of quotas){
    const topics=new Map(),types=new Map();
    const extend=f=>{
      topics.set(f.topic,(topics.get(f.topic)??0)+1);
      types.set(f.effect.type,(types.get(f.effect.type)??0)+1);
      used.add(f.id);
    };
    const fixed=pool.filter(f=>used.has(f.id));
    fixed.forEach(extend);
    const available=pool.filter(f=>!blocked.has(f.id)&&!used.has(f.id));
    const order=new Map(available.map(f=>[f.id,digest([seed,f.id])]));
    if(quota<fixed.length||available.length<quota-fixed.length)throw Error('Insufficient forms');
    for(let i=fixed.length;i<quota;i++){
      available.sort((a,b)=>(topics.get(a.topic)??0)-(topics.get(b.topic)??0)||
        (types.get(a.effect.type)??0)-(types.get(b.effect.type)??0)||
        (order.get(a.id)<order.get(b.id)?-1:1));
      extend(available.shift());
    }
  }
  return allForms.filter(id=>used.has(id));
}

// Match the number in each subject, preserving even a concentration on
// one subject. Prefer the same result type when the pool allows it.
export function peers(ids,avoid=ids){
  const missing=new Set(avoid),kept=new Set();
  for(const id of ids){
    const form=rules.get(id);
    const pool=library.filter(t=>t.family===form.family&&t.topic===form.topic&&
      !missing.has(t.id)&&!kept.has(t.id));
    const choice=pool.find(t=>t.effect.type===form.effect.type)??pool[0];
    if(!choice)throw Error('Subject exhausted');
    kept.add(choice.id);
  }
  return allForms.filter(id=>kept.has(id));
}

// Union of the successful applications BEFORE the very first command
// on each public native opening, rederived by verifyStudy on the full run.
export const initialForms=[
  "mobilization.attention.coverage",
  "mobilization.continuity.temporal",
  "mobilization.inquiry.worst",
  "mobilization.protection.funding",
  "reasoning.analogy.agreement",
  "reasoning.constraints.hall",
  "reasoning.constraints.hitting",
  "reasoning.constraints.inject",
  "reasoning.evidence.certificate",
  "reasoning.factor.join",
  "reasoning.factor.rectangular",
  "reasoning.navigation.weighted",
  "reasoning.planning.strips",
  "reasoning.planning.threats",
  "world.flow.demand",
  "world.geometry.ray",
  "world.goal.binding",
  "world.goal.links",
  "world.goal.occupy",
  "world.network.quotient",
  "world.shapes.hollow",
  "world.symmetry.colorRenaming",
  "world.terrain.bridge"
];

export function varieties(core){
  const arms={
    allRecorded:allForms,onlyRecorded:core,peerSubjects:peers(core),
    openingOnly:initialForms,openingMatched:[...initialForms,...peers(core.filter(id=>!initialForms.includes(id)),core)],
    otherForms:allForms.filter(id=>!core.includes(id)),bareAtlas:[]
  };
  for(const n of [100,300]){
    arms['coreA'+n]=draw(n,1,{include:core});
    arms['coreB'+n]=draw(n,2,{include:core});
    arms['peers'+n]=draw(n,1,{exclude:core});
    arms['initA'+n]=draw(n,1,{include:initialForms});
    arms['initB'+n]=draw(n,2,{include:initialForms});
    arms['freeA'+n]=draw(n,1);
    arms['freeB'+n]=draw(n,2);
  }
  const removed=Object.fromEntries(core.map((id,i)=>['omit'+(i+1),id]));
  for(const [key,id]of Object.entries(removed))arms[key]=allForms.filter(k=>k!==id);
  return {arms,removed};
}

// Follow-up after the two 300-form series with identical opening
// prerequisites diverged. Keep 300 slots, the same family and the same
// topic at every exchange. Repeat all substitutions on both backgrounds.
export function cross(core,arms=varieties(core).arms){
  const a=arms.initA300,b=arms.initB300;
  const delta=a.filter(k=>core.includes(k)&&!b.includes(k));
  if(delta.length!==4||b.some(k=>core.includes(k)&&!a.includes(k)))throw Error('Unexpected backgrounds');
  const exchanges=[];
  for(const id of delta){
    const f=rules.get(id);
    const slots=b.filter(k=>!a.includes(k)&&!core.includes(k)&&
      rules.get(k).family===f.family&&rules.get(k).topic===f.topic);
    const place=slots.find(k=>rules.get(k).effect.type===f.effect.type)??slots[0];
    if(!place||exchanges.some(t=>t.place===place))throw Error('No matched original slot');
    exchanges.push({id,place});
  }
  const controls={};
  for(const [group,ids]of [['A',a],['B',b]])for(let i=0;i<16;i++){
    const kept=new Set(ids);
    for(const [j,{id,place}]of exchanges.entries()){
      kept.delete(id);kept.delete(place);
      kept.add(i&(1<<j)?id:place);
    }
    controls['mix'+group+i]=allForms.filter(k=>kept.has(k));
  }
  return {exchanges,controls};
}
