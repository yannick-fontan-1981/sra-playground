import {act,licensed,Investigation,numberOf} from './law-program.mjs';
import {bestFirst} from './best-first.ts';
import {field,signals} from './veiled-field.mjs';
import {distance,step,observeClocks,observeDangers,startStudy,scheduleRisk,windowAt} from './passage-clocks.mjs';
const directions=[1,2,3,4];

function contact(m,p,d){
  if(p!==m.lever)return {lever:m.lever};
  const next=step(m,p,d);
  if(next!==p&&!m.hidden.has(next)&&!m.docks.has(next))return {lever:next,change:'pursue'};
  return {change:'engage'};
}
export function appointments(m,budget){
  const risk=scheduleRisk(m),offers=[];
  const targets=m.lever!=null&&!m.active.length?[{p:m.lever,id:-1}]:
    m.tracks.flatMap((t,id)=>!t.done&&t.target!=null?[{p:t.target,id}]:[]);
  for(const {p,id} of targets){
    const at=m.tracks[id];
    const hold=directions.find(d=>step(m,p,d)===p);
    const path=m.pos===p&&hold?[hold]:bestFirst({q:m.pos,t:0},s=>s.t*m.w*m.h+s.q,
      s=>distance(m,s.q,p)*1.15,s=>s.q===p,s=>{
        const z=[];
        for(const d of directions){
          const q=step(m,s.q,d),t=s.t+1,loss=risk(q,t);
          if(loss===Infinity)continue;
          z.push({pose:{q,t},price:1+loss+Number(m.hidden.has(q))*0.04+
            (s.q===q?0.1:0),step:d});
        }
        return z;
      },Math.min(budget,m.w+m.h+6),5500);
    if(!path?.length)continue;
    const window=at&&windowAt(m,at,m.time+path.length);
    const eta=window?window.due-m.time:path.length;
    const q=step(m,m.pos,path[0]);
    const hazard=risk(q,1);
    if(hazard===Infinity)continue;
    offers.push({p,id,q,path,window,hazard,eta,hold:q===m.pos,
      price:eta+hazard+path.length/10});
  }
  return offers.sort((a,b)=>a.price-b.price);
}
export class TimedReception extends Investigation {
  constructor(k){super(k,'timed-reception')}
  recognize(b){
    if(!directions.every(d=>licensed(b,d))||[5,6,7].some(d=>licensed(b,d)))return;
    const m=field(b.rows);
    if(!m)return;
    return startStudy(m);
  }
  decide(m,b){
    if(m.lost)return;
    const choices=appointments(m,b.left);
    const a=choices[0];
    if(!a)return;
    const d=a.path[0],t=contact(m,a.q,d);
    return {command:act(m.axes[d-1]),strength:0.985,cost:a.path.length,
      law:a.id===-1?'preparation':a.hold?'phase':m.served.size?'latch':'occlusion',
      evidence:{now:m.time,carrier:m.pos,proposals:choices,active:m.active,
        requests:m.tracks.map(t=>({origin:t.origin,last:t.last,period:t.period,epoch:t.epoch,done:t.done})),
        served:[...m.served],risks:[...m.exposed],lever:m.lever},
      forecast:{q:a.q,mobile:t.lever,encounter:t.change,planned:a.window?.due}};
  }
  foresee(m,b,c){
    const d=m.axes.indexOf(numberOf(c))+1;
    if(!d)return;
    const time=m.time+1,p=step(m,m.pos,d),t=contact(m,p,d);
    const arrivals=m.tracks.map(tr=>windowAt(m,tr,time));
    const done=arrivals.map((a,i)=>m.tracks[i].done||a?.due===time&&a?.target===p);
    const visible=!m.hidden.has(p);
    m.expected={time,p,t,done};
    const tests=[
      {relation:'carrier-corners',expect:visible?[p]:[],read:v=>v?.carriers,
        laws:['occlusion','phase'],coherences:['C04','C11','C12','C13','C21','C23'],
        prior:this.experience.get('carrier-corners'),
        rival:'the veil is a wall, the carrier stops or the brightened corners are a second object'},
      {relation:'elapsed-pulse',expect:time%m.clocks.length,read:v=>v?.phase,
        laws:['phase','latch'],coherences:['C07','C10','C11','C12','C21','C25'],
        prior:this.experience.get('elapsed-pulse'),
        rival:'a blocked movement suspends the clock or a missed catch resets the whole scene'},
      {relation:'fulfilled-requests',expect:done,read:v=>v?.done,
        laws:['latch','occlusion'],coherences:['C04','C07','C10','C11','C12','C13','C23','C25'],
        rival:'coincidence outside a cup is sufficient or leaving a cup loses its acquisition'},
      {relation:'last-reception',onCredit:true,expect:done.every(Boolean),read:(_,n,credit)=>credit,
        laws:['phase','latch','occlusion'],coherences:['C04','C07','C10','C11','C12','C13','C21','C23','C25'],
        rival:'a single arrival suffices, or the actor must remain on all fulfilled supports'}
    ];
    if(m.lever!=null)tests.push({relation:'evade-or-reroute',expect:[t.lever==null?[]:[t.lever],t.change==='engage'],
      read:v=>v&&[v.levers,v.active.length>0],prior:this.experience.get(t.change),
      laws:['preparation','phase'],coherences:['C09','C11','C12','C21','C26'],
      rival:'a first touch always enables the receivers or the distinctive obstacle never moves'});
    if(t.change==='engage')tests.push({relation:'released-crossings',
      expect:[...m.forbidden].filter(q=>!m.hidden.has(q)||m.tracks.some(u=>u.origin===q)),
      read:v=>v?.marked,laws:['preparation','occlusion'],coherences:['C09','C11','C12','C21','C26'],
      rival:'the redirection affects the receivers alone and every marked location stays forbidden'});
    for(const [i,a] of arrivals.entries())if(a&&!done[i]){
      const tr=m.tracks[i];
      tests.push({relation:'expected-circulation',subject:'lineage/'+i,
        expect:m.hidden.has(a.q)&&a.q!==tr.origin?[]:[a.q],
        read:v=>v&&v.moves.filter(t=>t.id===i).map(t=>t.q),
        laws:['occlusion','phase','latch'],coherences:['C04','C07','C10','C11','C12','C13','C21','C23','C25'],
        rival:'the silhouette changed speed, took a different route or did not restart after a miss'});
    }
    return tests;
  }
  perceive(m,b,c,next,credit){
    if(!credit)return signals(m,next.rows,m.expected.p);
  }
  revise(m,b,c,next,credit,own,v,checks){
    if(credit)return {objective:'credited'};
    const {time,p,t}=m.expected;
    const memory={pos:m.pos,time:m.time,tracks:m.tracks.map(t=>({...t,samples:new Map(t.samples)})),
      served:new Set(m.served),active:m.active,lever:m.lever,forbidden:m.forbidden};
    m.history.push({hash:b.o.frame_hash,memory});
    const reset=v.phase===0&&v.carriers.includes(m.start)&&
      (time%m.clocks.length||p!==m.start||v.done.some((d,i)=>!d&&m.tracks[i].done));
    if(reset){
      m.exclusions.add([p,time].join());
      Object.assign(m,m.history[0].memory);
      if(own&&next.canUndo)return {learned:true,blocked:true,back:1,reason:'destructive rendezvous'};
      m.history=[];
      return {learned:true,reason:'lost acquisitions and clock'};
    }
    m.time=time;
    m.pos=v.carriers.length===1?v.carriers[0]:p;
    if(m.lever!=null&&!v.levers.length&&v.active.length){
      // An actual change of service can also retract a prohibition.
      // Rebuild from the current marks, not from the predicted release.
      m.forbidden=new Set(v.marked);
    }
    m.lever=v.levers[0];
    for(const e of checks)if(e.matched){
      if(e.relation==='evade-or-reroute'&&t.change)this.experience.set(t.change,e.proof);
      if(e.relation!=='expected-circulation')this.experience.set(e.relation,e.proof);
    }
    observeClocks(m,v);observeDangers(m,v);
    return {learned:true,occluded:!v.carriers.length,observed:v.moves,phase:v.phase,
      served:[...m.served],intervention:t.change};
  }
  restore(m,b,control){
    const i=control.host==='reset'?0:m.history.length-1;
    if(m.history[i]?.hash!==b.o.frame_hash)return false;
    Object.assign(m,m.history[i].memory);
    m.history.length=i;
    return true;
  }
}
