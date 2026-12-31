// Derive contingent operations from impediments to the model's own
// goals. A partial projection offers a capability, not a command.
// A real proposal requires a second, unrelaxed check, including every
// participant and every load at its current position.
import {accomplished,held,routeTasks,stamp,step} from './pledges.mjs';
import {actualClaims} from './conditional-claims.mjs';
import {reasoning} from './function-relations.mjs';
import {ConditionalMotion} from './conditional-motion.mjs';

const signature=t=>[t.from,t.site,...new Set(t.allowed.map(a=>a.kind))].join('/');
const presence=(s,t)=>t.allowed.find(u=>held(s,t.from,{site:t.site,holder:u.kind}))?.kind;
const term=(m,s,i)=>accomplished(m.g,s,{kind:'finish',i},m.rules);
const all=xs=>[...new Set(xs)];
const same=(s,current,i)=>s.agents[i]===current.agents[i]&&s.boxes[i].join()===current.boxes[i].join();

function actions(m,menu,remaining,budget,brain,options,record){
  const actors=Array.from(m.state.agents.keys());
  const work=actors.map(i=>new ConditionalMotion(m,i,menu,remaining,budget,brain,options));
  const contacts=new Map(),variants=actors.map(()=>[]);
  const agenda=new Map();
  function add(i,n){
    if(!n||variants[i].includes(n))return;
    variants[i].push(n);
    for(const t of n.claims){
      const key=signature(t);
      if(contacts.has(key))continue;
      contacts.set(key,t);
      const {from}=t;
      if(!agenda.has(from))agenda.set(from,[]);
      agenda.get(from).push(t);
    }
  }
  record.local=work.map(f=>f.counts);
  if(brain.has('residual')&&m.residual)
    for(const f of work)f.reconsider(m.residual[f.i]);
  for(const f of work){
    const n=f.finish();
    if(!n){record.unfinished=f.i;return}
    add(f.i,n);
  }
  record.deficits=work.flatMap(f=>variants[f.i][0].claims);
  const suppliers=new Map();
  // Include newly discovered requirements of suppliers themselves.
  // Seek one placement with several effects, and keep the competing
  // temporary placement if that avoids an otherwise circular demand.
  while(agenda.size){
    if(contacts.size+actors.length>12)return;
    const [i,newClaims]=agenda.entries().next().value;
    agenda.delete(i);
    const row=(suppliers.get(i)??[]).concat(newClaims);
    suppliers.set(i,row);
    const f=work[i];
    function offer(xs){
      const satisfies=s=>xs.every(t=>presence(s,t));
      const support=f.find(satisfies);
      if(!support)return false;
      add(i,support);
      if(brain.has('concurrent')){
        const target=s=>term(m,s,i)&&satisfies(s);
        if(!variants[i].some(n=>target(n.state)))add(i,f.find(target));
      }
      return true;
    }
    const combined=offer(row);
    if(row.length>1&&(!combined||variants[i].filter(n=>row.every(t=>presence(n.state,t)))
        .every(n=>n.claims.length)))for(const one of row)offer([one]);
  }
  const facts=[...contacts.values()];
  record.facts=facts.map(t=>({from:t.from,site:t.site,holders:all(t.allowed.map(u=>u.kind))}));
  const atom=t=>actors.length+facts.findIndex(k=>signature(k)===signature(t));
  const partial=[];
  for(const [i,entries]of variants.entries())for(const n of entries){
    if(!n.depth)continue;
    const consumed=all(n.claims.map(atom));
    const produces=[],removes=[],requirements=[];
    const finish=term(m,n.state,i);
    (finish?produces:removes).push(i);
    for(const t of facts){
      if(t.from!==i)continue;
      const holder=presence(n.state,t);
      if(!holder)removes.push(atom(t));
      else {
        produces.push(atom(t));
        requirements.push({from:t.from,site:t.site,holder});
      }
    }
    if(!produces.length)continue;
    const kind=!finish?'prepare':requirements.length?'provide':'finish';
    if(kind==='provide'&&!brain.has('coeffect')){
      removes.push(...produces.splice(1));
      requirements.length=0;
    }
    if(kind==='prepare'&&!brain.has('temporary'))continue;
    const task={i,kind:finish&&!requirements.length?'finish':kind,requirements};
    const candidate={task,consumed,produces,removes:brain.has('sideEffects')?removes:[],
      ...work[i].proof(n)};
    if(!partial.some(x=>x.i===i&&x.produces.join()===produces.join()&&
      x.consumed.join()===consumed.join())){
      partial.push(candidate);
    }
  }
  partial.sort((a,b)=>b.produces.length-a.produces.length||a.ops.length-b.ops.length);
  const initial=actors.filter(i=>term(m,m.state,i)).concat(facts.filter(t=>presence(m.state,t)).map(atom));
  record.model={initial,operators:partial,goals:actors};
  if(partial.length>18)return;
  const order=brain.infer('realization',new Set(['goals','effects','incompatible']),{
    initial,goal:actors,preconditions:partial.map(x=>x.consumed),
    additions:partial.map(x=>x.produces),removals:partial.map(x=>x.removes)
  },'satisfy-the-remaining-goals-with-compatible-effects');
  record.order=order;
  if(!order?.length)return;
  return order.map(j=>partial[j]);
}

