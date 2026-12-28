// Abstract transfer tasks built independently of any game or successful
// demonstration. Only known constraints are supplied to the planner.
// Exhaustive enumeration grades the sealed plan and never guides a step.
import assert from 'node:assert/strict';
import {relays} from '../../src/gsa/factors/relays.mjs';
import {recoverable} from '../../src/gsa/factors/revisable-study.mjs';
import {read,save,evidence,digest,sum} from './harness.mjs';

export function stream(seed){
  let x=seed;
  return n=>{
    x=(x+0x6d2b79f5)>>>0;
    let t=Math.imul(x^(x>>>15),x|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return Math.floor(((t^(t>>>14))>>>0)*n/4294967296);
  };
}
// Directed networks with handoffs, optional staging and asymmetric prices.
// A transfer can enable or consume permission for a later leg. Nothing in
// the common library assumes a row-major grid, a colour or a delivery site.
export function generated(seed){
  const next=stream(seed+51);
  const actors=2+next(4),sites=4+next(4),access=next(2);
  const sitesOf=Array.from({length:sites},(_,j)=>j);
  const roles=Array.from({length:actors},(_,j)=>j);
  const arcs=[];
  function add(from,to,by,need,write,cost,hazard){
    arcs.push({from,to,by,need,write,cost,hazard});
  }
  for(let i=0;i<sites-1;i++){
    for(const j of sitesOf.slice(i+1)){
      if(j!==i+1&&next(3))continue;
      for(let k=0;k<1+next(2);k++){
        const detached=next(7)===0;
        const by=detached?null:roles[next(actors)];
        const need=next(3)-1,write=next(3)-1;
        add(i,j,by,need,write,1+next(3),next(4));
      }
    }
    if(i&&next(2))add(i,next(i),next(actors),-1,-1,1,next(2));
  }
  const recipients=roles.slice(1).filter(()=>next(4)>0);
  if(!recipients.length)recipients.push(1);
  return {sites,actors,access,arcs,recipients,goal:sites-1,required:next(3)-1,
    budget:3+next(7),riskLimit:next(9),weight:next(3)};
}
function policy(task,mode,opening,spent){
  const {arcs,recipients,budget,goal,required,weight,riskLimit}=task;
  const {owner:from,site,access}=opening;
  const permissions=mode!=='fixed'&&mode!=='neither';
  const routes=arcs.map((a,j)=>({command:j,project(s){
    if(a.from!==s.site||a.need>=0&&a.need!==s.access)return;
    if((mode==='direct'||mode==='neither')&&a.to!==goal)return;
    const next=permissions&&a.write>=0?a.write:s.access;
    return {cost:a.cost,risk:a.hazard,state:{site:a.to,access:next}};
  }}));
  const plan=relays({site,access},{from,site,recipients,operators:()=>routes,
    identify:s=>[s.site,s.access],
    advance:(s,i,j,z)=>({site:z.state.site,by:arcs[j].by}),
    accept:(s,p)=>p===goal&&(required<0||s.access===required),
    remaining:budget-spent,riskLimit,riskWeight:weight,limit:4096});
  assert.equal(plan.cut,false);
  return plan;
}
export function ledger(task,source,j){
  const a=task.arcs[j];
  if(a.from!==source.site)return;
  if(a.need!==-1&&a.need!==source.access)return;
  if(a.cost+source.cost>task.budget||a.hazard+source.risk>task.riskLimit)return;
  return {owner:a.by==null?source.owner:a.by,site:a.to,
    access:a.write===-1?source.access:a.write,cost:a.cost+source.cost,risk:a.hazard+source.risk};
}
function qualifies(task,s){
  return s&&s.site===task.goal&&task.recipients.includes(s.owner)&&
    (task.required===-1||s.access===task.required);
}
export function judge(task,root,plans){
  const exact=new Map();
  const value=s=>s.cost+task.weight*s.risk;
  function walk(s){
    if(qualifies(task,s))exact.set(s.owner,Math.min(value(s),exact.get(s.owner)??Infinity));
    for(let j=0;j<task.arcs.length;j++){
      const z=ledger(task,s,j);
      if(z)walk(z);
    }
  }
  walk(root);
  return {exact,results:plans.map(r=>{
    const s=r.path.reduce((v,t)=>v&&ledger(task,v,t.command),root);
    const correct=qualifies(task,s)&&s.owner===r.receiver;
    return {correct:!!correct,optimal:!!correct&&exact.get(r.receiver)===value(s),
      recipient:r.receiver,length:r.path.length,chain:r.chain.length,choice:r.path.map(t=>t.command)};
  })};
}
export function evaluate(seed){
  const task=generated(seed);
  const start={site:0,access:task.access,owner:0,cost:0,risk:0};
  const runs=['direct','fixed','neither','full'].map(mode=>policy(task,mode,start,0));
  const checks=runs.map(r=>judge(task,start,r.plans));
  const last=checks.at(-1);
  assert.equal(last.results.length,last.exact.size);
  assert(last.results.every(t=>t.optimal));
  const {results}=last;
  const flags=checks.map(t=>t.results.some(p=>p.correct));
  return {seed,shape:[task.actors,task.sites],limits:[task.budget,task.riskLimit,task.weight],
    flags,receivers:[...last.exact],results,expanded:runs.map(t=>t.expanded),
    invalid:checks.map(t=>t.results.filter(v=>!v.correct).length)};
}
// A preparation consumes the current pose. A reversible measurement
// can provide a better starting point than its immediate predecessor.
export function returnTrial(){
  const task={budget:8,riskLimit:5,weight:1,goal:4,required:1,recipients:[1,2,3],
    arcs:[[0,4,1,0,1,1,5],[0,1,2,0,1,1,0],[1,4,3,1,-1,2,0],[2,4,3,0,1,5,2],
      [3,2,null,0,-1,1,0]].map(([from,to,by,need,write,cost,hazard])=>({from,to,by,need,write,cost,hazard}))};
  const a={hash:'opening',site:0,access:0,owner:0,cost:0,risk:0};
  const b={...a,hash:'previous',site:2},c={...a,hash:'now',site:3};
  const solve=(s,weight,fee=0)=>policy({...task,weight},'full',s,fee).plans[0];
  const shortest=solve(a,0),safer=solve(a,1);
  assert(shortest.cost<safer.cost&&shortest.risk>safer.risk);
  const h={canReset:true,canUndo:true,left:task.budget,o:{frame_hash:c.hash}};
  const options=recoverable(h,a,b,{measure:s=>solve(s,1,1)?.cost});
  assert.deepEqual(options.map(t=>t.host),['reset','undo']);
  assert(options[0].remaining+1<solve(c,1).cost);
  return {shortest,safer,restart:options,continuation:solve(c,1)};
}
export function sample(n=2048){
  const rows=Array.from({length:n},(_,i)=>evaluate(i));
  const effects=rows.map(t=>+t.flags[3]-t.flags[0]-t.flags[1]+t.flags[2]);
  const summary={n,count:rows.filter(t=>t.flags[3]).length,solvable:[0,1,2,3].map(i=>sum(rows,t=>+t.flags[i])),
    multi:rows.filter(t=>t.receivers.length>1).length,receivers:sum(rows,t=>t.receivers.length),
    passing:sum(rows,t=>t.results.filter(j=>j.chain>1).length),
    unsafe:[0,1,2,3].map(i=>sum(rows,t=>t.invalid[i])),
    changes:rows.filter(t=>!t.flags[1]&&t.flags[3]).length,
    both:rows.filter(t=>!t.flags[0]&&!t.flags[1]&&!t.flags[2]&&t.flags[3]).length,
    interaction:sum(effects,v=>v),positive:effects.filter(t=>t>0).length,negative:effects.filter(t=>t<0).length,
    shapes:new Set(rows.map(t=>t.shape.join())).size,expanded:sum(rows,t=>t.expanded[3])};
  return {summary,reference:returnTrial(),proof:digest(rows),rows};
}
if(import.meta.main){
  const mode=process.argv[2]??'--check',path=evidence+'U211n-networks.json.gz';
  const report=sample();
  if(mode==='--write')save(path,report);
  else{assert.equal(mode,'--check');assert.deepEqual(read(path),JSON.parse(JSON.stringify(report)))}
  console.log(JSON.stringify(report.summary));
}
