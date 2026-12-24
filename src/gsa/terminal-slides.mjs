import {vectors,translate,square} from './insertion-lattice.mjs';

const hazardKey=hs=>hs.map(t=>[t.q,t.dx,t.dy].join('/')).join(',');
export const stateKey=s=>s.actors.map(t=>t.q+'/'+t.ink).join(',')+'|'+hazardKey(s.hazards);
export function pulse(m,hs){
  const key=hazardKey(hs);
  m.pulses??=new Map();
  if(m.pulses.has(key))return m.pulses.get(key);
  const occupied=new Set(hs.flatMap(t=>square(m,t.q))),hazards=hs.slice(),flips=[];
  for(const [i,t] of hs.entries()){
    if(!t.dx&&!t.dy)continue;
    for(const p of square(m,t.q))occupied.delete(p);
    const arrive=sign=>{
      const q=translate(m,t.q,sign*t.dx,sign*t.dy);
      if(q<0||square(m,q).some(p=>p<0||m.blocked.has(p)||occupied.has(p)))return;
      return q;
    };
    const forward=arrive(1);
    if(forward==null)flips.push(i);
    const q=forward??arrive(-1)??t.q,sign=forward==null?-1:1;
    hazards[i]={...t,q,dx:sign*t.dx,dy:sign*t.dy};
    for(const p of square(m,q))occupied.add(p);
  }
  const event={occupied,hazards,flips};
  m.pulses.set(key,event);
  return event;
}
export const fits=(t,a)=>t.q===a.q&&(t.need==null||t.need===a.ink);
export const seating=(m,s)=>s.actors.map(a=>m.sockets.findIndex(t=>fits(t,a)));
export const satisfied=(m,s)=>seating(m,s).every(i=>i!==-1);

// A common clock advances before motion, even on a blocked arrow. A
// peer can vacate a place later in a round, so retry until all stop.
export function coast(m,s,d,detail=false){
  if(d===7)return {s:m.initial,reset:true,path:[],paint:[],wraps:[],flips:[]};
  const {occupied,hazards,flips}=pulse(m,s.hazards);
  const [dx,dy]=vectors[d];
  const actors=s.actors.map(a=>({...a})),seen=actors.map(a=>new Set([a.q]));
  const path=[],paint=[],wraps=[];
  const hit=()=>actors.some(a=>occupied.has(a.q));
  const finish=lost=>({s:lost?m.initial:{actors,hazards},lost,path,paint,wraps,flips});
  if(detail)path.push({actors:actors.map(t=>({...t})),hazards});
  if(hit())return finish(true);
  for(;;){
    let changed=false;
    for(const [i,a] of actors.entries()){
      const q=translate(m,a.q,dx,dy,true);
      if(seen[i].has(q)||m.blocked.has(q)||actors.some(b=>b.q===q))continue;
      if(detail&&translate(m,a.q,dx,dy)===-1)wraps.push({i,from:a.q,to:q});
      if(m.wash.has(q)&&m.wash.get(q)!==a.ink){
        if(detail)paint.push({i,q,from:a.ink,to:m.wash.get(q)});
        a.ink=m.wash.get(q);
      }
      seen[i].add(q);a.q=q;changed=true;
    }
    if(!changed)break;
    if(detail)path.push({actors:actors.map(t=>({...t})),hazards});
    if(hit())return finish(true);
  }
  return finish(false);
}
export function approach(m){
  return m.sockets.map(t=>{
    const [dx,dy]=t.approach;
    let q=t.q;
    const from=[];
    for(;;){
      const u=translate(m,q,-dx,-dy,true);
      if(u===t.q||m.blocked.has(u))break;
      from.push(u);q=u;
    }
    return {to:t.q,approach:t.approach,from,need:t.need,providers:
      [...m.wash].filter(([,ink])=>ink===t.need).map(([p])=>p)};
  });
}
export function compose(m,s,left){
  const root={s,depth:0},search=new Map([[stateKey(s),root]]);
  let tested=0,unsafe=0;
  for(const n of search.values()){
    if(n.depth>=left||search.size>250000)break;
    for(const d of [1,2,3,4]){
      const a=coast(m,n.s,d);tested++;
      if(a.lost){unsafe++;continue}
      const key=stateKey(a.s);
      if(search.has(key)||m.exceptions?.has(stateKey(n.s)+'/'+d))continue;
      const z={s:a.s,via:d,parent:n,depth:n.depth+1};
      if(satisfied(m,a.s)){
        const actions=[],witnesses=[];
        for(let p=z;p.parent;p=p.parent){
          actions.push(p.via);
          witnesses.push(seating(m,p.s));
        }
        return {actions:actions.reverse(),witnesses:witnesses.reverse(),states:search.size,tested,unsafe};
      }
      search.set(key,z);
    }
  }
}
