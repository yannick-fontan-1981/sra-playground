import {sameMembers as same} from './collections.mjs';
import {contains} from './scene.mjs';
import {palettes} from './referents.mjs';
import {account} from './observation-cost.mjs';

const within=(a,b)=>a.filter(i=>b.includes(i));
const box=points=>[0,1].map(k=>Math.min(...points.map(p=>p[k]))).concat(
  [0,1].map(k=>Math.max(...points.map(p=>p[k]))));
const split=(sets,points)=>sets.map(b=>points.flatMap((p,i)=>contains(b,p)?[i]:[]));
const separate=sets=>sets.every(a=>a.length)&&new Set(sets.flat()).size===sets.flat().length;
function envelopes(s,q){
 const {axis,line,colors}=q,k=1-axis;
 const centre=line[0].p[k],scale=Math.max(...line.map(t=>axis?t.a:t.b))/2;
 const regions=[];
 for(const ink of colors){
   const points=s.inks.get(ink)?.filter(t=>Math.abs(t.p[k]-centre)>scale)
     .flatMap(t=>t.mask.map(([u,v])=>[u+t.x,v+t.y]))??[];
   if(!points.length)return;
   const b=box(points);
   const edge=points.filter(p=>p[0]===b[0]||p[1]===b[1]||p[0]===b[2]||p[1]===b[3]);
   if(edge.length*2<points.length||b[0]===b[2]||b[1]===b[3])return;
   regions.push(b);
 }
 return regions;
}
function field(s,q,boxes){
 const fields=[];
 for(const bodies of s.kinds.values()){
   if(bodies.length<q.line.length||q.colors.includes(bodies[0].color))continue;
   const points=bodies.filter(t=>boxes.some(b=>contains(b,t.p))).map(t=>t.p);
   if(points.length<q.line.length||!separate(split(boxes,points)))continue;
   // The collection could be a strip or a product of axes. A sparse
   // background does not constitute a complete family of recipients.
   const axes=[0,1].map(i=>[...new Set(points.map(p=>p[i]))].sort((a,b)=>a-b));
   if(axes[0].length*axes[1].length!==points.length)continue;
   if(boxes.some(b=>axes.some((all,k)=>{
     const row=all.filter(i=>b[k]<=i&&i<=b[k+2]);
     return row.some((n,i)=>i>1&&n-row[i-1]!==row[1]-row[0]);
   })))continue;
   fields.push({points,extent:points.length*bodies[0].area});
 }
 return fields.sort((a,b)=>b.points.length-a.points.length||b.extent-a.extent)[0];
}
export function indexes(s,reference){
 const groups=palettes(s);
 const out=[];
 for(const q of groups){
   const peers=groups.filter(t=>t!==q&&q.axis===t.axis&&same(t.colors,q.colors)&&
     t.line.every(p=>p.bbox[1-q.axis]<=q.line[0].p[1-q.axis]&&q.line[0].p[1-q.axis]<=p.bbox[3-q.axis]));
   if(!peers.length)continue;
   const boxes=envelopes(s,q);
   if(!boxes)continue;
   const f=field(s,q,boxes);
   if(!f)continue;
   const learned=reference.score(q);
   for(const other of peers){
     const rival=reference.score(other);
     out.push({q,other,points:f.points,learned,rival,advantage:learned.value-rival.value});
   }
 }
 return out.sort((a,b)=>b.advantage-a.advantage);
}

