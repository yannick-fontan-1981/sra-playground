// A changing position may be predictable with no command at all.
// Learn the period of a *relation between sightings*. A gap does not
// count as a confirming observation. A visible contradiction cancels
// the cycle before any subsequent use.
import {intern} from './collections.mjs';
import {key,by,move,unit} from './scene.mjs';
import {readings} from './variables.mjs';
import {form} from './orbits.mjs';
const track=t=>t.scale+'/'+t.identity;
export function visible(s){
  const map=new Map();
  for(const [k,items] of by(readings(s),track)){
    if(items.length===1)map.set(k,items[0]);
  }
  return map;
}
export function shapeCode(t){
  const seen=new Map();
  const tokens=t.tokens.map(k=>{
    if(k<0)return -1;
    return intern(seen,k);
  });
  return form({...t,tokens});
}
function cycleAt(series,n){
  const table=new Map(),tests=new Set(),variety=new Set();
  let support=0,separated=0;
  const locations=new Set();
  for(const q of series){
    if(!q)continue;
    const phase=q.index%n;
    const old=table.get(phase);
    const k=key(q.p);
    if(old){
      if(key(old.p)!==k)return;
      support++;
      tests.add(phase);
      if(q.command!=null&&old.command!=null&&q.command!==old.command)separated++;
    }
    if(q.command!=null)variety.add(q.command);
    locations.add(k);
    table.set(phase,q);
  }
  if(table.size<n||locations.size<2||tests.size<2)return;
  let contrary=0;
  for(const [j,q] of series.entries()){
    if(!q)continue;
    const d=Number(q.command);
    if(!move(d))continue;
    const axis=unit[d][0]?1:0;
    const before=series[j-1];
    if(before?.index===q.index-1&&before.p[axis]!==q.p[axis])contrary++;
  }
  return {period:n,table,support,separated,variety:variety.size,contrary};
}
export function oscillation(series){
  const n=series.length;
  if(n<4)return;
  // The shortest cycle wins only if all its phases are grounded.
  for(let d=2;d<=n-2;d++){
    const motion=cycleAt(series,d);
    if(motion)return motion;
  }
}
const pos=(cycle,i)=>cycle.table.get(i%cycle.period).p;
export class Rhythm{
  events=new EventClock();
  sequences=new Map();
  confirmed=new Map();
  tick=-1;
  observe(items,command,ref){
    this.tick++;
    const index=this.tick;
    this.direct=items;
    for(const [name,t] of items){
      if(!this.sequences.has(name))this.sequences.set(name,{word:[],first:t.p,different:false});
    }
    const rejected=[];
    for(const [name,h] of this.sequences){
      const t=items.get(name);
      const z=this.confirmed.get(name);
      const p=t?.p;
      h.word.push(t?{p,index,command,ref}:null);
      if(!p)continue;
      if(z&&key(pos(z,index))!==key(p)){
        rejected.push({period:z.period,expected:pos(z,index),p,ref,from:z.ref});
        this.confirmed.delete(name);
      }
      h.different||=key(h.first)!==key(p);
      if(!h.different)continue;
      const motion=this.confirmed.has(name)?cycleAt(h.word,z.period):oscillation(h.word);
      if(motion)this.confirmed.set(name,{...motion,ref,latest:index,t});
    }
    return rejected;
  }
  // A missed displacement, an advance and a hidden reading are different
  // observations. Calibrate once per actual command, never per fragment.
  resolve(items,command,ref,blocked,options){
    const facts=this.forecasts().filter(t=>t.distinct).map(t=>{
      const p=items.get(t.name)?.p;
      return {truth:p?key(t.to)===key(p):null,fixed:p?key(t.from)===key(p):null,didMove:!blocked};
    });
    const held=blocked&&!options.unconditional&&this.events.held(false);
    this.events.update(facts);
    if(held)return [];
    return this.observe(items,command,ref);
  }
  autonomous(){
    const parts=new Set();
    for(const {t,period,separated,support,contrary,latest}of this.confirmed.values()){
      if(latest!==this.tick||!separated||support<period)continue;
      if(contrary)for(const i of t.members)parts.add(i);
    }
    return parts;
  }
  forecasts(delay=1){
    const list=[];
    for(const [name,cycle] of this.confirmed){
      if(cycle.latest+cycle.period<this.tick)continue;
      const from=pos(cycle,this.tick),to=pos(cycle,this.tick+delay);
      list.push({name,from,to,cycle,now:this.tick,hidden:this.tick!==cycle.latest,
        distinct:key(to)!==key(from),separated:cycle.separated>0});
    }
    return list;
  }
}
export function trajectory(report,after){
  return pos(report.cycle,report.now+after);
}

