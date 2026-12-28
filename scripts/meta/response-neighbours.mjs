// Perturb every preparation on which a registration experiment was
// requested. Admit only previously unseen starts AND decision frames.
import {commands} from './native-judge.mjs';
import {make} from './criteria.mjs';
import {save} from './principles.mjs';
import {board} from './method-trials.mjs';
import {ObservationEpisode,ObservationMemory} from '../../src/gsa/observation-episode.mjs';
import init from '../../docs/meta/M51-checkpoint.json' with {type:'json'};
import M81 from '../../docs/meta/M81.json' with {type:'json'};
import M80 from '../../docs/meta/M80-pool.json' with {type:'json'};
import M47 from '../../docs/meta/M47.json' with {type:'json'};
import M39 from '../../docs/meta/M39.json' with {type:'json'};
import M36 from '../../docs/meta/M36.json' with {type:'json'};
const starts=new Set(),forks=new Set();
for(const n of [51,54,56,60,65,68,71,74,75,80,83,86]){
  const pool=(await import('../../docs/meta/M'+n+'-pool.json',{with:{type:'json'}})).default;
  for(const t of pool.cases){starts.add(t.start);forks.add(t.source);}
}
for(const t of [...M47.changes,...M47.rows]){
  starts.add(t.source);
  if(t.fork)forks.add(t.fork);
}
for(const t of M39.interventions)forks.add(t.initial.steps.find(s=>s.decision).source);
for(const t of [...init.observations.events,...init.observations.criteria.seed.events,...M36.cases])forks.add(t.source);
const edits=p=>{
  const variants=new Map();
  const add=q=>variants.set(q.join(),q);
  for(let i=0;i<=p.length;i++){
    const left=p.slice(0,i),right=p.slice(i);
    add([...left,...right.slice(1)]);
    for(const a of [1,2,3,4]){
      add([...left,a,...right]);
      add([...left,a,...right.slice(1)]);
      for(const b of [1,2,3,4])add([...left,a,b,...right]);
    }
  }
  return [...variants.values()];
};
const cases=[],families=new Set(),stats={prefixes:0,starts:0,attempts:0};
for(const {source} of M81.study){
  const t=M80.cases.find(c=>c.source===source);
  if(families.has(t.start))continue;
  families.add(t.start);
  const {code,level}=t;
  for(const prefix of edits(t.prefix)){
    stats.prefixes++;
    const create=await make({code,level,prefix});
    let g;
    try{g=create();}catch(e){if(e.message==='prefix crosses boundary')continue;throw e;}
    const b=board(g.frame,null,0);
    if(starts.has(b.o.frame_hash))continue;
    starts.add(b.o.frame_hash);
    stats.starts++;
    for(const first of commands){
      const out=create().send(+first.at(-1));
      if(out.levelsCompleted)continue;
      const next=board(out.frame,out.frames,1),source=next.o.frame_hash;
      if(forks.has(source)||source===b.o.frame_hash)continue;
      stats.attempts++;
      const episode=new ObservationEpisode(new ObservationMemory({...init,observations:{...init.observations,events:[]}},
        {mode:'withdraw'}));
      if(episode.suggest(b,commands,first)?.command!==first)continue;
      episode.review(b,first,next,false);
      const decision=episode.suggest(next,commands,first)?.principle;
      if(!decision?.strategy)continue;
      forks.add(source);
      cases.push({code,level,prefix,first,start:b.o.frame_hash,source,facts:decision.facts});
    }
  }
}
console.log(stats,cases.length);
save('M87-pool',{stats,cases});