// A momentary response can carry information even when the stable
// picture is restored. Require an observed intervention footprint,
// then distinguish propagation from confinement and from ambiguity.
export function spreadEvidence(points,query,before,film){
 if(!film?.length||!query.length||query.length>=points.length)return;
 let began=false,peak=0,first;
 for(const [j,f]of film.entries()){
   const moved=points.flatMap(([x,y],i)=>f[y][x]!==before[y][x]?[i]:[]);
   if(!began){
     if(!same(moved,query))continue;
     began=true;first=j;
   }
   peak=Math.max(peak,moved.length);
   if(moved.length===points.length)return {first,peak,spread:true};
   if(moved.some(i=>!query.includes(i)))peak=Math.max(peak,query.length+1);
 }
 if(began&&peak===query.length)return {first,peak,spread:false};
}
export function narrow(candidates,query,spread){
 const keep=candidates.filter(i=>query.includes(i)===spread);
 return {keep,contradiction:!keep.length};
}
export function nextQuestion(candidates,sets){
 if(!separate(sets)||!candidates.length||!candidates.every(i=>sets.some(t=>t.includes(i))))return;
 // Maximise worst-case elimination among genuinely available groups.
 // If one contains the entire belief, first resolve a finer address.
 const gains=sets.map((t,index)=>{
   const k=within(candidates,t).length;
   return {index,k,gain:Math.min(k,candidates.length-k),size:t.length};
 }).filter(t=>t.k).sort((a,b)=>b.gain-a.gain||a.size-b.size);
 const best=gains[0];
 return {...best,focus:!best.gain&&best.size>1};
}
export function current(s,item){
 const bounds=envelopes(s,item.q);
 if(!bounds)return;
 return split(bounds,item.points);
}
const address=(q,ink)=>q.line.find(t=>t.color===ink);
const location=(line,p)=>line.findIndex(t=>contains(t.bbox,p));
export class Diagnosis{
 constructor(reference,options={}){this.reference=reference;this.options=options;this.roles=new Map();this.boundary()}
 boundary(){
   this.recalled=undefined;this.frameReadings=new Map();
   this.investigations=this.options.inquiryTests?[]:undefined;
   this.index=undefined;this.tests=0;this.confirmed=0;this.retired=false;
   this.belief=undefined;this.resetReason=this.resume=undefined;
 }
 setup(s,menu){
   if(this.index||this.retired||!menu.includes(6))return;
   const choices=indexes(s,this.reference);
   const affinity=q=>this.roles.get(q.signs.join(''))??0;
   for(const t of choices){
     t.observed=affinity(t.q)-affinity(t.other);
     t.advantage+=t.observed;
   }
   this.index=choices.sort((a,b)=>b.advantage-a.advantage)[0];
   if(!this.index)return;
   this.belief=this.index.points.map((_,i)=>i);
   if(this.recalled){
     const ids=transplant(this.recalled,this.index.points);
     if(ids){
       this.belief=ids;
       this.tests=this.recalled.tests;
       if(this.options.surveyCounts)this.options.surveyCounts.restored++;
     }
     this.recalled=undefined;
   }
 }
 memoryForReset(){
   if(!this.options.surveyLaws||!this.index||!this.tests||!this.belief.length||this.retired)return;
   return {points:this.index.points,belief:this.belief.slice(),tests:this.tests};
 }
 restoreRecords(snapshot){this.recalled=snapshot}
 recovery(b,initial){
   if(!this.resetReason||!b.canReset||b.left<=1)return;
   this.resume={item:this.resetReason};
   this.resetReason=undefined;
   return {host:'reset',before:initial,
     rationale:'a change of scope concealed untested possibilities, restore them with the roles revised',
     question:{refined:this.resume.item,stillPossible:this.belief.length}};
 }
 restored(){this.confirmed++}
 propose(s,menu,left){
   this.setup(s,menu);
   const item=this.index;
   if(!item||this.retired||!menu.includes(6))return;
   const sets=current(s,item);
   const choice=sets&&(this.options.surveyLaws?paidDecision(this.belief,sets,left):nextQuestion(this.belief,sets));
   if(!choice)return;
   const {index,focus,gain}=choice;
   const query=sets[index];
   const mark=address(focus?item.other:item.q,item.q.colors[index]);
   const terminal=!focus&&query.length===1&&this.belief.length===1;
   const confidence=this.confirmed+Math.max(0,item.advantage);
   const utility=1+Math.log2(1+item.points.length)*Math.min(2,confidence)+Math.log2(1+this.tests);
   const proof={law:'diagnosis',phase:focus?'refine':'intervene',candidates:this.belief.slice(),
     partition:sets,query,gain,channel:item.learned,alternative:item.rival,support:this.confirmed,roleEvidence:item.observed,
     terminal,remaining:left};
   if(this.options.surveyLaws){
     proof.minimum=choice.remaining;
     proof.attempt=choice.ready;
     proof.scope=calibrated(sets,index,item.points);
   }
   if(this.investigations){
     const ids=item.points.map((_,i)=>i);
     proof.knowledge=account(ids,this.investigations);
     proof.frontier=[true,false].map(spread=>narrow(this.belief,query,spread).keep.length);
   }
   return {command:{d:6,p:mark.point},proof,terminal,utility};
 }
 effect(n,t){
   if(!this.index)return false;
   const {query,phase}=t.proof;
   const after=current(n,this.index);
   return !!after&&same(after.flat(),phase==='refine'?query:t.proof.partition.flat());
 }
 observe(s,n,c,credit,trial,film){
   const item=this.index;
   if(!item||this.retired||c.d!==6||!c.p)return;
   const sets=current(s,item);
   if(!sets||!separate(sets))return;
   const i=location(item.q.line,c.p),j=location(item.other.line,c.p);
   if(i<0&&j<0)return;
   if(this.options.surveyCounts&&trial){
     const counts=this.options.surveyCounts;
     counts.asked++;
     if(trial.proof.attempt)counts.commits++;
     if(credit)counts.credit++;
     const k=i>=0?i:item.q.colors.indexOf(item.other.colors[j]);
     const seen=calibrated(sets,k,item.points),before=this.frameReadings.get(k);
     if(seen){
       const id=JSON.stringify(seen);
       if(before&&before.current!==id){
         counts.rebound++;
         if(before.all.has(id))counts.returned++;
       }
       const all=before?.all??new Set();
       all.add(id);this.frameReadings.set(k,{current:id,all});
     }
   }
   if(credit)return {ok:i>=0,terminal:true,isolated:i>=0&&sets[i].length===1};
   if(!n)return;
   const after=current(n,item);
   let observation,revision;
   if(i>=0){
     observation=spreadEvidence(item.points,sets[i],s.rows,film);
     if(!observation&&this.options.surveyLaws){
       observation=transient(item.points,sets[i],s.rows,film);
       if(observation&&this.options.surveyCounts)this.options.surveyCounts.transient++;
     }
     if(observation){
       revision=narrow(this.belief,sets[i],observation.spread);
       this.tests++;
       this.belief=revision.keep;
     }
   }
   const focused=j>=0&&after&&same(after.flat(),sets[item.q.colors.indexOf(item.other.colors[j])]);
   // A change of frame without a response can identify the navigator.
   // Keep this evidence even if it invalidates the very first choice.
   const refined=i>=0&&!observation&&after&&separate(after)&&same(after.flat(),sets[i]);
   if(refined){
     const evidence=1+Math.abs(item.advantage);
     this.roles.set(item.q.signs.join(''),-evidence);
     this.roles.set(item.other.signs.join(''),evidence);
     if(!this.tests)this.resetReason=sets[i].slice();
   }
   if(this.investigations&&after&&(focused||observation)){
     const ids=item.points.map((_,k)=>k);
     const allow=focused?ids:narrow(ids,sets[i],observation.spread).keep;
     if(!this.investigations.length)this.investigations.push({scene:sets,allow:ids});
     this.investigations.push({scene:after,allow});
   }
   const ok=!!(focused||observation&&!revision.contradiction);
   if(ok)this.confirmed++;
   else if(trial)this.retired=true;
   return {ok,focused:!!focused,refined:!!refined,observation,revision};
 }
}

