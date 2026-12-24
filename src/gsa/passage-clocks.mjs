// Keep addresses in cell space. A mobile may be seen at its origin
// under cover, then disappear. A missed service only restarts that
// circulation, not the carrier's itinerary or previously served requests.
import {range} from './law-program.mjs';
export const coords=(m,q)=>[q%m.w,Math.floor(q/m.w)];
export function step(m,q,d){
  const [x,y]=coords(m,q);
  if(d===1&&!y||d===2&&y===m.h-1||d===3&&!x||d===4&&x===m.w-1)return q;
  const p=q+[0,-m.w,m.w,-1,1][d];
  return m.blocked.has(p)?q:p;
}
export function distance(m,q,p,diagonal=false){
  const [a,b]=coords(m,q),[x,y]=coords(m,p);
  return diagonal?Math.max(Math.abs(x-a),Math.abs(y-b)):Math.abs(x-a)+Math.abs(y-b);
}
function assign(m,o){
  const labels=m.requests.map((_,i)=>i).filter(i=>!o.done[i]);
  const result=new Map();
  const pairs=labels.flatMap(id=>{
    const q=m.tracks[id].origin;
    return o.active.filter(p=>!m.served.has(p)).map(p=>{
      const [x,y]=coords(m,q),[a,b]=coords(m,p);
      return {id,p,cost:Math.abs(y-b)*2-Math.abs(x-a)};
    });
  }).sort((a,b)=>a.cost-b.cost);
  const used=new Set();
  for(const {p,id} of pairs)if(!result.has(id)&&!used.has(p)){
    result.set(id,p);used.add(p);
  }
  return result;
}
const pace=t=>Math.max(1,t.period?Math.round(t.period/t.length):t.stride??t.initialHold);
export function observeClocks(m,o){
  const time=m.time;
  m.active=o.active;
  for(const [id,t] of m.tracks.entries()){
    if(o.done[id]&&!t.done){m.served.add(m.pos);t.done=true}
    if(t.done)continue;
    const sightings=o.moves.filter(a=>a.id===id&&t.inks.has(a.hue));
    const q=sightings.length===1?sightings[0].q:undefined;
    if(q===t.origin&&!time)t.initialHold=1;
    if(q===t.origin&&time&&t.away){
      t.period=time-t.epoch;t.epoch=time;t.away=false;
    }
    if(q===t.origin&&!t.epoch)t.initialHold=time+1;
    if(q!==t.origin){
      if(!t.away&&!t.epoch)t.stride=Math.max(1,time);
      t.away=true;
    }
    if(q!=null&&t.last!=null&&q!==t.last&&t.previous===time-1&&q!==t.origin)
      t.stride=time-t.lastChange;
    if(q!==t.last)t.lastChange=time;
    t.last=q;t.previous=time;
    if(q!=null)t.samples.set(time-t.epoch,q);
  }
  const links=assign(m,o);
  for(const [id,q] of links){
    const t=m.tracks[id];
    t.target=q;t.length=distance(m,t.origin,q,true);
  }
}
export function observeDangers(m,o){
  m.sight.set(m.time,new Set(o.dangers));
  for(const q of o.dangers)m.exposed.add(q);
}
export function startStudy(m){
  m.time=0;m.pos=m.start;m.sight=new Map();m.exposed=new Set();m.exclusions=new Set();
  m.served=new Set();m.history=[];m.lever=m.first.levers[0];
  m.tracks=m.requests.map((r,id)=>{
    const seen=m.first.moves.find(t=>t.id===id);
    return {origin:seen?.q,inks:r.candidates,epoch:0,initialHold:1,lastChange:0,samples:new Map(),done:false};
  });
  if(m.tracks.some(t=>t.origin==null))return;
  observeClocks(m,m.first);observeDangers(m,m.first);
  return m;
}
export function windowAt(m,t,time){
  if(t.target==null||t.done)return;
  const stride=pace(t),duration=t.period??Math.max(1,t.length*stride);
  const elapsed=time-t.epoch,cycles=Math.max(1,Math.ceil(elapsed/duration));
  const due=t.epoch+duration*cycles;
  const phase=elapsed%duration;
  const known=t.samples.get(phase);
  let q=known;
  if(q==null){
    const [x,y]=coords(m,t.origin),[a,b]=coords(m,t.target);
    const f=Math.floor(phase/stride)/Math.max(1,Math.floor(duration/stride));
    const cx=Math.round((a-x)*f+x),cy=Math.round((b-y)*f+y);
    q=cy*m.w+cx;
    // Once the mobile emerges, test alignment with the receiving
    // channel instead of extending a diagonal all the way to the cup.
    if(!m.hidden.has(q)&&f>0.5)q=b*m.w+cx;
  }
  return {target:t.target,due,duration,stride,q,interpolated:known==null,measuredPeriod:!!t.period};
}

// Infer independent periodic lanes. A possible phase has to survive all
// unoccluded negative observations. Multiple phases may share the lane.
// Near a boundary, retain both circulation directions until distinguished.
function lanes(m,dangerByTime){
  const predictions=new Map(),locations=[...m.exposed],n=m.time;
  const push=(dt,q)=>{
    if(!predictions.has(dt))predictions.set(dt,new Map());
    const set=predictions.get(dt);set.set(q,(set.get(q)??0)+1);
  };
  const lines=new Set(locations.flatMap(q=>[q%m.w,-1-Math.floor(q/m.w)]));
  for(const key of lines){
    const vertical=key>=0,size=vertical?m.h:m.w;
    const loc=i=>vertical?i*m.w+key:(-1-key)*m.w+i;
    const seen=range(size).filter(i=>m.exposed.has(loc(i)));
    if(seen.length<2)continue;
    for(const margin of [0,1]){
      const len=size-2*margin;
      if(seen.some(t=>t<margin||t>=size-margin))continue;
      const circ=i=>loc((i%len+len)%len+margin);
      for(const d of [-1,1])for(let i=0;i<len;i++){
        let hits=0,fail=false;
        for(const [time,sight] of dangerByTime){
          const q=circ(i+d*time);
          if(sight.has(q))hits++;
          else if(!m.hidden.has(q)&&!m.forbidden.has(q)&&!m.docks.has(q)){fail=true;break}
        }
        if(fail||!hits)continue;
        for(let dt=1;dt<=size;dt++){
          const q=circ(i+d*(n+dt));
          if(hits>=2||m.exposed.has(q))push(dt,q);
        }
      }
    }
  }
  return predictions;
}
export function scheduleRisk(m){
  const prediction=lanes(m,m.sight);
  const periods=new Map();
  for(const q of m.exposed){
    const t=[...m.sight].filter(([,a])=>a.has(q)).map(([k])=>k);
    if(t.length>=2){
      const dt=t.at(-1)-t.at(-2);
      if(dt>1)periods.set(q,{dt,last:t.at(-1)});
    }
  }
  return (q,dt)=>{
    if(m.forbidden.has(q)||m.docks.has(q)&&!m.active.includes(q)||m.exclusions.has([q,m.time+dt].join()))return Infinity;
    const k=prediction.get(dt)?.get(q)??0;
    const p=periods.get(q);
    if(p&&m.time+dt===p.last+p.dt)return 12;
    if(k)return k>1?9:5;
    if(m.sight.get(m.time).has(q)&&m.time<2)return 2;
    return 0;
  };
}
