// A changing position may be predictable with no command at all.
// Learn the period of a *relation between sightings*. A gap does not
// count as a confirming observation. A visible contradiction cancels
// the cycle before any subsequent use.
import {key,by} from './scene.mjs';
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
    if(!seen.has(k))seen.set(k,seen.size);
    return seen.get(k);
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
  return {period:n,table,support,separated,variety:variety.size};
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
