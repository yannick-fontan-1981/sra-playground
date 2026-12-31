import {landscape} from './supports.mjs';
// Demand an effect at a place. Work backwards through possible changes
// of one resource; neither the number of different skills needed nor the
// identity of their holders is given to the reconstruction.
import {projection,codeOf} from '../../factors/role-dynamics.mjs';
import {reasoning} from './function-relations.mjs';
import {suppliers,contactPlaces} from './backward-supply.mjs';
import {jointProvision} from './joint-effects.mjs';

const reverse=[0,2,1,4,3];
const directions=[1,2,3,4];
const adjacent=(g,x)=>directions.map(d=>g.step[d][x]).filter(y=>y>=0);
const distinct=values=>[...new Set(values)];

function types(m){
  const laws=[],owners=[],index=new Map();
  for(const [actor,row]of m.live.entries())for(const law of row){
    const key=codeOf(law);
    if(!index.has(key)){index.set(key,laws.length);laws.push(law)}
    owners.push([index.get(key),actor,m.candidates[actor].indexOf(law)]);
  }
  return {laws,owners};
}

// Reconstruct a possible adjacent preimage from a direction of the
// load. Swap, follow and precede need not be available at the same
// place. Validate each conjectured transformation in the current
// transition model with irrelevant mobile occupants projected out.
export function adjacentPreimage(g,from,target,d,law){
  if(law.permute)return {actor:target,op:reverse[d]};
  if(!law.translation||law.ignore==='crates')return;
  const polarity=Math.sign(law.from?.[0]);
  const pose=contactPlaces(g.step,target,d,polarity);
  if(pose?.from===from)return {actor:pose.actor,next:pose.next,op:d};
}
function supportsEdge(g,s,from,target,wet,pose,law){
  const local={...s,turn:0,agents:[pose.actor],crates:[from],mirrors:[],threats:[]};
  const result=projection(g,local,pose.op,law);
  if(result.risk||result.state===local)return false;
  return wet?result.state.bridges.includes(target):result.state.crates.includes(target);
}
// Recover a witness from a scalar minimum with lexicographic tie costs.
// Low digits encode column choices, one digit for each row. This applies
// only on the small integral domain checked here. For all other inputs,
// keep the initial qualifying assignment, not an approximate witness.
export function pricedCover(cover,q){
  const rows=cover.fields.map(t=>new Map(t.options));
  const ids=[...new Set(rows.flatMap(row=>[...row.keys()]))].sort((x,y)=>x-y);
  if(!rows.length||rows.length>6||ids.length>10||ids.length<rows.length)return;
  if(!rows.every((r,i)=>r.has(cover.chosen[i])))return;
  const old=rows.reduce((s,r,i)=>s+r.get(cover.chosen[i]),0);
  if(!Number.isSafeInteger(old)||old<=0)return;
  const base=ids.length+1,scale=base**rows.length;
  const costs=rows.map((row,i)=>ids.map((id,j)=>{
    const steps=row.get(id)??(old+1);
    if(!Number.isSafeInteger(steps)||steps<0)return NaN;
    return scale*steps+(j+1)*base**(rows.length-1-i);
  }));
  if(!costs.every(r=>r.every(x=>Number.isSafeInteger(x*rows.length))))return;
  const goal='minimumCost:r';
  const form=q.lookup?.(goal,['costs:matrix']);
  const result={goal,old,ids,initial:cover.chosen};
  if(!form)return {...result,status:'unretrieved'};
  const answer=q.ask(form.output,{[form.inputs[0]]:costs},'reduce-cost-of-simultaneous-supply');
  const n=answer.value;
  if(!Number.isSafeInteger(n))return {...result,status:answer.status};
  const chosen=rows.map((_,i)=>ids[Math.floor(n/base**(rows.length-1-i))%base-1]);
  const price=Math.floor(n/scale);
  if(price>old||new Set(chosen).size!==rows.length||!rows.every((r,i)=>r.has(chosen[i]))||
      rows.reduce((v,r,i)=>v+r.get(chosen[i]),0)!==price)return {...result,status:'invalid'};
  return {...result,status:price<old?'improved':'equal',price,chosen:price<old?chosen:cover.chosen};
}

