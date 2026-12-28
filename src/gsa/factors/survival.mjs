// Compare finite continuations under a moving hazard. Paths keep a
// separate account of voluntary departures and later relocations.
import {arena,field} from './arena.mjs';
import {duration} from './metered.mjs';
import {Intervals,changes,interval,stillness,handover} from './decision-intervals.mjs';
import {WitnessPaths,afterRestore} from './witness-paths.mjs';
export function exposureKey(g,v,p,contact){
 const hazards=v.peers.map(t=>[t.rim,taxicab(p,t.p),Number(p[0]===t.p[0]||p[1]===t.p[1])])
    .filter(t=>t[1]<=2).sort((a,b)=>a[1]-b[1]||b[2]-a[2]||a[0]-b[0]);
 return [v.mode,contact,hazards];
}
import {at,key,unit,taxicab} from './scene.mjs';
const directions=[1,2,3,4];
const stamp=(v,hidden)=>[...hidden??[]].sort().join('/')+';'+v.cells.map(t=>t.code).join('|')+'#'+v.time.used+','+v.stock?.left;
const inside=(g,p)=>g.hull.every(([a,b],j)=>p[j]>=a&&p[j]<=b);

export function offers(g,v,self,span,blocked,departed,depth=0){
 const out=[];
 for(const d of g.directions){
   let p=self,contact,edge=false;
   const trail=[];
   for(let k=0;k<span;k++){
     const q=at(p,unit[d]),id=key(q);
     if(blocked.has(id)||departed.has(id)||!v.layout.at(q))break;
     if(v.positions.has(id)){
       if(!k)contact=q;
       break;
     }
     if(!inside(g,q)){
       if(k||depth)break;
       edge=true;
     }
     trail.push(key(p));p=q;
     if(edge)break;
   }
   if(trail.length||contact&&!depth)out.push({d,p,trail,contact,edge});
 }
 return out;
}
function exposure(p,peers,risk){
 let danger=0;
 for(const t of peers){
   const d=taxicab(p,t.p);
   const costly=risk.get(t.rim);
   const scale=costly?(costly.lost+1)/(costly.n+1):1;
   const outbid=t.alternative<d;
   const near=2**(1-d);
   const line=Number(t.p[0]===p[0]||t.p[1]===p[1]);
   danger+=near*(1+line)*scale*(outbid ? .5 : 1);
 }
 return danger;
}
export function continueFrom(g,v,span,avoid,risk,options={}){
 const peers=v.peers.map(t=>({...t,alternative:Math.min(...v.peers.filter(u=>u!==t).map(q=>taxicab(q.p,t.p)))}));
 const limit=options.nearOnly?1:Math.min(v.time.left,5);
 const blocked=new Set(v.walls.concat(v.other.filter(t=>!t.enclosed||t.rim!==g.ground)).map(t=>key(t.p)));
 const departed=new Set();
 if(!options.noTraceMemory)for(const point of g.hidden??[])blocked.add(point);
 const targets=offers(g,v,v.self,span,blocked,departed).filter(t=>!avoid.has(t.d));
 let nodes=0;
 function forecast(t,left){
   nodes++;
   for(const s of t.trail)departed.add(s);
   const hazard=exposure(t.p,peers,risk);
   let following=[];
   if(left>1){
     const steps=offers(g,v,t.p,span,blocked,departed,1);
     following=steps.map(q=>forecast(q,left-1)).sort((a,b)=>Math.abs(b.value-a.value)<1e-9?0:b.value-a.value);
   }
   for(const s of t.trail)departed.delete(s);
   const future=following[0];
   const hazardCost=options.noHazard?0:hazard*(1+1/(v.stock?.left||1));
   const slack=Math.log2(1+following.length);
   const reward=1-hazardCost+slack-(t.edge?3:0)-Number(!!t.contact);
   const value=reward+(left<=1?0:future ? .45*future.value : -3);
   return {...t,value,hazard,options:following.length,path:[t.d,...future?.path??[]]};
 }
 const choices=targets.map(t=>forecast(t,limit)).sort((a,b)=>Math.abs(b.value-a.value)<1e-9?0:b.value-a.value);
 return {choices,nodes};
}
export class Survival{
 constructor(options={}){
   this.options=options;
   this.metrics=options.layerCounts;
   this.motion=new Map();this.risk=new Map();this.success=0;
   if(options.intervalTests){this.intervals=new Intervals();this.sequence=0}
   this.boundary();
 }
 boundary(){
   this.started=false;this.g=undefined;this.active=undefined;
   this.opening=undefined;this.returned=false;
   this.seen=new Map();this.retry=undefined;this.resume=undefined;
   if(this.intervals)this.routes=new WitnessPaths();
 }
 propose(s,menu,left){
   if(!this.started){
     this.started=true;
     if(directions.some(d=>!menu.includes(d))||menu.includes(6))return;
     this.g=arena(s);
     if(this.g){
       const {hull,phase,stride,panel:{box}}=this.g;
       const frame=JSON.stringify([s.w,s.h,phase,stride,box]);
       // Extrema occupied earlier are weak evidence about empty margins
       // on another board with the same reference frame.
       if(frame===this.frame){
         this.g.hull=hull.map(([lo,hi],j)=>[Math.min(lo,this.extent[j][0]),Math.max(hi,this.extent[j][1])]);
       }
       this.frame=frame;this.extent=this.g.hull;
     }
   }
   const g=this.g;
   if(!g)return;
   const v=field(g,s);
   if(!v?.time?.left||!v.stock?.left)return;
   if(this.metrics)this.opening??=s.rows;
   const stampHere=stamp(v,g.hidden);
   if(!this.seen.has(stampHere))this.seen.set(stampHere,new Set());
   const avoid=this.seen.get(stampHere),span=this.motion.get(v.mode)??1;
   const {choices,nodes}=continueFrom(g,v,span,avoid,this.risk,this.options);
   this.active={g,v,avoid,choices};
   if(!choices.length)return;
   const predictions=this.intervals&&choices.map(t=>{
     const condition=exposureKey(g,v,t.p,!!t.contact);
     const projection=this.intervals.project(condition,v.time.left,v.stock.left);
     return {d:t.d,condition,projection};
   });
   let guarded=predictions?.[0]?.projection?.unsafe?predictions.findIndex(t=>t.projection?.supported):-1;
   if(this.metrics&&predictions?.length){
     const finishing=predictions.findIndex(t=>t.projection?.completes&&t.projection.cases.every(v=>v.count>=2&&!v.cut));
     if(finishing>=0)guarded=finishing;
   }
   const best=choices[guarded>0?guarded:0];
   const terminal=v.time.left===1&&this.success>0;
   const prefix=this.routes?.route(this.routes.identify(s.rows));
   const prior=this.metrics&&this.returned&&this.routes&&this.opening?
     afterRestore(this.routes,this.opening,s.rows,best.path):undefined;
   const proof={law:'endurance',...prior&&{restoration:prior},...predictions&&{predictions,prefix,substituted:guarded>0},occluded:g.hidden?[...g.hidden]:[],axes:g.axes,mode:v.mode,span,remaining:v.time.left,reserve:v.stock?.left,
     route:best.path,projection:best.p,contact:!!best.contact,alternatives:choices.map(t=>({
       d:t.d,path:t.path.length,hazard:t.hazard,exits:t.options,score:t.value
     })),nodes,verified:this.success};
   return {proof,terminal,utility:3+Math.log2(1+best.path.length)+Number(this.success>0),command:{d:best.d}};
 }
 effect(n){
   if(!this.active||!n)return;
   const {g,v}=this.active;
   const result=field(g,n);
   return result?.time&&result.time.used>v.time.used;
 }
 observe(s,n,c,credit,test,film){
   if(!this.active)return;
   const {g,v,avoid,choices}=this.active;this.active=undefined;
   avoid.add(c.d);
   const next=n&&field(g,n);
   const accepted=credit||!!next?.time&&next.time.used>v.time.used;
   const elapsed=credit?v.time.left:accepted?next.time.used-v.time.used:0;
   const action=duration(g,v,c.d,film,{untilReturn:!!this.metrics});
   const motion=this.metrics&&stillness(v,next,action);
   if(this.metrics&&test){
     this.metrics.endurance++;
     if(motion?.kind==='other')this.metrics.remote++;
     if(test.proof?.restoration?.same!=null)this.metrics.rechecked++;
     if(credit)this.metrics.credit++;
   }
   this.returned=false;
   this.previousHidden=g.hidden;
   if(next){
     const known=new Set([...g.hidden??[],...v.other.filter(t=>!t.enclosed).map(t=>key(t.p)),
       ...action?.marks.map(t=>key(t.p))??[]]);
     const occluding=new Set([...next.positions,key(next.self)]);
     g.hidden=action?.spent||next.time?.used<v.time.used?undefined:
       new Set([...known].filter(id=>occluding.has(id)));
   }
   if(action){
     const span=action.moves.length;
     if(span)this.motion.set(v.mode,Math.max(span,this.motion.get(v.mode)??0));
     const target=action.moves.at(-1)?.p??v.self;
     for(const other of v.peers)if(taxicab(other.p,target)<=2){
       const r=this.risk.get(other.rim)??{n:0,lost:0};
       r.n++;r.lost+=action.lost??0;this.risk.set(other.rim,r);
     }
   }
   if(credit&&action?.progress===v.time.left&&!action.spent)this.success++;
   const alternatives=choices.filter(t=>t.d!==c.d);
   if(!credit&&next?.time?.left){
     const tried=this.seen.get(stamp(next,g.hidden))??new Set();
     const exhausted=!continueFrom(g,next,this.motion.get(next.mode)??1,tried,this.risk,
       {nearOnly:true}).choices.length;
     const reserve=next.stock;
     const pace=reserve&&reserve.left*v.time.size<next.time.left*reserve.size;
     const alternative=alternatives.find(t=>!t.edge&&!t.contact&&t.path.length>=Math.min(v.time.left,2));
     const expensive=!this.options.sunk&&accepted&&action?.lost&&pace&&alternative&&next.time.left>1;
     if(((action?.spent||exhausted)&&alternatives.length)||expensive)this.retry='undo';
     else if(exhausted)this.retry='reset';
   }
   let audit;
   if(this.intervals){
     const edge=this.routes.note(s.rows,c.d,credit?{credit:true}:n?.rows??{unknown:true});
     if(action&&v.stock&&v.time){
       const events=changes(action);
       const selected=choices.find(t=>t.d===c.d);
       const tested=this.metrics?handover(v.time.left,v.stock.left,events,film.length-1):
         interval(v.time.left,v.stock.left,events);
       if(this.metrics&&tested?.delayedLoss)this.metrics.delayed++;
       if(this.metrics&&tested?.reserve===0)this.metrics.exhausted++;
       const pose=selected?.p??v.self;
       const condition=exposureKey(g,v,pose,!!selected?.contact);
       // Reactions to an unobserved action or to the wrong stop are
       // useful for review, but not as examples of that departure.
       const arrival=action.moves.at(-1)?.p??v.self;
       if(selected&&key(arrival)===key(pose))this.intervals.observe(condition,events,
         ++this.sequence,{cut:credit||action.spent});
       const prior=test?.proof?.predictions?.find(t=>t.d===c.d)?.projection;
       audit={events,tested,credit,accepted,cut:credit||action.spent,
         compared:!!prior,supported:prior&&prior.cases.some(t=>!t.open&&t.alive===tested.alive&&
           t.complete===tested.complete&&t.elapsed===tested.elapsed),edge};
     }
   }
   return {accepted,elapsed,action,...motion&&{motion},matched:test&&accepted&&action?.progress===elapsed,...audit&&{audit}};
 }
 recovery(b,initial,previous){
   const requested=this.retry;this.retry=undefined;
   if(!requested||b.left<2||!this.g)return;
   for(const [host,before]of [[requested==='undo'&&b.canUndo&&'undo',previous],[b.canReset&&'reset',initial]]){
     if(!host||!before||b.o.frame_hash===before.hash)continue;
     this.resume={g:{...this.g,hidden:host==='undo'?this.previousHidden:undefined},seen:this.seen,routes:this.routes,...this.metrics&&{opening:this.opening}};
     return {host,before,rationale:'avoid a measured loss or a position without a productive continuation'};
   }
 }
 restored({g,seen,routes,opening}){
   if(this.metrics){this.opening=opening;this.returned=true}
   this.g=g;this.seen=seen;this.started=true;
   if(routes)this.routes=routes;
 }
}