// Which event advances a timer? The loss of a predicted displacement
// is informative only if the competing clocks predicted different things.
// Count simultaneous evidence of each sign at most once.
export class EventClock{
  // A cyclic explanation competes with persistence. One confirmation
  // can be a coincidence, so require a second independent observation.
  dynamic=0;
  static=0;
  credible(separated){
    return separated&&this.dynamic>=this.static+2;
  }
  advances=0;
  waits=0;
  held(willMove){
    return willMove===false&&this.waits>=this.advances;
  }
  update(facts){
    let yes=false,no=false,active=false,steady=false;
    for(const {didMove,truth,fixed} of facts){
      if(truth==null||fixed==null||truth===fixed)continue;
      active||=truth;
      steady||=fixed;
      if(didMove!==false)continue;
      yes||=truth;
      no||=fixed;
    }
    this.dynamic+=Number(active);
    this.static+=Number(steady);
    this.advances+=Number(yes);
    this.waits+=Number(no);
  }
}

// Relate the carrier clock to any independent token whose trajectory is
// visible. A gap beneath a carrier can be predicted but supplies no proof.
export function itineraries(clock,group,{plainClock=false,noGating=false}={}){
  const out=[];
  if(!clock)return out;
  const align=p=>p.map((x,j)=>group.center[j]+Math.round((x-group.center[j])/group.rate)*group.rate);
  for(const report of clock.forecasts()){
    const {from,cycle,hidden}=report;
    if(!plainClock&&!(noGating?report.separated:clock.events.credible(report.separated)))continue;
    const {t}=cycle;
    const w=t.a*t.scale,h=t.b*t.scale;
    if(w>group.w||h>group.h)continue;
    if(!hidden&&group.parts.some(u=>t.members.includes(u.i)))continue;
    const p=align(from);
    if(hidden&&key(p)!==key(group.center))continue;
    const structure=shapeCode(t);
    const locations=Array.from({length:cycle.period},(_,i)=>align(trajectory(report,i)));
    const mark={structure,a:t.a,b:t.b,hollow:t.tokens.includes(-1),
      objects:[...new Set(t.tokens.filter(x=>x>=0))].map(color=>({color}))};
    out.push({p,locations,mark,from,ref:cycle.ref,separated:cycle.separated,support:cycle.support,hidden});
  }
  // Several readings of the same moving motif must not count as
  // independent causes. Suppress a strict fragment on the same path.
  return out.filter(t=>!out.some(other=>t!==other&&
    other.mark.a*other.mark.b>t.mark.a*t.mark.b&&
    other.locations.length===t.locations.length&&
    other.locations.every((p,j)=>key(p)===key(t.locations[j]))));
}
export function itinerary(paths,p,item){
  const match=paths.filter(x=>key(x.p)===key(p)&&(!item||x.mark.structure===item.structure));
  if(match.length===1)return match[0];
}
export const isAt=(route,p,delay)=>key(route.locations[delay%route.locations.length])===key(p);
export function atTime(markers){
  const staticMap=new Map(),changing=[],periods=new Set();
  for(const [k,t]of markers){
    if(t.rhythm){
      changing.push(t);
      periods.add(t.rhythm.locations.length);
    }else staticMap.set(k,t);
  }
  const phase=changing.length?t=>[...periods].map(d=>t%d).join('/'):()=>'';
  const find=(p,time)=>{
    const fixed=staticMap.get(key(p));
    const matches=changing.filter(t=>isAt(t.rhythm,p,time));
    if(!matches.length)return fixed;
    if(matches.length!==1||fixed)return null;
    return {...matches[0],p};
  };
  return {phase,find,changing};
}
