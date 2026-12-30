// Look for a fresh observation from a reachable viewpoint. A translated
// visible area must have been observed: it is not inferred from a blank
// region alone. Recalculate the frontier and the need for supplies at
// every observation.
import {move,key,at,taxicab} from './scene.mjs';
import {SurveyGraph} from './trip-order.mjs';
import {destination} from './carrier.mjs';
import {motionModels} from './supports.mjs';
import {potential} from './supplies.mjs';

export class Viewpoints{
  support=0;
  contrary=0;
  distances=[];
  counts=new Map();
  watch(s,n,memory,groups,delta,result){
    if(!result?.broad||groups?.length!==1)return;
    const g=groups[0],p=destination(g,delta);
    if(!p||taxicab(p,g.center)!==g.rate)return;
    const [dx,dy]=[p[0]-g.center[0],p[1]-g.center[1]];
    let yes=0,no=0;
    const ranges=[];
    for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){
      const a=s.rows[y][x],b=n.rows[y][x];
      if(a===b)continue;
      const seen=a===memory.shade;
      if(!seen&&b!==memory.shade)continue;
      const center=seen?p:g.center;
      const distance=(x-center[0])*dx+(y-center[1])*dy;
      if((seen?distance:-distance)>0)yes++;
      else no++;
      ranges.push(taxicab(center,[x,y]));
    }
    if(yes>no*2){
      this.support++;
      this.distances.push(ranges.sort((a,b)=>a-b)[Math.floor(ranges.length*.8)]);
    }else this.contrary++;
  }
  estimate(){
    const ordered=this.distances.slice().sort((a,b)=>a-b);
    return ordered[Math.floor(ordered.length/2)];
  }
  offer(memory,e,s,live,bodies,groups,menu,left,options,plans){
    if(!memory.active||!groups.length||this.support<=this.contrary||options.noSeek)return;
    if(groups.length!==1||!menu.some(move))return;
    const radius=this.estimate();
    if(!radius)return;
    const g=groups[0];
    const {rate,center,pose}=g;
    const view=p=>{
      const points=[];
      for(let y=Math.max(0,p[1]-radius);y<=Math.min(memory.h-1,p[1]+radius);y++){
        const a=radius-Math.abs(y-p[1]);
        for(let x=Math.max(0,p[0]-a);x<=Math.min(memory.w-1,p[0]+a);x++){
          if(!memory.last[y*memory.w+x])points.push(y*memory.w+x);
        }
      }
      return {points};
    };
    const here=view(center),baseline=new Set(here.points);
    const reading=e.accord?.quantity?.current;
    const supplies=potential(s,reading,g);
    const budget=reading?.remaining??left;
    const graph=options.tripOrder?new SurveyGraph(center,Math.min(budget,left)):undefined;
    const model=motionModels(e,s,bodies,options)[0];
    const drift=e.accord?.drift.projector(s,g);
    this.counts.set(key(center),(this.counts.get(key(center))??0)+1);
    const initial={at:center,places:bodies.map(v=>v.t.p),route:[],risk:0};
    const queue=[initial],seen=new Set([key(center)]);
    let best;
    for(const v of queue){
      const length=v.route.length;
      if(length>=left||length>=budget||seen.size>600)continue;
      for(const d of menu){
        if(!move(d)||!length&&e.tried.get(String(d)))continue;
        const edge=model.project(v.places,d);
        if(!edge||!g.consistent(edge.state))continue;
        let p=pose(edge.state);
        const push=drift?.(p);
        if(push){
          for(const j of g.members)edge.state[j]=at(edge.state[j],[push.to[0]-p[0],push.to[1]-p[1]]);
          p=push.to;
        }
        const id=key(p);
        if(seen.has(id)){
          if(graph)graph.remember(v.at,d,p,view(p).points.filter(k=>!baseline.has(k)).length);
          continue;
        }
        seen.add(id);
        const cost=length+1;
        const marked=supplies.get(id)?.same&&!e.accord?.rejected.has(id);
        const reserve=budget-cost;
        if(reserve<1&&!marked)continue;
        const gain=view(p),fresh=gain.points.filter(k=>!baseline.has(k));
        graph?.remember(v.at,d,p,fresh.length);
        const next={at:p,places:edge.state,route:[...v.route,d],risk:v.risk+edge.risk,
          first:v.first??edge.state,points:v.points??fresh,via:v.via??(marked?cost:undefined)};
        queue.push(next);
        if(fresh.length<rate**2)continue;
        const visits=this.counts.get(id)??0;
        const relevance=fresh.length/(radius*rate);
        const merit=relevance/Math.pow(cost+.5,.7)-.2*next.risk-.25*visits;
        if(!best||best.merit<merit)best={...next,merit,id,fresh:fresh.length};
      }
    }
    if(!best||best.merit<=0)return;
    if(graph){graph.truncated=seen.size>600;this.comparison=graph}
    const route=best.route;
    const display=e.accord?.certified.size;
    const expected=best.points.length;
    const utility=(display?3.8:1.65)+Math.min(1.1,best.merit/3);
    plans.push({command:{d:route[0]},utility,route,projection:best.first,relation:'discovery',
      terms:[live[g.i].t],expanded:queue.length,discovery:{from:center,to:best.at,radius,expected,
        support:this.support,contrary:this.contrary,cells:best.fresh,reserve:budget,via:best.via},
      sample:best.points});
  }
}
