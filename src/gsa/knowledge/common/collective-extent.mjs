// Competing meanings of one action on an ordered population. A
// direction is a revisable prior. Count only *new* contributions.
import {enumerateAllocations} from './finite-allocations.mjs';
import {prepareContrast} from './prepared-contrast.mjs';
import {generation} from './generation.mjs';
export {infer as perceive} from './marked-networks.mjs';
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const order=a=>a.toSorted((i,j)=>i-j);
const indices=n=>Array.from({length:n},(_,i)=>i);
function touch(law,path,at){
  if(law==='single')return [path[at]];
  if(law==='whole')return path;
  return law==='prefix'?path.slice(0,at+1):path.slice(at);
}
function membership(x,i){
  const w=x.x.length;
  return [i%w,w+Math.floor(i/w)];
}
function amounts(x,list){
  const n=Array(x.x.length+x.y.length).fill(0);
  for(const i of list)for(const j of membership(x,i))n[j]++;
  return n;
}

export function chooseExtent(x,law,g,cost,options={}){
  const paid=new Set(x.activated),w=x.sites.length;
  const n=x.x.length+x.y.length;
  const room=k=>cost.budget.edges>=k+128&&g.spend('constraints',k);
  let nodes=0;
  const step=k=>{
    if(!cost.budget.search||!room(k))return false;
    cost.budget.search--;nodes++;return true;
  };
  if(!cost.budget.walks||!room(5*w+4*n))return {stop:'formation-limit'};
  cost.budget.walks--;
  const spent=amounts(x,x.activated),goal=x.limits.flat();
  if(spent.some((v,i)=>v>goal[i]))return {stop:'excess-contribution'};
  const useSlot=i=>!(options.dropFirstAxis&&i<x.x.length||options.dropSecondAxis&&i>=x.x.length);
  const max=new Map(goal.map((v,i)=>[i,useSlot(i)?v-spent[i]:w]));
  const min=new Map(goal.map((v,i)=>[i,useSlot(i)?v-spent[i]:0]));
  const groups=law==='single'?indices(w).map(i=>[i]):x.paths;
  const domains=[];
  for(const path of groups){
    const sequence=law==='suffix'?path.toReversed():path;
    const field=[{sites:[],terms:[]}];
    for(const [i,site]of sequence.entries()){
      if(law==='whole'?i!==sequence.length-1:paid.has(site))continue;
      if(!room(4*(i+1)))return {stop:'formation-limit'};
      const sites=sequence.slice(0,i+1).filter(v=>!paid.has(v));
      if(sites.length)field.push({site:sites.at(-1),sites,terms:sites.flatMap(v=>membership(x,v))});
    }
    domains.push(field);
  }
  const fields=domains.map((row,i)=>({i,permitted:indices(row.length)}))
    .toSorted((a,b)=>a.permitted.length-b.permitted.length);
  const {possible,incomplete}=enumerateAllocations({fields,least:min,most:max,
    claims:(i,v)=>domains[i][v].terms,room,step,
    measureMultiplicity:options.measureMultiplicity,unitContributions:options.unitContributions,
    retain:state=>room(2*state.length)?state.some(v=>v>0):undefined});
  const stats={nodes,worlds:possible.length,law};
  if(incomplete)return {stats,stop:'truncated-possibilities'};
  if(!possible.length)return {stats,stop:'no-agreement'};
  if(!room(3*fields.length*possible.length))return {stats,stop:'cost-limit'};
  const size=a=>a.reduce((s,v)=>s+Number(v>0),0);
  const best=possible.reduce((a,b)=>size(a)<=size(b)?a:b);
  const actions=best.flatMap((v,i)=>v?[domains[i][v].site]:[]);
  if(options.measureMultiplicity){
    if(!room(w*6+best.length))return {stats,stop:'cost-limit'};
    const terms=best.map((v,i)=>domains[i][v].terms);
    stats.projection=terms;
    stats.tallies=terms.map(t=>t.length-new Set(t).size);
    stats.paid={...cost.budget};
  }
  return {stats,actions,amounts:best.map((v,i)=>domains[i][v].sites.length)};
}

