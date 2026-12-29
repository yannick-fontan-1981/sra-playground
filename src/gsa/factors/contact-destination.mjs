// A previous contact can focus a search for an objective. It is not
// sufficient to declare the other marks irrelevant or to infer access.
import {at,unit,key,move,contains} from './scene.mjs';
import {ObligationStudy} from './obligation-study.mjs';
import {movementChart,distances} from './obligation-tours.mjs';
import {sitesOnChart,recordContact,scoreSites} from './contact-intent.mjs';
import {gridView,chartSites,chartContact,released} from './chart-intent.mjs';
export const intentCounts=()=>Object.fromEntries(
  'observed inferred credited transferable continuing grounded offered selected queried unique supports rivals conflicts empty reachable projected reached confirmed contradicted rejected preserved replanned expanded vanished denied'.split(' ').map(k=>[k,0]));
const tolerance=1e-7;
export function recipient(scores,which){
  const best=[...scores.values()].sort((a,b)=>b[which]-a[which]);
  if(!best.length||best[0][which]<=0||best[1]&&best[1][which]>=best[0][which]-tolerance)return;
  return {candidate:best[0],margin:(best[0][which]-(best[1]?.[which]??0))/best[0][which]};
}
export function visitsTo(s,track,sites,menu,left,refused=track.refused){
  const steps=track.steps();
  const actions=menu.filter(move).map(d=>[d,at([0,0],unit[d],steps[unit[d][0]?0:1])]);
  const material=track.floors;
  const body=track.body;
  const chart=movementChart(s,body,actions,material,refused,(p,id,ground)=>
    contains(body.bbox,p)||sites.has(id)||ground.has(s.rows[p[1]][p[0]]));
  const paths=distances(chart.graph,chart.origin,left);
  return {paths,chart};
}

// Agreement of two descriptions of the same site is useful for
// resolving a tie. It does not provide two observed successes.
export function election(sites,history,counts){
  const ratings=scoreSites(sites,history);
  const a=recipient(ratings,'roles'),b=recipient(ratings,'direct');
  if(!b||!b.candidate.strong||b.margin<.08)return;
  if(a&&a.candidate!==b.candidate){counts.conflicts++;return}
  const shared=recipient(ratings,'shared');
  if(shared&&shared.candidate!==b.candidate){counts.conflicts++;return}
  const tally=Number(!!a)+Number(!!shared);
  if(!tally&&b.candidate.strong<2)return;
  counts.unique++;
  return {site:b.candidate.t,agreement:tally,margin:b.margin,support:b.candidate.strong};
}
export function travelGraph(v,given,refused,menu,goal,allowed){
  const graph=new Map(),start=key(v.actor.p);
  for(const cell of v.m.cells){
    const origin=key(cell.p),edges=[];
    if(origin!==goal)for(const action of menu.filter(move)){
      const to=at(cell.p,unit[action]),next=v.m.at(to);
      if(!next||refused.has(origin+'>'+action))continue;
      const id=key(to);
      if(id!==goal&&id!==start&&!given.has(next.code)&&!allowed?.has(id))continue;
      edges.push({to:id,action});
    }
    graph.set(origin,edges);
  }
  return graph;
}
export function travel(v,given,refused,menu,left,goal){
  return distances(travelGraph(v,given,refused,menu,goal),key(v.actor.p),left);
}
function prediction(s,t){
  if(!s)return;
  if(t.mark){
    const v=gridView(s,t.mark);
    if(v)return key(v.actor.p)===t.expected;
  }else return s.objects.some(o=>o.kind===t.kind&&key(o.p)===t.expected);
}
const retain=(history,t)=>{
  if(t){history.push(t);if(history.length>10)history.shift()}
};
const candidate=(e,path,before,frame,extra)=>{
  if(!path?.length)return;
  const {to,action}=path[0],step=path.length;
  return {command:{d:action},suffix:step,expected:to,origin:before,
    utility:1.4+.32*e.agreement+.4*Math.min(3,e.support)+.45*e.margin-.008*step,
    terminal:step===1,goal:e.site.name,...extra,
    proof:{law:'contactIntent',basis:frame,phase:'projection',witnesses:e.support,
      margin:e.margin,concurrence:e.agreement,cost:step}};
};


