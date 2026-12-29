// Connect control evidence to alternative interpretations of repeated
// landmarks. A contact is not a collection. Wait for the actor to leave
// before deciding whether a mark actually disappeared.
import {move,unit,key,taxicab,displacements,contains,by} from './scene.mjs';
import {movementChart,goalsForVisits,itinerary} from './obligation-tours.mjs';
export const tourCounts=()=>Object.fromEntries(
  'proposals frames grounded multiples hypotheses planned expanded cut visited revisited retained disputed offered selected achieved credited hit missed pruned learned abstained'.split(' ').map(k=>[k,0]));
const site=f=>key(f.p);
const delta=(p,d,k)=>[p[0]+d[0]*k,p[1]+d[1]*k];
const scoreOf=t=>t.scale/(t.copies+1);
function movers(s,n,c,body){
  if(!move(c.d))return [];
  const v=unit[c.d],axis=v[0]?0:1;
  const candidates=displacements(s,n).pairs.filter(({d,old,now})=>
    (!body||body.signature===old.signature)&&
    d[axis]*v[axis]>0&&!d[1-axis]&&Math.abs(d[axis])<=Math.max(s.w,s.h)/3&&
    (old.margin>0||now.margin>0)&&old.copies<=4);
  return candidates.sort((a,b)=>scoreOf(b.old)-scoreOf(a.old));
}
function touchesFloor(s,t,floors){
  return [...t.neighbors].some(i=>floors.has(s.all[i]?.color));
}
export function landmarks(s,b,steps,floors){
  const sites=new Map(),[u,v]=steps;
  for(const t of s.objects){
    if(t.signature===b.signature||contains(b.bbox,t.p)||t.scale>Math.max(u,v,b.scale)*1.7||
      t.copies>14||!t.margin||floors.has(t.color)||!touchesFloor(s,t,floors))continue;
    const dx=Math.round((t.p[0]-b.p[0])/u),dy=Math.round((t.p[1]-b.p[1])/v);
    if(!dx&&!dy)continue;
    const p=[b.p[0]+dx*u,b.p[1]+dy*v];
    if(!contains(t.bbox,p)&&taxicab(p,t.p)>.45*Math.min(u,v))continue;
    const at=key(p),prev=sites.get(at);
    if(!prev||prev.t.area<t.area)sites.set(at,{at,t,p,shape:t.shape,color:t.color,role:t.kind});
  }
  return sites;
}
function actorsMenu(menu,step){
  return menu.filter(move).map(d=>[d,delta([0,0],unit[d],unit[d][0]?step[0]:step[1])]);
}
function alternatives(s,b,steps,menu,floors,refused,avoid,left,evidence,counts){
  const marks=landmarks(s,b,steps,floors);
  if(marks.size<1||marks.size>22)return;
  const ends=[],groups=[];
  for(const [role,sites]of by([...marks.values()],t=>t.role)){
    const score=evidence.get(role)??0;
    if(sites.length===1)ends.push(sites[0]);
    if(score<0||sites.length>10||sites.length===1&&!score)continue;
    groups.push({role,sites});
  }
  if(!groups.length)return;
  counts.multiples++;
  // Cold hypotheses require a structural contrast. Once a role has
  // disappeared after contact it can be followed without an exit cue.
  const targets=goalsForVisits(groups,ends,role=>Math.min(2,evidence.get(role)??0))
    .filter(g=>ends.length||g.evidence>0||g.required.length>=3);
  if(!targets.length)return;
  counts.hypotheses+=targets.length;
  const commands=actorsMenu(menu,steps);
  const chart=movementChart(s,b,commands,floors,refused,(p,k,pass)=>
    marks.has(k)||contains(b.bbox,p)||pass.has(s.rows[p[1]][p[0]]));
  let best,budget=18000;
  for(const goal of targets.slice(0,12)){
    if(budget<50)break;
    if(goal.exit&&!chart.coords.has(goal.exit)||!goal.required.every(x=>chart.coords.has(x)))continue;
    const route=itinerary(chart.graph,chart.origin,goal.required,goal.exit,left,
      Math.min(4500,budget),avoid,true);
    if(!route)continue;
    counts.expanded+=route.expanded;budget-=route.expanded;
    if(route.cut)counts.cut++;
    if(!route.path?.length)continue;
    counts.planned++;
    const score=goal.evidence-.012*route.path.length+.09*Math.min(4,goal.required.length);
    if(!best||score>best.score)best={goal,score,path:route.path,marks};
  }
  return best;
}
export class ObligationStudy{
  constructor(counts=tourCounts()){this.counts=counts;this.boundary()}
  boundary(){
    this.body=undefined;this.observations=0;this.axes=[0,0];this.floors=new Set();
    this.refused=new Set();this.evidence=new Map();this.avoid=new Map();
    this.traversed=undefined;this.failures=0;this.carry=undefined;
  }
  steps(){
    if(!this.axes.some(Boolean))return;
    return [this.axes[0]||this.axes[1],this.axes[1]||this.axes[0]];
  }
  propose(s,menu,left){
    const r=this.counts;
    if(!menu.some(move)||this.failures>=3)return;
    r.proposals++;
    if(!this.body||this.observations<2||!this.floors.size||!left)return;
    const b=s.objects.find(t=>t.signature===this.body.signature);
    if(!b)return;
    r.grounded++;
    const steps=this.steps(),here=site(b);
    const saved=this.carry&&this.carry.from===here&&this.carry.path.length<=left&&
      menu.includes(this.carry.path[0].action)&&this.carry;
    const result=saved||alternatives(s,b,steps,menu,this.floors,this.refused,
      this.avoid.get(here),left,this.evidence,r);
    if(!result){r.abstained++;return}
    const {goal,path,marks}=result;
    const {action:d,to}=path[0],known=this.evidence.get(goal.role)??0;
    const finishing=known>0&&goal.exit&&goal.required.length===1&&goal.required[0]===to;
    const evidence=Number(this.axes.every(Boolean))+.5*Number(!!saved)+Math.min(2,known);
    const proof={law:'orderedVisits',phase:'projection',roles:goal.kind,already:known,
      branches:goal.required.length,destination:!!goal.exit,controls:this.observations,
      price:path.length,units:steps};
    r.offered++;
    return {command:{d},proof,expected:to,kind:b.kind,origin:here,
      continuation:path.length>1&&(!marks.has(to)||finishing)?{...result,from:to,path:path.slice(1)}:undefined,
      terminal:path.length===1,suffix:path.length,utility:1.65+.45*evidence+.20*goal.evidence};
  }
  effect(n,test){
    return !!n?.objects.some(t=>t.kind===test.kind&&site(t)===test.expected);
  }
  observe(s,n,c,credit,t){
    const r=this.counts;
    this.carry=undefined;
    if(t)r.selected++;
    if(credit||!n){
      if(t&&credit){r.credited++;if(t.terminal)r.achieved++}
      this.boundary();return {ok:!!credit};
    }
    if(!move(c.d))return;
    r.frames++;
    if(t){
      const ok=this.effect(n,t);
      if(ok){r.hit++;this.carry=t.continuation}
      else{
        r.missed++;this.failures++;
        if(!this.avoid.has(t.origin))this.avoid.set(t.origin,new Set());
        this.avoid.get(t.origin).add(c.d);
      }
    }
    let a=movers(s,n,c,this.body);
    if(!a.length&&this.body){
      if(n.objects.some(t=>t.signature===this.body.signature)){
        this.refused.add(site(this.body)+'>'+c.d);r.pruned++;
        return {ok:false};
      }
      this.body=undefined;this.observations=0;this.traversed=undefined;
      a=movers(s,n,c);
    }
    if(!a.length||a.length>1&&scoreOf(a[0].old)===scoreOf(a[1].old))return {ok:false};
    const {old,now,d}=a[0];
    const axis=d[0]?0:1,length=Math.abs(d[axis]);
    if(this.axes[axis]&&this.axes[axis]!==length){
      this.observations=0;this.carry=undefined;
    }
    this.axes[axis]=length;
    this.observations++;this.body=now;
    // Recover exposed material from newly vacated pixels, keeping the
    // most common ground cue. Do not assume a fixed background colour.
    const released=new Map();
    for(const [u,v]of old.mask){
      const p=[old.x+u,old.y+v];
      if(contains(now.bbox,p))continue;
      const piece=n.label(p);
      if(piece&&(piece.area>old.area||!piece.bounded))
        released.set(piece.color,(released.get(piece.color)??0)+1);
    }
    const floor=[...released].sort((a,b)=>b[1]-a[1])[0]?.[0];
    if(floor!=null)this.floors.add(floor);
    const previous=this.traversed;
    if(previous&&previous.at===site(old)){
      const still=n.objects.some(q=>q.kind===previous.role&&site(q)===site(previous.t));
      const value=(this.evidence.get(previous.role)??0)+(still?-1:1);
      this.evidence.set(previous.role,value);r.revisited++;
      if(still){r.disputed++;this.carry=undefined}else r.learned++;
    }
    const marks=landmarks(s,old,this.steps(),this.floors);
    this.traversed=marks.get(site(now));
    if(this.traversed)r.visited++;
    if(t&&this.carry)r.retained++;
    return {ok:!!t&&this.effect(n,t)};
  }
}