// Follow a short-lived wave across spatially disjoint readings. A final
// identical image, an empty recording or a partial sweep is inconclusive.
export function transient(points,query,before,film){
 if(!film?.length||!query.length||query.length>=points.length)return;
 const touched=new Set();
 let first,last,segments=0,peak=0;
 for(const [j,rows] of film.entries()){
   if(points.some(([x,y])=>rows?.[y]?.[x]==null||before?.[y]?.[x]==null))return;
   const moved=points.flatMap(([x,y],i)=>rows[y][x]!==before[y][x]?[i]:[]);
   if(first==null){
     if(!same(moved,query))continue;
     first=j;
   }
   if(!moved.length)continue;
   if(last!=null&&j>last+1)return;
   last=j;
   const n=touched.size;
   for(const i of moved)touched.add(i);
   if(n<touched.size)segments++;
   peak=Math.max(peak,moved.length);
   if(touched.size===points.length&&segments>1)return {first,last,segments,peak,spread:true,transient:true};
 }
}
export function calibrated(view,index,points){
 if(!view?.[index]?.length)return;
 const p=view[index].map(i=>points[i]);
 if(p.some(t=>!t))return;
 const [x,y,r,b]=box(p);
 return {extent:[r-x,b-y],origin:[x,y],members:p.map(t=>t.join(',')).sort()};
}
export function reusable(old,now){
 if(!old?.length||!now?.length)return;
 const id=t=>JSON.stringify(t);
 const known=new Set(old.map(id)),next=new Map(now.map((t,i)=>[id(t),i]));
 if(known.size!==old.length||next.size!==now.length||known.size!==next.size||![...known].every(k=>next.has(k)))return;
 return old.map(t=>next.get(id(t)));
}
export function transplant(snapshot,points){
 const reindex=reusable(snapshot.points,points);
 if(!reindex||!snapshot.belief.length||snapshot.belief.some(i=>reindex[i]==null))return;
 return snapshot.belief.map(i=>reindex[i]);
}
export function paidDecision(belief,sets,left,{change=0,commit=1,probe=1}={}){
 const next=nextQuestion(belief,sets);
 if(!next)return;
 const known=belief.length===1,leaf=sets[next.index].length===1;
 const remaining=commit+change+Number(!known||!leaf)*probe;
 if(remaining>left)return;
 return {...next,remaining,commit,change,known,ready:known&&leaf};
}