// Two independent witnesses can refer to the same landmark. Rebind it
// after each public gesture. Recompute reachability even on a correct
// prefix, since a destination can have requirements elsewhere.
export class ContactIntent{
  constructor(){
    this.counts=intentCounts();
    this.parts=[];this.overview=[];this.whole=[];
    this.track=new ObligationStudy();this.boundary();
  }
  boundary(){
    this.track.boundary();this.reference=undefined;this.first=undefined;
    this.refused=new Set();this.rejected=new Set();this.ground=new Set();
    this.errors=0;this.last=undefined;this.hold=undefined;
  }
  share(companion){
    this.reference=companion;
  }
  frame(s){
    const mark=this.reference?.selected;
    if(!mark||mark.support<2)return;
    const v=gridView(s,mark);
    if(!v)return;
    if(!this.first||this.first.id!==v.id){
      this.first={id:v.id,sites:chartSites(v)};
      this.ground.clear();this.refused.clear();this.hold=undefined;
    }
    for(const k of this.reference.vacant??[])this.ground.add(k);
    for(const t of this.reference.samplesOfGround??[])
      if(!t.contact&&t.cell.copies>1)this.ground.add(t.cell.code);
    return v;
  }
  byParts(s,v,menu,left){
    if(!v||!this.parts.length&&!this.overview.length)return;
    const r=this.counts;
    const now=chartSites(v);
    r.queried++;
    let initial=this.hold;
    if(!initial&&this.overview.length)initial=this.hold=election(this.first.sites,this.overview,r);
    const current=this.parts.length&&election(now,this.parts,r);
    if(initial&&current&&initial.site.name!==current.site.name){r.conflicts++;return}
    const e=current||initial;
    if(!e||!this.ground.size)return;
    const goal=e.site.name;
    if(this.rejected.has(v.id+'/'+goal))return;
    if(!now.has(goal)){r.vanished++;return}
    const paths=travel(v,this.ground,this.refused,menu,left,goal);
    r.expanded+=paths.size;
    const path=paths.get(goal);
    if(!path?.length)return;
    r.reachable++;
    if(current&&initial)r.supports++;
    const mark={d:v.d,tag:v.tag,phase:v.m.phase,support:2};
    return candidate(e,path,key(v.actor.p),current?'fragment':'opening',
      {mark,frame:v.id,source:now.get(goal).source});
  }
  byBody(s,menu,left){
    const b=this.track,r=this.counts;
    if(!this.whole.length||b.observations<2||!b.body||!b.floors.size)return;
    if(!s.objects.some(t=>t.signature===b.body.signature))return;
    const sites=sitesOnChart(s,b.body,b.steps(),b.floors);
    const e=election(sites,this.whole,r);
    if(!e||this.rejected.has('body/'+e.site.name))return;
    const {paths}=visitsTo(s,b,sites,menu,left);
    r.expanded+=paths.size;
    const path=paths.get(e.site.name);
    if(!path?.length)return;
    r.reachable++;
    return candidate(e,path,key(b.body.p),'body',
      {kind:b.body.kind,frame:'body',source:e.site.pos});
  }
  propose(s,menu,left){
    if(!menu.some(move)||left<1)return;
    const v=this.frame(s),r=this.counts;
    if(v)r.grounded++;
    if(this.errors>=3||!this.whole.length&&!this.parts.length&&!this.overview.length)return;
    r.transferable++;
    const a=this.byParts(s,v,menu,left),b=this.byBody(s,menu,left);
    if(!a&&!b){r.empty++;return}
    if(a&&b){
      r.rivals++;
      if(a.source.some((x,i)=>Math.abs(x-b.source[i])*2>v.d)||a.command.d!==b.command.d){
        r.conflicts++;return;
      }
      a.utility+=.4;a.proof.converged=true;
    }
    const t=a||b;
    if(this.last){
      if(this.last.frame===t.frame&&this.last.goal===t.goal&&this.last.suffix===t.suffix+1){
        r.continuing++;t.utility+=.35;
      }else r.replanned++;
    }
    r.offered++;r.projected+=Number(t.terminal);
    return t;
  }
  effect(n,test){return prediction(n,test)}
  challenge(t,ok){
    if(!t.terminal||!ok)return;
    this.rejected.add(t.frame+'/'+t.goal);
  }
  observe(s,n,c,credit,t){
    const r=this.counts;
    if(t)r.selected++;
    this.last=undefined;
    const mark=this.reference?.selected;
    if(credit){
      const a=chartContact(s,c,mark,this.first),b=recordContact(this.track,s,c);
      if(a?.sample||a?.first||b?.sample)r.inferred++;
      retain(this.parts,a?.sample);retain(this.overview,a?.first);retain(this.whole,b?.sample);
      if(t){
        r.credited++;
        if(t.terminal)r.reached++;
      }
      this.boundary();return {ok:true};
    }
    if(!n){this.boundary();return}
    this.track.observe(s,n,c,false);
    if(!move(c.d))return;
    r.observed++;
    const v=gridView(s,mark),w=v&&gridView(n,mark);
    if(v&&w){
      const before=key(v.actor.p),after=key(w.actor.p);
      if(before===after){this.refused.add(before+'>'+c.d);r.denied++}
      else if(after===key(at(v.actor.p,unit[c.d]))){
        const code=released(w,v.actor.p);
        if(code!=null&&w.m.at(v.actor.p).copies>1){this.ground.add(code);r.preserved++}
      }
    }
    if(!t)return;
    const ok=prediction(n,t);
    if(ok){r.confirmed++;this.last=t}
    else if(ok==null)r.vanished++;
    else{r.contradicted++;this.errors++}
    if(t.terminal&&ok){this.rejected.add(t.frame+'/'+t.goal);r.rejected++}
    return {ok:!!ok&&!t.terminal};
  }
}