export function traceSupply(m,sites,region,wet,brain,budget,settings={}){
  const {g,state:s}=m;
  const {laws,owners}=types(m);
  const stock=s.crates.flatMap((at,id)=>region(at)?[{id,at}]:[]);
  if(!stock.length||!sites.length||!laws.length||laws.length>12)return;
  const needs=sites.map(site=>({site,stock})),edges=new Map();
  let used=0,cut=false,rejected=0;
  const projected=new Map(),verified=new Set();
  const before=budget.tests;
  function check(edge){
    if(verified.has(edge))return;
    verified.add(edge);
    const {from,target}=edge;
    edge.answers=edge.answers.filter(answer=>{
      if(budget.tests<=0||budget.edges<=0||used>=2048){cut=true;return false}
      budget.tests--;budget.edges--;used++;
      return supportsEdge(g,s,from,target,wet(target),answer,laws[answer.j]);
    });
    if(!edge.answers.length)rejected++;
  }
  function step(request,target,dir){
    const from=g.step[dir][target];
    if(!(from>=0)||!region(from)||from===target||cut)return;
    const key=from*g.count+target;
    if(!projected.has(key)){
      const answers=[];
      for(const [j,law]of laws.entries()){
        if(settings.noExchangeMotion&&law.permute)continue;
        const p=adjacentPreimage(g,from,target,reverse[dir],law);
        if(!p||!region(p.actor)||p.next!=null&&!region(p.next))continue;
        answers.push({...p,j});
      }
      const edge={from,target,answers};
      projected.set(key,edge);
      if(answers.length){
        if(!edges.has(from))edges.set(from,[]);
        edges.get(from).push(edge);
        if(settings.eagerSources)check(edge);
      }
    }
    if(projected.get(key)?.answers.length)return from;
  }
  let cover;
  const evidence=()=>({sites,stock,cover,projections:used,checks:before-budget.tests,owners,
    rejected,addresses:projected.size});
  for(let pass=0;pass<4;pass++){
    const fields=[];
    cover=suppliers(needs,step,budget,brain,(_,field)=>fields.push(field));
    if(cut||cover.status!=='possible')return {evidence:evidence(),status:cut?'limited':cover.status};
    if(settings.priceSupply&&settings.consult){
      const certificate=pricedCover(cover,settings.consult);
      if(certificate)cover.price=certificate;
      if(certificate?.chosen)cover.chosen=certificate.chosen;
    }
    const obligations=[];
    let broken=false;
    for(const [i,id]of cover.chosen.entries()){
      const field=fields[i];
      let at=s.crates[id];
      while(field.get(at)>0){
        const choices=(edges.get(at)??[]).filter(t=>t.answers.length&&field.get(t.target)===field.get(at)-1);
        // Preserve one witness of a relaxed route. The full simulation
        // can change the order or use a different object for this effect.
        const edge=choices[0];
        if(!edge){broken=true;break}
        check(edge);
        if(cut)return {evidence:evidence(),status:'limited'};
        if(!edge.answers.length){broken=true;break}
        obligations.push({...edge,id,site:sites[i]});
        at=edge.target;
      }
      if(broken)break;
    }
    if(!broken)return {evidence:evidence(),laws,owners,obligations,fields,status:'possible'};
  }
  return {evidence:evidence(),status:'limited'};
}

