// Reserve for unchanged revision code. Draw the graph independently
// from the action grammar. Reject by distance and graph equivalence
// only, never by detection, by available reader or by an achieved score.
import assert from 'node:assert/strict';
import {read} from './indicator-transfer.mjs';
import {random} from './indicator-population.mjs';
import {openings,plain,links} from './history-world.mjs';
import {topology,unit} from './history-population.mjs';

const indices=n=>Array.from({length:n},(_,i)=>i);
export const grammars=[
  ...['12','21','12/21','21/12'].map(law=>({law,kind:'known'})),
  ...indices(15).map(k=>{
    const bits=(k+1).toString(2).padStart(4,'0');
    const law=bits.replace(/[01]/g,c=>c==='0'?'1':'2');
    return {law,kind:['1122','2211'].includes(law)?'exposed':'unseen'};
  }),
  ...['12/12/21','21/12/12','21/21/12','12/21/21','12/21/22','21/22/12']
    .map(law=>({law,kind:'three'})),
  ...['12/12/21/21','21/12/12/21','12/21/12/22','12/21/22/2']
    .map(law=>({law,kind:'four'}))
];
export const lanes=['exact','room'];
export const duration=(d,lane)=>4*d+(lane==='room'?10:0);
export function schedule(d){
  // A single reversal. It shares its opening with a stationary world.
  return grammars.concat(['12','21'].map(first=>({kind:'shift',law:indices(d)
    .map(i=>i<Math.floor(d/2)?first:[...first].reverse().join('')).join('/')})));
}

function tree(m,r){
  const vertices=indices(m.count);
  const edges=vertices.flatMap(i=>[i+1,i+m.width].filter(j=>
    j<m.count&&(j!==i+1||j%m.width!==0)).map(j=>[i,j]));
  const group=vertices.slice(),cuts=[];
  for(const [i,j]of r.shuffle(edges)){
    if(group[i]===group[j])cuts.push([i,j]);
    else{
      const change=group[j];
      for(const k of vertices)if(group[k]===change)group[k]=group[i];
    }
  }
  return {...m,cuts};
}

function directed(m,r){
  const directions=[[0,1],[1,0],[0,-1],[-1,0]];
  return {...m,arrows:indices(m.count).map(()=>directions[r.pick(directions.length)])};
}

function choose(m,r,d){
  const graph=links({...m,goal:-1});
  const pairs=[];
  for(const start of indices(m.count)){
    const q=[start],levels=new Map([[start,0]]);
    for(const from of q)for(const j of graph[from])if(!levels.has(j)){
      const t=levels.get(from)+1;
      levels.set(j,t);q.push(j);
      if(t===d)pairs.push({start,goal:j});
    }
  }
  if(!pairs.length)return;
  return {...m,...pairs[r.pick(pairs.length)]};
}

export function reserve(seed){
  assert.match(seed,/^[a-f0-9]{32}$/);
  const old=read('docs/unified/evidence/U706b-transfer.json.gz').population.filter(t=>!t.m.places);
  const known=new Set(openings().concat(old.map(t=>plain(t.m))).map(topology));
  for(const u of read('docs/unified/evidence/U715b-crossings.json.gz').worlds)known.add(u.signature);
  const worlds=[];
  for(const family of ['tree','directed'])for(let i=0;i<8;i++){
    const id=family+'-'+i,target=6+i%4;
    const r=random([seed,id]);
    for(let attempt=1;attempt<=10000;attempt++){
      const m=plain({width:5,count:25,step:12,origin:[7+r.pick(3),7+r.pick(3)],
        colors:r.shuffle(indices(16)).slice(0,9),polarity:1,turned:!!r.pick(2)});
      const model=choose((family==='tree'?tree:directed)(m,r),r,target);
      if(!model)continue;
      const w=unit(model,id,family,[...known]);
      if(w.overlap)continue;
      assert.equal(w.d,target);
      known.add(w.signature);
      worlds.push({...w,attempt});
      break;
    }
    assert.equal(worlds.at(-1)?.id,id);
  }
  return worlds;
}
