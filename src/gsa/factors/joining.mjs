import {selectable} from './sufficient-return.mjs';
import {contribution,contactSignal} from './coupling.mjs';
import {basis,localAxes}from'./basis.mjs';
import {staged}from'./agenda.mjs';
// Cooperating movers, transported bodies and marks share an inferred
// lattice. Use the visible profiles and measured relative motions to
// predict a joint displacement. Revise after every public observation.
import {tiles} from './tiling.mjs';
import {move} from './scene.mjs';
import {Connections,applies} from './cohorts.mjs';
import {joints,style,sides,slot} from './joints.mjs';
import {mechanisms} from './relativity.mjs';
import {parts} from './facets.mjs';
import {connect,calibrate,moveGroup,utility,goal,name,pair,directedEffort,relayWitnesses} from './formation.mjs';
import {arrange,prepare,sequence,delegate} from './seating.mjs';
import {probe,trials,relationFrom} from './tension.mjs';

function read(g,n){
 const m=tiles(n,g.m.stride,g.m.phase);
 if(!m||m.cells.length!==g.n)return;
 const mid=g.m.stride>>1;
 for(let c of m.cells)c.center=c.lines[mid][mid];
 return m.cells;
}
const measure=(c,h)=>c.lines.reduce((v,r)=>v+r.reduce((s,x)=>s+Number(x===h),0),0);
const strength=(g,c,h)=>measure(c,h)/g.m.stride**2;
function agrees(g,u,cells,previous){
 if(!u||!cells)return false;
 if(cells[u.a[u.turn]]?.center!==g.mark)return false;
 // A frame at the destination may already have the right outline.
 // A solid load still at the supposed departure contradicts a transfer.
 if(previous)for(const [j,p]of previous.b.entries()){
   if(!u.b.includes(p)&&!u.a.includes(p)&&cells[p]?.lines.every(r=>r.every(x=>x===g.hues[j])))return false;
 }
 return u.a.every(p=>strength(g,cells[p],g.actor)>=.16)&&
   u.b.every((p,j)=>strength(g,cells[p],g.hues[j])>=.24&&cells[p].center!==g.floor);
}
// Record only visible replacements at known ports. A shutter or
// another occupant can hide the mark and must not count as a denial.
function observeTool(g,s,n,observed){
 if(!g.paired)return;
 const v=joints(n,style(g))?.start;
 if(!v)return;
 const facts=[];
 for(const [b,key]of [['a','hands'],['b','grip']]){
   for(const [j,p]of s[b].entries()){
     const port=g.ports.get(p);
     if(!port||port.rotate)continue;
     const k=v[b].indexOf(p);if(k<0)continue;
     const q=slot(v[key][k],port.side);
     if(q!==slot(s[key][j],port.side)&&(q&7)===port.shape){
       observed.set(port.ink,q>8);facts.push({p,kind:port.shape,hollow:q>8});
     }
   }
 }
 return facts;
}
// A bent arrow need not determine handedness. Compare the two
// rotations against new, independently segmented silhouettes.
function handedness(g,s,n,cells){
 if(![...s.a,...s.b].some(i=>g.ports.get(i)?.rotate))return;
 const a=moveGroup(g,s,5),flip=moveGroup({...g,turned:!g.turned},s,5);
 if(!a||!flip||!agrees(g,flip,cells))return;
 const view=joints(n,style(g))?.start;
 if(!view)return;
 let support=0,oppose=0;
 for(const [positions,profiles] of [['a','hands'],['b','grip']]){
   for(let [j,p]of s[positions].entries()){
     if(!g.ports.get(p)?.rotate)continue;
     const first=a[profiles][j],other=flip[profiles][j];
     if(first===other)continue;
     const measured=view[profiles][view[positions].indexOf(p)];
     if(measured===first)support++;
     if(measured===other)oppose++;
   }
 }
 return {support,oppose,flip};
}
function occupancy(g,v,sites){
 return sites.filter(i=>v.a.includes(i)||v.b.includes(i)).length;
}
function amend(g,evidence,s,next,cells){
 const tested=new Set();
 for(let [p,gate]of g.locks){
   if(tested.has(gate.key)||s.a.includes(p)||s.b.includes(p)||next.a.includes(p)||next.b.includes(p))continue;
   const sites=g.leads.get(gate.key);
   if(!sites)continue;
   tested.add(gate.key);
   const after=cells[p].center===g.floor;
   evidence.see(sites.length,occupancy(g,s,sites),occupancy(g,next,sites),after!==gate.open);
   if(occupancy(g,s,sites)!==occupancy(g,next,sites))g.checked.add(gate.key);
   for(let t of g.locks.values())if(t.key===gate.key)t.open=after;
 }
 const current=evidence.relation(),changed=current.op!==g.op;
 g.op=current.op;g.relation=current;
 for(let [p,t] of g.locks){
   const sites=g.leads.get(t.key);
   if(!sites||next.a.includes(p)||next.b.includes(p))continue;
   t.inverse=applies(g.op,occupancy(g,next,sites),sites.length)!==t.open;
 }
 return changed;
}
// When one receptacle is hidden, place it only if all other
// assignments of the unseen mark are infeasible in a relaxed world.
export function inferHidden(g){
 const s=g.start;
 if(s.b.length===g.sockets.length)return true;
 if(s.b.length!==g.sockets.length+1)return false;
 const color=g.hues.find(h=>g.hues.filter(t=>t===h).length>g.sockets.filter(c=>c.color===h).length);
 if(color==null)return false;
 const candidates=[];
 for(let [j,p]of s.b.entries()){
   if(g.hues[j]===color||!g.m.cells[p].flat)continue;
   const entry={i:p,color,conjecture:true};
   g.sockets.push(entry);
   const possible=prepare(g,s).create(s).sum<16384;
   if(possible)candidates.push(entry);
   g.sockets.pop();
 }
 if(candidates.length!==1)return false;
 g.sockets.push(candidates[0]);return true;
}
function search(g,s,left,avoid,budget){
 const data=prepare(g,s);
 let expanded=0,path,best=[],schedule;
 const keep=t=>{
   expanded+=t.expanded;
   if(t.path?.length){path=t.path;schedule=t.schedule;return true}
   if(t.best?.length&&(!best.length||utility(g,t.best.at(-1).edge.state)>utility(g,best.at(-1).edge.state)))best=t.best;
 };
 if(g.plates.size>1&&g.op==='all')keep(delegate(g,s,left,{data,avoid,ceiling:Math.min(budget,42000)}));
 const add=opts=>{if(!path&&expanded<budget)
   keep(sequence(g,s,left,{data,avoid,lock:g.plates.size?1:0,...opts,ceiling:Math.min(50000,budget-expanded)}))};
 if(!g.paired&&g.ports.size&&!g.plates.size&&!g.swaps.length&&g.need.some(n=>n>1))
    keep(staged(g,s,left,{data,avoid,budget:Math.min(budget,20000)}));
 add({weights:[3],mult:9,teamsFirst:true,limit:5400});
 add({weights:[1],mult:1,side:.2,stable:true,limit:1600});
 if(!path&&!best.length&&expanded<budget){
   const r=arrange(g,s,left,{data,avoid,limit:Math.min(budget-expanded,14000),partial:true,w:3,near:.45});
   expanded+=r.expanded;
   if(r.path)best=r.path;
 }
 return {expanded,path:path??best,complete:!!path,schedule};
}
// First try without deliberate release. If the current attachments
// preclude completion, let the search separate and renew them.
function plan(g,s,left,avoid,budget){
 if(!g.selectContact||s.free)return search(g,s,left,avoid,budget);
 const base=search({...g,selectContact:false},s,left,avoid,budget);
 if(base.complete||base.expanded>=budget)return base;
 const alternate=search(g,s,left,avoid,budget-base.expanded);
 const better=alternate.complete||!base.path?.length||
   alternate.path?.length&&utility(g,alternate.path.at(-1).edge.state)>utility(g,base.path.at(-1).edge.state);
 return {...(better?alternate:base),expanded:base.expanded+alternate.expanded};
}
// Do not require a new point of contact to have been observed in
// this orientation. Once a joint translation has been established,
// simulate the same relation on other sides, keeping it conjectural.
function projectPlan(g,v,left,avoid,room){
 if(!g.techniques.length||g.hues.length!==g.sockets.length)return;
 if(g.techniques.length>=sides.length)return plan(g,v,left,avoid,room);
 const more=sides.map(d=>relationFrom(d,sides[0])).filter(([x,y])=>
   !g.techniques.some(r=>r.from[0]===x&&r.from[1]===y));
 const future=mechanisms(more.map(([x,y])=>({from:[x,y],to:[x+1,y],events:0,sources:0})));
 const study={...g,techniques:g.techniques.concat(future)};
 const candidate=plan(study,v,left,avoid,room);
 if(candidate.path?.length){
   let before=v;
   for(let step of candidate.path){
     const actual=moveGroup(g,before,step.command);
     const predicted=step.edge.state;
     if(!actual||name(actual)!==name(predicted)){
       step.probe=true;
       candidate.speculative=true;break;
     }
     before=predicted;
   }
 }
 return candidate;
}
// Observe the same supports under interventions on the engagement and
// direction. A missing technique is not evidence of a failed threshold.
export function distinguishEffort(g,s,u){
 const cases=[];
 for(let j=0;j<s.b.length;j++){
   const e=directedEffort(g,s,j,u);
   if(!e.active.some(t=>t.k===s.turn))continue;
   const direction=sides.filter(d=>d!==u).map(d=>({d,model:directedEffort(g,s,j,d)}))
     .filter(t=>!t.model.undetermined&&t.model.enough!==e.enough).map(t=>t.d);
   const pivotal=e.force.filter(k=>e.enough&&!directedEffort(g,
     {...s,free:[...(s.free??[]),pair(s,k,j)]},j,u).enough);
   cases.push({j,neighbors:e.near.length,attached:e.linked.length,force:e.force.length,
     required:e.required,unresolved:e.undetermined,pivotal,direction});
 }
 return cases;
}
export function inspectVacancies(g,from,to,cells){
 const facts=[];
 for(const socket of g.sockets){
   const {i,color,conjecture}=socket;
   if(!conjecture||!cells?.[i]||to.a.includes(i)||to.b.includes(i))continue;
   if(!from.a.includes(i)&&!from.b.includes(i))continue;
   const cell={...cells[i]};parts(cell);
   if(cell.corners&&cell.enclosed&&cell.center===g.floor&&cell.rim!==cell.center&&cell.dominant===cell.rim)
     facts.push({i,color,seen:cell.rim,confirmed:color===cell.rim});
   else if(cell.flat&&cell.center===g.floor)facts.push({i,color,confirmed:false});
 }
 return facts;
}
// Retain the measured interval for each load. A rival quantifier must
// rederive the required effort before predicting any movement.
export function alternativeEfforts(g,evidence){
 const [best,...others]=evidence.candidates(),seen=new Set([g.need.join()]),rows=[];
 for(const effort of [best,...others]){
   if(effort.errors!==best.errors||effort.hits!==best.hits)continue;
   const domain={...g,effort};
   calibrate(domain,g.measures);
   const key=domain.need.join();
   if(!seen.has(key)){rows.push({key,domain});seen.add(key)}
 }
 return rows;
}
export class Formation{
 constructor(lessons,distribution,preserveConfirmation=true,confirmations,resumption){
   if(resumption)this.resumption=resumption;
   this.confirmations=confirmations;
   this.preserveConfirmation=preserveConfirmation;
   this.distribution=distribution;
   this.lessons=lessons;
   this.evidence=new Connections(lessons);
   this.effort=new Connections(lessons);
   this.local=[];this.polarity=new Map();
   this.boundary();
 }
 boundary(){
   this.g=this.state=this.path=undefined;
   this.seen=new Map();
   this.started=false;
   this.expansions=this.failures=this.paid=this.carried=0;
   this.newInformation=false;this.standby=this.previous=this.resume=this.schedule=this.speculative=undefined;
 }
 // A useful measurement can strand a resource. Keep the measurement
 // but compare the cost of continuing here, undoing and starting over.
 // Only an exact public restoration licenses reuse of a simulated path.
 recovery(b,initial,previous){
   if(!this.newInformation||this.path?.length||!this.g||b.left<2)return;
   this.newInformation=false;
   const g=this.g;
   const evaluate=(s,left,avoid)=>{
     const budget=Math.min(36000,this.allowance-this.expansions);
     if(budget<1)return;
     const r=projectPlan(g,s,left,avoid,budget);
     this.expansions+=r?.expanded??0;
     this.carried+=r?.expanded??0;
     return r;
   };
   const possible=evaluate(this.state,b.left,this.seen.get(name(this.state)));
   if(!possible)return;
   this.standby=possible;
   if(possible.complete)return;
   for(let [host,before,state]of [
     [b.canUndo&&'undo',previous,this.previous],
     [b.canReset&&'reset',initial,g.start]
   ]){
     if(!host||!before||!state||before.hash===b.o.frame_hash)continue;
     const plan=evaluate(state,b.left-1,this.seen.get(name(state)));
     if(!plan?.complete)continue;
     this.resume={g,state,plan,paid:this.paid,expansions:this.expansions,seen:this.seen,carried:this.carried};
     return {host,before,rationale:'a measured joint effect admits a complete plan after restoration'};
   }
 }
 restored(saved){
   this.started=true;
   const {g,state,plan,paid,expansions,seen,carried}=saved;
   this.g=g;this.state=state;this.measures=g.measures;
   this.allowance=132000;this.expansions=expansions;this.paid=paid+1;
   this.seen=seen;this.standby=plan;this.carried=carried;
 }
 setup(s,menu){
   if(this.started)return;
   this.started=true;
   if(!sides.every(d=>menu.includes(d))||!menu.includes(6))return;
   let g=joints(this.basis?.view(s)??s,this.known);
   if(g&&!this.basis){
     const {a,b,hands,turn}=g.start;
     const p=i=>g.m.cells[i].p;
     const directions=sides.filter(d=>slot(hands[turn],d));
     const axes=localAxes(p(a[turn]),directions,a.map(p),b.map(p));
     const local=basis(axes,s.w,s.h);
     if(local){
       const back=local.view(s);
       const resolved=back===s?g:joints(back);
       if(resolved){
         this.basis=local;g=resolved;
       }
     }
   }
   if(!g||g.start.a.length>5||g.hues.length>10||g.sockets.length>g.hues.length)return;
   if((g.stations.size||g.swaps.length)&&!menu.includes(5))return;
   connect(g,this.lessons,this.evidence,this.polarity);
   g.turned=this.turned??false;
   g.techniques.push(...this.local);
   g.effort=this.effort.relation();
   this.measures=new Map();
   calibrate(g,this.measures);
   if(!inferHidden(g)&&g.techniques.length)return;
   this.g=g;
   this.state=g.start;
   this.allowance=132000;
 }
 propose(s,menu,left){
   this.setup(s,menu);
   const g=this.g,v=this.state;
   if(!g||this.failures>5)return;
   const stamp=name(v);
   if(!this.seen.has(stamp))this.seen.set(stamp,new Set());
   const avoid=this.seen.get(stamp);
   let expanded=this.carried;this.carried=0;
   if(!this.path?.length&&(this.standby||this.expansions<this.allowance)){
     const room=this.allowance-this.expansions;
     if(g.techniques.length&&g.sockets.length===g.hues.length){
       const estimate=this.standby??projectPlan(g,v,left,avoid,room);this.speculative=estimate.speculative;
       if(!this.standby){this.expansions+=estimate.expanded;expanded+=estimate.expanded}
       this.standby=undefined;
       this.path=estimate.path;this.schedule=estimate.schedule;this.complete=estimate.complete;
     }
     if(!this.path?.length){
       const sample=probe(g,v,left,this.seen);
       this.path=sample?.path;this.schedule=undefined;
       expanded+=sample?.expanded??0;this.expansions+=sample?.expanded??0;this.complete=false;
     }
   }
   if(!this.path?.length&&this.distribution&&!g.distributionDenied&&!g.distributed&&left>0){
     for(const d of sides){
       if(!menu.includes(d)||avoid.has(d))continue;
       const relay=relayWitnesses(g,v,d);
       if(!relay)continue;
       this.path=[{command:d,edge:{state:relay.future},probe:true}];
       this.schedule=undefined;this.complete=false;this.distribution.experiments++;
       break;
     }
   }
   if(!this.path?.length)return;
   let alternatives;
   const efforts=this.effort;
   function* rivals(s,d){
     if(!move(d))return;
     alternatives??=alternativeEfforts(g,efforts);
     for(const {key,domain} of alternatives)yield {key,predict:()=>moveGroup(domain,s,d)};
   }
   const resume=this.resumption&&this.complete&&!this.speculative&&!this.path[0].probe&&
     this.resumption.consider({initial:v,path:this.path,remaining:left,identify:name,
       project:(s,u)=>moveGroup(g,s,u),offer:s=>selectable(menu,s.a.length),goal:s=>goal(g,s),avoid,rivals});
   if(resume?.plan){this.path=resume.plan;this.schedule=undefined}
   const {command:u,edge,probe:experiment}=this.path[0],future=edge.state;
   const command=u<0?{d:6,p:g.m.cells[v.a[-u-1]].source}:{d:u};
   const terminal=goal(g,future);
   const projection=this.path.at(-1).edge.state;
   const link=contribution(g,v,u,future);
   const proof={law:'formation',...link&&{contact:link.proof},phase:experiment?'contrast':'projection',
     prior:g.techniques.some(t=>t.sources>0)||!!(g.relation.sources||g.effort.sources),
     activation:g.relation,effort:g.effort,operators:g.techniques.length,units:g.need,
     before:v.a,projection:future.a,loads:v.b,displaced:future.b,
     guessed:g.sockets.some(d=>d.conjecture),targets:g.sockets.length,
     delivered:utility(g,projection),speculative:this.speculative,winning:this.complete,schedule:expanded?this.schedule:undefined,expanded,remaining:this.path.length};
   const score=2+Math.log2(1+this.path.length)+utility(g,projection)+Number(this.complete);
   if(this.distribution&&move(u)){
     const effort=distinguishEffort(g,v,u);
     const relay=relayWitnesses(g,v,u);
     this.distribution.asked++;
     if(effort.length){
       proof.effortTests=effort;
       for(const e of effort){
         if(e.force!==e.neighbors)this.distribution.filtered++;
         if(e.pivotal.length)this.distribution.pivotal++;
         if(e.direction.length)this.distribution.directional++;
       }
     }
     if(relay){
       this.distribution.predicted++;
       proof.transmission=relay.proof;
     }
   }
   if(resume?.receipt)proof.resumption=resume.receipt;
   if(this.basis)proof.frame=this.basis.axes;
   return {command:this.basis?.command(command)??command,proof,terminal,future,link,baseline:link?.proof.selection?(this.basis?.view(s)??s):undefined,utility:score};
 }
 effect(n,test){
   const g=this.g;
   if(!g)return false;
   const projected=this.basis?.view(n)??n;
   if(test.link?.proof.selection&&!contactSignal(g,this.state,test.baseline,projected))return false;
   return agrees(g,test.future,read(g,projected),this.state);
 }
 observe(s,n,c,credit,test){
   const g=this.g,old=this.state;
   if(!g)return;
   this.paid++;
   if(this.distribution&&test?.proof?.transmission){
     this.distribution.selected++;
     if(test.proof.phase==='contrast')this.distribution.chosen++;
     if(credit)this.distribution.terminal++;
   }
   if(this.basis){
     n=this.basis.view(n);
     c=this.basis.command(c,true);
   }
   if(credit){
     this.known=style(g);
     return {ok:!!test?.terminal,credit,
       ...test?.link?.other&&{contradicted:!goal(g,test.link.other)}};
   }
   const u=c.d===6&&c.p?-1-old.a.indexOf(g.m.cells.indexOf(g.m.hit(c.p))):c.d;
   this.seen.get(name(old))?.add(u);
   if(!u||u>5||u<=-1-old.a.length){this.g=undefined;return {ok:false}}
   const cells=read(g,n);
   let v=test?.future??moveGroup(g,old,u);
   const tools=u===5&&n&&observeTool(g,old,n,this.polarity);
   const turn=u===5&&cells&&handedness(g,old,n,cells);
   const inverted=turn&&turn.oppose>0&&!turn.support;
   const selecting=u===-old.turn-1;
   const signal=selecting?contactSignal(g,old,this.basis?.view(s)??s,n):undefined;
   const rival=test?.link?.other;
   const matched=agrees(g,v,cells,old)&&!inverted&&(!selecting||!!signal);
   const contradicted=rival&&!agrees(g,rival,cells,old);
   if(selecting&&!matched){
     g.selectContact=false;
     v=old;
   }
   if(inverted){
     this.turned=g.turned=!g.turned;
     v=turn.flip;
   }
   let learned=false,negated=false;
   const relay=this.distribution&&move(u)&&relayWitnesses(g,old,u);
   let group;
   if(relay){
     const single=moveGroup({...g,distributed:false},old,u);
     const joint=agrees(g,relay.future,cells,old);
     const separate=agrees(g,single,cells,old)||agrees(g,old,cells);
     const stats=this.distribution;
     if(joint&&!separate){
       stats.supported++;group='joint';
       if(!g.distributed){learned=true;g.distributed=true;g.distributionDenied=false}
       v=relay.future;
     }else if(!joint&&separate){
       stats.denied++;group='separate';negated=!!g.distributed;
       if(negated)learned=true;
       g.distributed=false;g.distributionDenied=true;
       v=agrees(g,single,cells,old)?single:old;
     }else stats.uncertain++;
   }
   if(move(u)&&!group){
     const contrasts=trials(g,old,u);
     const t=contrasts.find(t=>agrees(g,t.future,cells,old));
     if(t){
       v=t.future;
       const hue=g.hues[t.j],observed=t.links.length;
       const prior=this.measures.get(hue);
       this.measures.set(hue,{upper:Math.min(observed,prior?.upper??Infinity),
         lower:Math.min(prior?.lower??1,observed)});
       if(Number.isFinite(g.available[t.j]))this.effort.see(g.available[t.j],0,observed,true);
       if(!g.techniques.some(k=>k.from[0]===t.from[0]&&k.from[1]===t.from[1])){
         const [x,y]=t.from;
         const rule=mechanisms([{from:t.from,to:[x+1,y],events:1,sources:0}])[0];
         g.techniques.push(rule);this.local.push(rule);learned=true;
       }
     }else if(!matched&&contrasts.length){
       const t=contrasts[0];
       if(t.links.length<old.a.length){
         const hue=g.hues[t.j];
         const earlier=this.measures.get(hue)??{};
         if(t.links.length<(earlier.upper??Infinity))this.measures.set(hue,{...earlier,
           lower:Math.max(earlier.lower??1,t.links.length+1)});
         if(Number.isFinite(g.available[t.j]))this.effort.see(g.available[t.j],0,t.links.length,false);
         // Insufficient participation can leave the contacted load
         // behind while the active mover continues independently.
         const solo=moveGroup({...g,techniques:[]},old,u);
         if(agrees(g,solo,cells,old))v=solo;
         negated=true;
       }
     }
   }
   if(!v||!agrees(g,v,cells,old)){
     if(agrees(g,old,cells))v=old;
     else{this.g=undefined;return {ok:false,unexplained:true}}
   }
   const exposed=this.distribution&&inspectVacancies(g,old,v,cells);
   let confirmed=false;
   for(const fact of exposed??[]){
     this.distribution[fact.confirmed?'uncovered':'mistaken']++;
     const i=g.sockets.findIndex(t=>t.i===fact.i&&t.conjecture);
     if(i<0)continue;
     if(fact.seen==null)g.sockets.splice(i,1);
     else g.sockets[i]={i:fact.i,color:fact.seen};
     if(fact.confirmed)confirmed=true;
     if(!this.preserveConfirmation||!fact.confirmed)learned=true;
   }
   const effort=this.effort.relation();
   const revised=amend(g,this.evidence,old,v,cells)||effort.op!==g.effort.op;
   g.effort=effort;
   // Removing the uncertainty tag does not change requirements. Keep
   // the agreed suffix unless a different observation invalidates it.
   if(this.confirmations&&confirmed&&matched&&test&&!revised){
     if(this.path?.length>1)this.confirmations[learned?'discarded':'retained']++;
     else if(learned)this.confirmations.reevaluated++;
   }
   if(!matched||!test||revised||learned){
     this.path=undefined;
     calibrate(g,this.measures);
     if(!matched)this.failures++;
   }else this.path.shift();
   this.previous=old;this.newInformation=learned||negated||revised;
   this.state=v;
   return {ok:matched,learned,negated,revised,...group&&{group},...exposed?.length&&{exposed},...selecting&&{signal},...rival&&{contradicted},...tools?.length&&{tools},...turn&&{rotation:{support:turn.support,oppose:turn.oppose,inverted}},completed:utility(g,v)};
 }
}