// Project the actual observable effect under *each* remaining law.
// An unchanged receipt is a rival, not evidence that touching succeeded.
function alternatives(x,site,g){
  if(!g.spend('links',x.sites.length*2+x.activated.length))return;
  const path=x.paths.find(a=>a.includes(site)),at=path.indexOf(site);
  const occupied=new Set(x.activated);
  if(!g.spend('comparisons',x.extent.length*(path.length*3+1)))return;
  return x.extent.map(law=>({law,change:order(touch(law,path,at).filter(i=>!occupied.has(i)))}));
}

export function prioritize(x,actions,g,cost,options={}){
  if(actions.length<1||cost.available<3)return;
  const starts=actions.slice(0,Math.min(cost.available-2,actions.length));
  const rows=[];
  for(const site of starts){
    if(!g.spend('formed',x.extent.length*3+1,1))return;
    const expected=alternatives(x,site,g);
    if(!expected)return;
    const possibility=expected.map(t=>t.change.join('.'));
    const left=possibility.filter(t=>t===possibility[0]).length;
    rows.push({first:site,second:null,expected,possibility,
      advantage:possibility.length-left,common:expected[0].change.length,
      risk:left,switches:0});
  }
  const pair=prepareContrast({starts:[null],project:()=>({continuations:rows}),
    forecast:(_,t)=>t});
  const best=pair?.best??rows[0];
  const chosen=options.noDiscrimination?rows[0]:best;
  return {site:chosen.first,expected:chosen.expected,
    all:rows.map(t=>[t.first,t.advantage]),preferred:best.first};
}

function reading(x,scene,g){
  if(!g.spend('inspected',x.sites.length*3))return;
  const ink=x.sites.map(([a,b])=>scene.rows[b]?.[a]);
  const active=ink.flatMap((v,i)=>v===x.base?[]:[i]);
  const hues=new Set(active.map(i=>ink[i]));
  if(hues.has(undefined)||hues.size>1||x.mark!=null&&active.some(i=>ink[i]!==x.mark))return;
  return {active,mark:ink[active[0]]};
}
export function reanchor(x,scene,menu,cost){
  const g=generation(cost,'retained-contribution');
  const r=reading(x,scene,g);
  if(!menu.includes(6)||!r||!same(x.activated,r.active))x.failed='lost-confirmation';
  return {continuing:true,work:g.stats,...x.failed&&{stop:x.failed}};
}

// Compare feasible action meanings before committing to a direction.
// The cost of a point-only plan is bounded below by the deficit on
// either axis. A bound can remove work, never serve as a prediction.
export function fitExtent(x,g,cost,options={}){
  let winner;
  const trials=[];
  if(!g.spend('comparisons',x.sites.length+x.extent.length))return;
  const need=x.limits.map(a=>a.reduce((n,v)=>n+v,0)-x.activated.length);
  const laws=x.extent.toSorted((a,b)=>Number(a==='single')-Number(b==='single'));
  for(const law of options.priorOnly?laws.slice(0,1):laws){
    if(law==='single'&&winner&&Math.min(...need)>winner.actions.length){
      trials.push({law,lower:Math.min(...need)});continue;
    }
    if(!g.spend('formed',1,1))return;
    const t=chooseExtent(x,law,g,cost,options);
    trials.push({law,...t.stats,...t.stop?{stop:t.stop}:{steps:t.actions.length}});
    if(t.stop&&t.stop!=='no-agreement')return {stop:t.stop,trials};
    if(!t.actions)continue;
    if(!winner||t.actions.length<winner.actions.length||
       t.actions.length===winner.actions.length&&t.stats.worlds<winner.stats.worlds)winner=t;
  }
  if(!winner)return {trials,stop:'no-agreement'};
  const first=winner.stats.law;
  x.extent=[first,...x.extent.filter(t=>t!==first)];
  return {...winner,trials};
}

