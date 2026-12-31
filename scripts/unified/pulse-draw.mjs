import {createHash} from 'node:crypto';
import {initial,advance,render,panels} from './pulse-world.mjs';
import {exact} from './pulse-limits.mjs';

export const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const families=Object.freeze(['flow','signs','lag','record']);
export const channels=Object.freeze([false,true]);
const index=n=>Array.from({length:n},(_,i)=>i);
function random(seed){
  let id=0;
  const n=bound=>parseInt(digest([seed,id++]).slice(0,12),16)%bound;
  const shuffle=input=>{
    const xs=input.slice();
    for(let j=xs.length-1;j>0;j--){
      const i=n(j+1);
      [xs[i],xs[j]]=[xs[j],xs[i]];
    }
    return xs;
  };
  return {n,shuffle};
}

function* permutations(indices,prefix=[]){
  if(!indices.length)yield prefix;
  for(const i of indices)yield* permutations(indices.filter(j=>j!==i),prefix.concat(i));
}

// Ignore colour, coordinates, action order and even the name of the
// dynamics when excluding a donor with the same incidence and quantities.
export function structure(w){
  let best;
  for(const p of permutations(index(w.start.length))){
    const text=p.map(i=>[w.start[i],w.goal[i],p.indexOf(w.link[i]),p.indexOf(w.other[i])].join('')).join('.');
    if(best==null||text<best)best=text;
  }
  return best;
}

const bag=xs=>xs.slice().sort((a,b)=>a-b).join();
function draft(family,n,draw,distance,inventory){
  const {shuffle,n:pick}=draw;
  const start=shuffle([0,1,2,...index(n-3).map(()=>pick(3))]);
  const arrows=index(n).map(i=>shuffle(index(n).filter(j=>j!==i)));
  const direction=family==='signs'||family==='lag'?(pick(2)?1:-1):1;
  const w={dynamics:family,rule:'single',start,direction,
    link:arrows.map(a=>a[0]),other:arrows.map(a=>a[1]),bag:inventory};
  // Select a changed endpoint, never by inspecting any player's score
  // or the score of the paired law. No shortest-route data is exported.
  let s=initial(w),goal=null;
  const visited=new Set([exact(s)]);
  for(let step=0;step<distance;step++){
    const next=shuffle([-1,...index(n)]).map(act=>advance(w,s,act))
      .find(r=>!visited.has(exact(r)));
    if(!next)break;
    s=next;
    visited.add(exact(s));
    if(inventory?bag(s.units)!==bag(start):s.units.join()!==start.join())
      goal=s.units.slice();
  }
  return goal?{...w,goal}:null;
}

function timing(family){
  const w={dynamics:family,rule:'single',direction:1,link:[4,0,4,4,0],other:[3,2,0,0,2],
    bag:false,start:[1,0,2,0,2],budget:3};
  switch(family){
    case 'flow':return {...w,goal:[0,2,0,1,2]};
    case 'signs':return {...w,start:[2,0,1,0,2],goal:[0,2,1,0,2]};
    case 'lag':return {...w,start:[2,0,0,0,2],goal:[0,2,2,1,2],budget:4};
    case 'record':return {...w,goal:[0,2,2,0,2]};
  }
}
function fork(family){
  const w={dynamics:family,rule:'single',direction:1,link:[2,2,3,4,3],other:[3,3,4,2,2],
    bag:false,start:[0,0,2,1,2],budget:1};
  return [0,1].map(i=>({...w,goal:advance(w,initial(w),i).units}));
}

function art(w,draw,conflict,other){
  const {shuffle,n}=draw;
  const [bg,u,v,...colours]=shuffle(index(16));
  const ink=colours.slice(0,w.start.length);
  const samples=w.bag?shuffle(w.goal):w.goal.slice();
  const labels=w.bag?ink.map(()=>u):ink.slice();
  if(conflict)labels.splice(0,2,u,v);
  const seats=shuffle(index(6)).slice(0,ink.length);
  const places=seats.map(k=>[10+21*(k%3)+n(5)-2,10+28*Math.floor(k/3)+n(3)-1]);
  return {bg,ink,samples,labels,places,spin:n(4),mirror:!!n(2),fat:other};
}

// Draws carry no pupil results. Source roles and target roles are
// materialized in separate records before the first episode is executed.
export function draw(seed){
  if(!/^[a-f0-9]{40}$/.test(seed))throw Error('Expected a frozen revision');
  const structures=new Map(),rejected=[],inputs=[],pairs=[];
  function unique(family,label,n,distance,inventory){
    for(let attempt=0;attempt<100;attempt++){
      const rng=random([seed,family,label,attempt]);
      const w=draft(family,n,rng,distance,inventory);
      const sig=w?structure(w):null;
      if(w&&!structures.has(sig)){
        structures.set(sig,[family,label]);
        return w;
      }
      rejected.push({family,label,attempt,reason:w?'duplicate':'no-changed-objective',
        duplicateOf:w?structures.get(sig):null,signature:sig});
    }
    throw Error('Unfilled design slot');
  }
  function put(family,label,category,worlds){
    const artwork=[false,true].map(variant=>art(worlds[0],random([seed,family,label,variant]),
      category==='undecidable',variant));
    pairs.push({family,label,category,worlds,artwork});
  }
  for(const family of families){
    for(const i of index(24)){
      const label='study-'+i;
      const w=unique(family,label,4,3+i%3,false);
      inputs.push({family,label,split:i<16?'induce':'challenge',world:{...w,budget:8},
        style:art(w,random([seed,family,label,'layout']),false,!!(i%2))});
    }
    for(const i of index(16)){
      const label='held-'+i,inventory=i>=12;
      const w=unique(family,label,5,3+i%4,inventory);
      const a={...w,budget:4+i%4};
      const replacement=['switched','joint','parity','absent'][i%4];
      put(family,label,inventory?'new-goal':'matched',[a,{...a,rule:replacement}]);
    }
    const w=timing(family);
    put(family,'timing','maintain',[w,family==='record'?{...w,reappears:true}:{...w,rule:'switched'}]);
    put(family,'fork','undecidable',fork(family));
  }
  const sourceShapes=new Set(inputs.map(r=>structure(r.world)));
  for(const x of pairs){
    if(x.worlds.some(w=>sourceShapes.has(structure(w))))throw Error('Source and target alias');
    for(const compact of channels)for(const style of x.artwork){
      const images=x.worlds.map(w=>digest(render({...w,compact},initial(w),style)));
      if(images[0]!==images[1]||!panels(style).length)throw Error('Opening leak');
    }
  }
  return {seed,inputs,pairs,rejected};
}
