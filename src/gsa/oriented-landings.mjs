import {act,Investigation,licensed,numberOf} from './law-program.mjs';
import {board} from './terrain-panel.mjs';
import {portalFloors,readFloor,ways,adjacent} from './portal-floors.mjs';
import {name,region,arrived,itinerary,transition,measureAllowance,forecastBar,attempt} from './landing-search.mjs';

const approach={laws:['passage'],coherences:['C05','C13','C17']};
const map={laws:['occlusion'],coherences:['C04','C05','C13','C24']};
const detour={laws:['bridge'],coherences:['C05','C09','C21','C28']};
export const floorPose=v=>({z:v.z,p:v.p,entry:v.links.get(v.p)?.dir??0});
export function exposedFloor(m,n,credit){
  const g=credit?n.film?.[0]??(n.o?.state==='WIN'?n.rows:undefined):n.rows;
  return g&&readFloor(m,board(m,g));
}
export class OrientedLandings extends Investigation{
  constructor(k,{continuity=true}={}){super(k,'oriented-landings');this.continuity=continuity}
  recognize(b){
    if(!ways.every(d=>licensed(b,d))||licensed(b,6))return;
    const m=portalFloors(b.rows);
    if(!m)return;
    m.denied=new Set();m.history=[];m.elapsed=0;m.continuity=this.continuity;
    m.allowance={low:1,high:Infinity};m.regions=new Set([region(m,m.s)]);
    return m;
  }
  decide(m,b){
    if(m.stop)return;
    const limit=Math.min(b.left,m.allowance.high-m.elapsed);
    const plan=itinerary(m,m.s,limit);
    if(!plan?.path.length){
      if(!licensed(b,7)||!m.elapsed)return;
      const fresh=itinerary(m,m.initial,b.left-1);
      if(!fresh?.path.length||!fresh.complete)return;
      return {law:'bridge',command:act(7),cost:fresh.path.length+1,strength:.996,
        evidence:{restart:true,retained:m.maps.size,reason:'a complete cheaper path is known from the opening'}};
    }
    const d=plan.path[0],z=transition(m,m.s,d);
    return {law:m.s.entry?'passage':plan.complete?'bridge':'occlusion',
      command:act(m.axes[d-1]),strength:.996,cost:plan.path.length,
      evidence:{site:name(m.s),region:region(m,m.s)??null,floors:m.maps.size,
        visited:m.regions.size,goal:m.goal,plan:plan.path,complete:plan.complete,
        returnPath:plan.back??null,oppositeGround:plan.support??null,
        choices:plan.alternatives??1,allowance:[m.allowance.low,Number.isFinite(m.allowance.high)?m.allowance.high:null]},
      forecast:{effect:z.kind,site:name(z.s),won:arrived(m,z.s)}};
  }
  foresee(m,b,c){
    const id=numberOf(c),d=m.axes.indexOf(id)+1;
    m.pending=undefined;
    if(!d&&id!==7)return;
    const z=transition(m,m.s,d);
    if(!z)return;
    z.d=d;m.pending=z;
    const f=m.maps.get(z.s.z);
    const facts=[
      {...approach,relation:'landed-pose',expect:z.s,onCredit:true,read:v=>v&&floorPose(v),
        prior:this.experience.get(z.kind),rival:'the inverse key moves one cell even on the arrival side'},
      {...detour,relation:'floor-qualified-goal',expect:arrived(m,z.s),onCredit:true,read:(_,n,w)=>w,
        rival:'the destination coordinates complete the journey irrespective of the floor'}];
    if(f){
      facts.push({...map,relation:'recognized-walkable-map',expect:f.pattern,onCredit:true,read:v=>v?.pattern,
        prior:this.experience.get('identity'),rival:'an excursion replaces or translates the earlier map'});
      const room=region(m,z.s);
      if(room!=null)facts.push({...detour,relation:'exit-component',expect:room,onCredit:true,read:v=>{
        if(!v)return;
        const a=floorPose(v),q=a.entry?adjacent(m,a.p,a.entry):a.p;
        return v.z+'/'+(v.region.get(q)??'none');
      },rival:'all visible positions on an earlier map belong to the same reachable room'});
    }else{
      facts.push({...map,relation:'paired-face',expect:[z.s.z,z.s.p,z.s.entry,m.s.z-z.s.z],
        onCredit:true,read:v=>v&&[v.z,v.p,v.links.get(v.p)?.dir??0,v.links.get(v.p)?.dz??0],
        prior:this.experience.get('partner'),rival:'the companion is on a remote coordinate or shares the original face'});
      facts.push({...detour,relation:'available-exit',expect:true,onCredit:true,read:v=>v&&
        v.land.has(adjacent(m,z.s.p,z.s.entry)),rival:'the remote landing cannot lead to another region'});
    }
    const interval=d?forecastBar(m.allowance,m.bar.w,m.elapsed+1):[m.bar.w,m.bar.w];
    if(interval[1]-interval[0]<=1)facts.push({...approach,relation:'meter-range',expect:interval,onCredit:true,
      compare:(v,[lo,hi])=>v>=lo&&v<=hi,read:v=>v?.remaining,
      rival:'one step always spends one full tick or a blocked command is free'});
    return facts;
  }
  perceive(m,b,c,next,credit){return exposedFloor(m,next,credit)}
  revise(m,b,c,next,credit,own,v,checks){
    const z=m.pending,old=m.s;
    for(const t of checks)if(t.matched){
      if(t.relation==='landed-pose')this.experience.set(z.kind,t.proof);
      if(t.relation==='paired-face')this.experience.set('partner',t.proof);
      if(t.relation==='recognized-walkable-map'&&v.z!==old.z)this.experience.set('identity',t.proof);
    }
    if(credit)return;
    m.history.push({s:old,elapsed:m.elapsed});
    if(!v){
      m.stop=true;
      if(own)return {blocked:true,learned:true,back:1,reason:'lost reference after a change of view'};
      return;
    }
    const first=!m.maps.has(v.z);
    const s=floorPose(v);
    const restarted=name(s)===name(m.initial)&&v.remaining===m.bar.w&&
      (!z?.d||m.elapsed>0&&m.allowance.high<=m.elapsed+1);
    m.elapsed=restarted?0:m.elapsed+1;
    const inferred=measureAllowance(m.allowance,m.bar.w,m.elapsed,v.remaining);
    if(inferred)m.allowance=inferred;
    if(z&&name(s)===name(old)&&name(z.s)!==name(s))m.denied.add(attempt(old,z.d));
    m.maps.set(v.z,v);m.s=s;
    const r=region(m,s);
    if(r!=null)m.regions.add(r);
    if(first&&own&&next.canUndo){
      // Retain the newly learned chart while buying back a useless landing.
      const plan=itinerary(m,s,next.left+1);
      if(plan?.path.length&&transition(m,s,plan.path[0]).kind==='return')
        return {blocked:true,learned:true,back:1,reason:'shortest continuation returns immediately through the same passage'};
    }
  }
  restore(m,b,op){
    const v=readFloor(m,board(m,b.rows));
    const previous=op?.host==='reset'?{s:m.initial,elapsed:0}:m.history.pop();
    if(!v||!previous||name(floorPose(v))!==name(previous.s))return false;
    if(op?.host==='reset')m.history=[];
    m.maps.set(v.z,v);m.s=previous.s;m.elapsed=previous.elapsed;m.stop=false;
    return true;
  }
}