export function construct(x,r,{remaining,cost},allows,g,options,why){
  if(!allows('projection','joint')||!allows('extent','rooted'))return;
  if(x.failed||cost.available<4){why.stop=x.failed??'comparison-limit';return}
  if(!x.plan){
    if(!x.activated.length&&options.reverseExtent)x.extent=['suffix','prefix','single','whole'];
    if(options.onlyPoint)x.extent=['single'];
    if(options.fixedExtent)x.extent=x.extent.slice(0,1);
    const search=fitExtent(x,g,cost,options);
    if(!search)return;
    why.search=search;
    if(!search.actions){why.stop=search.stop;return}
    if(options.rejectMultiple&&search.stats.tallies?.some(n=>n>0)){
      why.stop='multiplicity-withheld';return;
    }
    x.plan=search.actions;
  }else why.rechecked=true;
  if(x.plan.length>remaining){why.stop='insufficient-horizon';return}
  const picked=prioritize(x,x.plan,g,cost,options);
  if(!picked)return;
  const {site,expected}=picked;
  const order=[site,...x.plan.filter(v=>v!==site)];
  if(!g.spend('formed',order.length+x.sites.length+3,1))return;
  const steps=order.map(i=>({d:6,p:x.sites[i].slice()}));
  const effect='change-shared-quantities';
  const projected=amounts(x,[...x.activated,...expected[0].change]);
  const finish=same(projected,x.report.requirements);
  const test=!finish&&new Set(expected.map(t=>t.change.join('.'))).size>1;
  if(test&&(!cost.budget.probes||!cost.budget.investigations)){why.stop='test-limit';return}
  const evidence={effects:expected,projected,finish};
  why.planned={...picked,extent:x.extent.slice(),projected,finish,test,order};
  x.projection={effect,command:steps[0],test,site,evidence};
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps,earliest:steps.length,
    basis:[{id:r.id,operation:effect,remaining:r.law.missing,expected:evidence}],
    done:[r.law.missing],info:[{in:1,test:r.law.test}],
    ...test&&{measurement:{after:1,before:2,signal:effect,affects:[],alternative:'other-extent'}},
    exposure:test?1:0,sideEffects:['excess-contribution','invalid-prior'],terminal:finish,
    revalidated:!!why.rechecked};
}
export function anticipate(x,scene,command,cost){
  const p=x.projection;
  if(!p||command.d!==6||!same(command.p,p.command.p)||!cost.assess(0,x.sites.length+2))return;
  return {owned:true,test:p.test,inquiry:p.test,command,view:{
    change:p.evidence.finish?'credit':p.effect,expected:p.evidence,rival:'no-change'}};
}
export function reflect(x,before,after,t,cost){
  const g=generation(cost,'measure-extent');
  const fail=(stop,actual)=>({work:g.stats,status:actual?'contradicted':'unmeasured',
    stop,...actual&&{actual}});
  const sensed=reading(x,after,g),p=x.projection;
  if(!sensed||!p)return fail('lost-extent');
  const previous=new Set(x.activated);
  if(!g.spend('comparisons',x.sites.length*(x.extent.length+6)))return fail('comparison-limit');
  const changed=sensed.active.filter(i=>!previous.has(i));
  const actual={changed,readings:amounts(x,sensed.active)};
  if(sensed.active.length!==previous.size+changed.length)return fail('lost-support',actual);
  const prior=x.extent;
  const afterTest=t.view.expected.effects.filter(v=>same(v.change,changed)).map(v=>v.law);
  if(!afterTest.length||p.evidence.finish)return fail('unexpected-contribution',actual);
  x.extent=afterTest;
  x.activated=sensed.active;x.mark=sensed.mark;x.report.readings=actual.readings.slice();
  const replan=prior[0]!==afterTest[0];
  x.plan=replan?undefined:x.plan.filter(i=>i!==p.site);
  if(!x.plan?.length)x.plan=undefined;
  return {work:g.stats,status:'confirmed',actual,revision:{prior,afterTest,replan}};
}
