// Frozen generator. It does not invoke the pilot or test solvability.
// All drawings, including inaccessible orders, remain in the denominator.
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const range=n=>Array.from({length:n},(_,i)=>i);
const sort=a=>a.slice().sort((m,n)=>m-n);
const alphabet=['point','continuous','personal'];
export const laws=locks=>locks.reduce(rows=>rows.flatMap(r=>alphabet.map(v=>[...r,v])),[[]]);

function source(text){
  let i=0;
  const roll=n=>{
    assert(n>0);
    const bytes=createHash('sha256').update(text+'/'+(i++)).digest();
    return Math.floor(bytes.readUInt32LE(0)/4294967296*n);
  };
  function shuffle(a){
    const x=a.slice();
    for(let i=x.length-1;i>0;i--){
      const j=roll(i+1);
      [x[i],x[j]]=[x[j],x[i]];
    }
    return x;
  }
  return {roll,shuffle};
}
const unique=rows=>Array.from(new Map(rows.map(r=>[r.join(),r])).values());
function groups(kind,n,index,locks,rng){
  const {roll,shuffle}=rng,slots=range(n);
  const incident=locks.slice();
  if(index%4>=2)incident.push(...shuffle(slots.filter(i=>!locks.includes(i))).slice(0,1));
  const others=slots.filter(i=>!incident.includes(i));
  const candidates=[];
  for(const [j,z]of others.entries()){
    const anchor=incident[j%incident.length];
    const k=kind==='X'?2:kind==='Y'?3:2+roll(3);
    const more=shuffle(slots.filter(i=>i!==anchor&&i!==z)).slice(0,k-2);
    candidates.push(sort([z,anchor,...more]));
  }
  // Include alternate bearers and, on some bases, an independent bypass.
  for(const h of incident.slice(1)){
    const k=kind==='X'?2:kind==='Y'?3:2+roll(3);
    const pool=others.concat(slots.filter(i=>i!==h&&!others.includes(i)));
    candidates.push(sort([h,...pool.slice(0,k-1)]));
  }
  for(let j=0;j<1+index%3;j++){
    const k=kind==='X'?2:kind==='Y'?3:2+roll(3);
    candidates.push(sort(shuffle(slots).slice(0,k)));
  }
  if(kind==='Z'){
    candidates.push(sort(shuffle(slots).slice(0,2)),sort(shuffle(slots).slice(0,3)));
  }
  return shuffle(unique(candidates)).slice(0,10);
}

function make(kind,index,seed){
  const rng=source(seed+'/'+kind+'/'+index),{roll,shuffle}=rng;
  const n=4+roll(3),slots=range(n),start=shuffle(slots);
  const locks=sort(shuffle(slots.filter(i=>start[i])).slice(0,index%3?2:1));
  const edits=groups(kind,n,index,locks,rng);
  const limit=4+roll(6);
  // The goal is proposed by a walk without any protected role, or by
  // shuffling. The visible protected slots must be filled at both ends.
  let goal,attempts=0;
  do{
    assert(++attempts<=512);
    goal=start.slice();
    if(index%6===5)goal=shuffle(goal);
    else{
      const depth=2+roll(6);
      for(let k=0;k<depth;k++){
        const g=edits[roll(edits.length)];
        const content=g.map(i=>goal[i]);
        content.unshift(content.pop());
        g.forEach((i,j)=>{goal[i]=content[j]});
      }
    }
  }while(goal.join()===start.join()||locks.some(i=>!goal[i]));
  const world={start,goal,locks,groups:edits,limit};
  const skins=[0,1].map(view=>({
    across:!view,along:4+roll(5),base:4+roll(3),pitch:9+roll(2),
    radius:view?3:2,colors:shuffle(range(16)).slice(0,n+1),
    reversed:!!view,order:shuffle(range(edits.length))
  }));
  return {kind,index,attempts,world,skins};
}
export function draw(sha){
  assert.match(sha,/^[0-9a-f]{40}$/);
  return ['X','Y','Z'].flatMap(kind=>range(24).map(i=>make(kind,i,'service/1/'+sha)));
}