function recheck(m,s,menu,budget,candidate,remaining){
  const {i,ops,task}=candidate;
  if(s.turn!==i&&!menu.includes(6)&&(!menu.includes(5)||s.agents.length!==2))return;
  const directions=s.turn===i?ops:[-1-i,...ops];
  if(directions.length>remaining)return;
  const program=[];
  for(const d of directions){
    if(d>0&&!menu.includes(d)||!budget.edges||m.tried.get(stamp(s))?.has(d))return;
    budget.edges--;
    s=step(m.g,s,d,m.rules);
    if(!s)return;
    program.push({d,state:s,task});
  }
  if(accomplished(m.g,s,task,m.rules))return program;
}

function realize(m,menu,remaining,budget,brain,sequence,record){
  const program=[],cost=[];
  let s=m.state;
  for(const candidate of sequence){
    const {i,task}=candidate;
    if(accomplished(m.g,s,task,m.rules))continue;
    const at=program.length,before={...budget};
    const left=remaining-at;
    let path=same(s,m.state,i)&&recheck(m,s,menu,budget,candidate,left);
    const reroute=!path;
    if(!path&&brain.has('reconnect')){
      path=routeTasks(m.g,s,[task],menu,left,budget,m.rules,m.tried)?.program;
    }
    if(!path){
      record.blocked={at,task,reroute};
      return;
    }
    const rejected=path.findIndex(({d},k)=>d>0&&!menu.includes(d)||
      m.tried.get(stamp(k?path[k-1].state:s))?.has(d));
    if(rejected>=0){
      record.blocked={at:at+rejected,task,reroute,reason:'unavailable'};
      return;
    }
    program.push(...path);
    s=path.at(-1).state;
    cost.push({i,at,kind:task.kind,steps:path.length,reroute,
      expanded:before.search-budget.search,edges:before.edges-budget.edges});
  }
  if(!program.length||!s.agents.every((_,i)=>term(m,s,i)))return;
  const construction=actualClaims(m,program,budget);
  if(construction)return {program,cost,construction};
}

export function reconstruct(m,q,budget,options,menu,remaining){
  const brain=reasoning(q,options);
  const prior={...budget};
  const record={events:brain.events};
  const sequence=actions(m,menu,remaining,budget,brain,options,record);
  const plan=sequence&&realize(m,menu,remaining,budget,brain,sequence,record);
  record.status=plan?'verified':record.blocked?'unrealized':!budget.walks||!budget.search||
    !budget.tests||budget.edges<4?'bounded':'unresolved';
  record.used=Object.fromEntries(Object.entries(prior).map(([k,v])=>[k,v-budget[k]]));
  return {plan,record};
}
