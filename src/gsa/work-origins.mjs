// The scheduler can reason in counts, but the public prediction has
// to identify which slot gets used. Two visible occurrences of the
// same input may have different service costs.
import {CONSUME,CONVERT,TRANSFER} from './work-batch.mjs';
const same=(p,q)=>p[0]===q[0]&&p[1]===q[1];
const sum=([x,y],[u,v])=>[x+u,y+v];
const key=p=>p.join();
export function circulation(m){
  const n=m.n,r=n>>1;
  const sites=m.slots.map(room=>room.map(t=>[t.x+r,t.y+r]));
  const sinks=m.fuel.map((t,i)=>[t.x+r,sites[i][0][1]]);
  const left=m.from[0].x+r,right=sinks[0][0];
  const delta=[[n,0],[0,n],[-n,0],[0,-n]];
  const rooms=new Map(),stores=new Set();
  for(let z=0;z<m.k;z++){
    const start=m.from[z].y+r;
    const end=z+1<m.k?m.from[z+1].y+r-n:sites[z][0][1]+2*n;
    for(let y=start;y<end;y+=n)for(let x=left;x<=right;x+=n){
      const p=[x,y];
      if(!same(p,sinks[z]))rooms.set(key(p),z);
    }
    if(z+1<m.k)rooms.set(key([(left+right)/2,end]),-1);
    for(const [x,y] of sites[z]){
      stores.add(key([x,y]));
      if(y===sites[z][0][1])stores.add(key([x,y+n]));
    }
  }
  const memo=new Map();
  function service(from,goal){
    const k=key(from)+'/'+key(goal);
    if(memo.has(k))return memo.get(k);
    const paths=new Map([[key(from),{at:from,distance:0}]]);
    for(const {at,distance} of paths.values()){
      if(!stores.has(key(at))&&delta.some(d=>same(sum(at,d),goal))){
        const result={at,distance};memo.set(k,result);return result;
      }
      for(const d of delta){
        const p=sum(at,d),id=key(p);
        if(rooms.has(id)&&!paths.has(id))paths.set(id,{at:p,distance:distance+1});
      }
    }
  }
  return {sites,sinks,service,rooms,delta};
}

export function firstSeen(s){
  let rank=0;
  return s.contents.map(room=>room.map(ink=>ink<0?-1:rank++));
}
export function traceOrigins(m,s,jobs){
  if(!s.people.every(Boolean))return;
  const {sites,sinks,service,rooms,delta}=m.circulation;
  const people=s.people.slice(),contents=s.contents.map(xs=>xs.slice());
  const identities=s.identities??firstSeen(s),next=identities.map(r=>r.slice());
  const used=new Set(),funding=[];
  for(const [i,job] of jobs.entries()){
    if(!job)continue;
    const z=s.where[i],{input,mode,arg}=job;
    const offers=[];
    s.contents[z].forEach((ink,slot)=>{
      if(ink!==input||used.has(z+'/'+slot))return;
      const stand=service(s.people[i],sites[z][slot]);
      if(stand)offers.push({slot,...stand});
    });
    // Order of discovery is an explicit conjecture on tied costs. It
    // survives transfer but cannot identify visually indistinct swaps.
    offers.sort((a,b)=>a.distance-b.distance||identities[z][a.slot]-identities[z][b.slot]);
    if(!offers.length)return;
    const {slot,at,distance}=offers[0];
    used.add(z+'/'+slot);
    const tied=offers.filter(t=>t.distance===distance).map(t=>t.slot);
    contents[z][slot]=mode===CONVERT?arg:-1;
    if(mode!==CONVERT)next[z][slot]=-1;
    funding.push({i,z,input,slot,tied,mode,arg,distance,origin:identities[z][slot]});
    people[i]=at;
  }
  // Only after all debits are known can arrivals claim the freed places.
  for(const t of funding){
    const {i,z,input,mode,arg}=t;
    if(mode===CONVERT)continue;
    let destination=sinks[z];
    if(mode===TRANSFER){
      const slot=contents[arg].indexOf(-1);
      if(slot<0)return;
      t.landing=slot;next[arg][slot]=t.origin;
      contents[arg][slot]=input;
      destination=sites[arg][slot];
    }
    const serviceAt=service(people[i],destination);
    if(!serviceAt)return;
    people[i]=serviceAt.at;
  }
  const occupied=new Set(),filled=new Set();
  contents.forEach((room,z)=>room.forEach((v,j)=>{if(v>=0)filled.add(key(sites[z][j]))}));
  for(let i=0;i<people.length;i++){
    const p=people[i],id=key(p),z=rooms.get(id);
    if(occupied.has(id)){
      const sites=new Map([[id,p]]);
      for(const v of sites.values()){
        const k=key(v);
        if(!occupied.has(k)&&!filled.has(k)){people[i]=v;break}
        for(const d of [delta[1],delta[0],delta[2],delta[3]]){
          const q=sum(v,d),u=key(q);
          if(rooms.get(u)===z&&!sites.has(u))sites.set(u,q);
        }
      }
    }
    occupied.add(key(people[i]));
  }
  return {people,contents,funding,identities:next};
}
