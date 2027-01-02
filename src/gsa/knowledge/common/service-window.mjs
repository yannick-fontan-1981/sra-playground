// Universal and existential judgements over incomplete, discrete
// observations. No inference of physical continuity between ticks.
import {coherent} from './service-domains.mjs';

const yes=1,no=2;
export function maintain({frames,original,authority},terms,cost){
  const reject=reason=>({state:'unknown',reason});
  const cut=()=>reject('limit');
  if(!cost.assess(1,8)||!cost.budget.walks)return cut();
  if(!coherent('maintain',terms)||!Array.isArray(frames)||frames.length<2||frames.length>32||
      !Array.isArray(frames[0])||!frames[0].length||frames[0].length>16)return reject('unbound');
  const n=frames[0].length,last=frames.length-1;
  const index=h=>Number.isSafeInteger(h)&&h>=0&&h<n;
  if(!cost.assess(0,n*frames.length+frames.length))return cut();
  if(!frames.every(row=>Array.isArray(row)&&row.length===n&&row.every(v=>v===1||v===0||v===-1)))
    return reject('unbound');
  if(terms.identity==='initial'&&(!index(original)||frames[0][original]!==1))
    return reject('missing-original');
  const permission=terms.handover==='delegated',outgoing=Array(n).fill(0);
  if(permission){
    if(!Array.isArray(authority)||authority.length>n*n)return reject('missing-authorization');
    if(!cost.assess(0,authority.length*3))return cut();
    for(const pair of authority){
      if(!Array.isArray(pair)||pair.length!==2||!pair.every(index))return reject('unbound');
      outgoing[pair[0]]|=1<<pair[1];
    }
  }
  cost.budget.walks--;
  const quota=terms.strength==='single'?1:2;
  const endOnly=terms.interval==='use';
  let pending=new Map([[0,0]]),outcome=0,frameCount=0;
  for(let tick=endOnly?last:0;tick<=last&&pending.size;tick++){
    frameCount++;
    let present=0;
    const holes=[];
    for(const [i,value]of frames[tick].entries()){
      if(value===1)present|=1<<i;
      if(value===-1)holes.push(i);
    }
    const next=new Map();
    for(let choices=0;choices<(1<<holes.length);choices++){
      if(!cost.budget.search||!cost.assess(1,holes.length+n+pending.size*(4+n)))return cut();
      cost.budget.search--;
      let holders=present;
      for(let i=0;i<holes.length;i++)if(choices&(1<<i))holders|=1<<holes[i];
      const enough=quota===1?holders:holders&(holders-1);
      const serves=!!enough&&(terms.identity!=='initial'||!!(holders&(1<<original)));
      for(const [key,delay]of pending){
        const before=key>>1;
        if(!serves){
          if(terms.interval!=='bounded'||tick===0||tick===last||delay)outcome|=no;
          else next.set((before<<1)|1,1);
          continue;
        }
        if(before&&terms.handover!=='open'&&!(before&holders)){
          let passes=false;
          if(permission)for(let i=0;i<n;i++)if((before&(1<<i))&&(outgoing[i]&holders))passes=true;
          if(!passes){outcome|=no;continue}
        }
        next.set(holders<<1,0);
      }
    }
    pending=next;
  }
  if(pending.size)outcome|=yes;
  return {state:outcome===yes?'yes':outcome===no?'no':'unknown',
    ...outcome===(yes|no)&&{reason:'indistinguishable'},
    possible:!!(outcome&yes),fragile:!!(outcome&no),frameCount};
}