// Group uses only when a common persistent law supplies every one of
// them. Alternatives with identical coverage stay live. A holder may
// revisit a function over time but cannot carry two different laws.
export function delegate(m,trace,brain,ledger,options={}){
  const {owners,obligations:steps,laws}=trace;
  if(!steps?.length)return;
  const combinations=steps.map(e=>({slot:0,providers:distinct(e.answers.map(p=>p.j))}));
  const picked=jointProvision(brain,combinations,'cover-all-required-motions');
  if(!picked||picked.length>m.state.agents.length)return;
  const roles=picked.map(k=>steps.flatMap((t,i)=>combinations[i].providers.includes(k)?[i]:[]));
  const abilities=[];
  for(const [j]of laws.entries()){
    for(const [r,indices]of roles.entries()){
      if(indices.every(n=>combinations[n].providers.includes(j)))abilities.push([j,r]);
    }
  }
  const coverage={picked,roles,abilities};
  if(options.unspecified){
    const useful=new Set(abilities.map(([j])=>codeOf(laws[j])));
    const live=m.live.map(row=>row.filter(law=>useful.has(codeOf(law))));
    if(live.every(row=>row.length))return {coverage,live};
    return;
  }
  const {g,state:s}=m;
  const origins=steps[0].answers.map(t=>t.actor);
  const distance=i=>Math.min(...origins.map(t=>Math.abs(t%g.w-i%g.w)+
    Math.abs(Math.floor(t/g.w)-Math.floor(i/g.w))));
  const priority=s.agents.map((_,i)=>i).sort((a,b)=>distance(s.agents[a])-distance(s.agents[b]));
  if(options.swapPriority)priority.reverse();
  // Earlier obligations get the last choice in the alternating-path
  // matching. Their identity is derived from the upstream provider.
  const jobs=roles.map((_,i)=>i).sort((a,b)=>roles[b][0]-roles[a][0]);
  const {value:assignment,carry:matches}=ledger.ask('team.allocation',{
    'skill.projections':abilities,'skill.holders':owners,'skill.key':[0,0],
    'team.priority':priority,'team.jobs':jobs
  },'contact-chain-roles');
  if(!assignment||!matches)return;
  const actors=roles.map((_,i)=>priority[assignment[jobs.indexOf(i)]]);
  const live=m.live.map((row,actor)=>{
    const role=actors.indexOf(actor);
    if(role<0)return row;
    const eligible=row.filter(x=>matches.some(([,r,j,k])=>r===role&&actor===j&&x===m.candidates[j][k]));
    return options.oneCapability?eligible.slice(0,1):eligible;
  });
  if(live.every(row=>row.length))return {coverage,live,actors,priority};
}

function connectors(g,map,source,request){
  const wanted=new Set(request.sites.map(x=>map.classes[x]));
  return map.material.flatMap((v,k)=>{
    if(v!==2)return [];
    const around=adjacent(g,k);
    return around.some(x=>map.classes[x]===source)&&around.some(x=>wanted.has(map.classes[x]))?[k]:[];
  });
}

export function enableApproach(m,question,request,q,budget,options){
  if(!budget.probes||!budget.tests||!budget.edges)return;
  const {g,state:s}=m;
  const {map,source}=question;
  const region=x=>map.classes[x]===source;
  if(!s.agents.every(region)||!s.crates.some(region)||request.sites.some(region))return;
  const wet=x=>map.material[x]===2;
  const choices=connectors(g,map,source,request);
  if(!choices.length||choices.length>4)return;
  const brain=reasoning(q,options);
  budget.probes--;
  for(const at of choices){
    const trace=traceSupply(m,[at],region,wet,brain,budget,options);
    if(!trace||trace.status!=='possible')continue;
    const result=delegate(m,trace,brain,q,options);
    if(!result)continue;
    const {live,coverage,actors,priority}=result;
    return {live,proof:{...trace.evidence,alternatives:choices,obligations:trace.obligations,
      coverage,actors,priority,events:brain.events,options:live.map((row,i)=>row.map(x=>m.candidates[i].indexOf(x)))}};
  }
}

// A missing connection to the effect of an unresolved control can
// itself create a demand. This test does not require a prior count of
// missing resources or the hand-authored contact decomposition.
export function inaccessible(m,open){
  const {g,state:s}=m;
  if(!open.length||!s.agents.length||!s.crates.length)return;
  const map=landscape(m);
  if(!map)return;
  const origin=s.agents[s.turn],source=map.classes[origin];
  const here=x=>map.classes[x]===source;
  if(source<0||map.material[origin]!==1||!s.agents.every(here)||!s.crates.some(here))return;
  const remote=open.filter(r=>!r.from&&r.sites.length&&r.sites.every(x=>!here(x)));
  const opportunities=[];
  for(const item of remote){
    const sites=connectors(g,map,source,item);
    if(sites.length&&sites.length<=4)opportunities.push({subject:item,sites});
  }
  if(!opportunities.length)return;
  const [first]=opportunities.sort((a,b)=>a.sites.length-b.sites.length);
  return {map,source,subject:first.subject,explanation:{
    from:origin,resources:s.crates.filter(here),choices:first.sites,
    consumers:first.subject.sites,alternatives:opportunities.map(r=>r.subject.i)}};
}
