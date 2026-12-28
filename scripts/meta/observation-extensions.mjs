// New starts around every M54 opportunity, independent of the outcomes.
// Extend the preparation through the fork, then optionally one more input.
import {commands} from './native-judge.mjs';
import {make} from './criteria.mjs';
import {save} from './principles.mjs';
import {board} from './method-trials.mjs';
import {ObservationEpisode,ObservationMemory} from '../../src/gsa/observation-episode.mjs';
import M51 from '../../docs/meta/M51-checkpoint.json' with {type:'json'};
import priorPool from '../../docs/meta/M54-pool.json' with {type:'json'};
import M47 from '../../docs/meta/M47.json' with {type:'json'};
import M39 from '../../docs/meta/M39.json' with {type:'json'};
import M36 from '../../docs/meta/M36.json' with {type:'json'};
const again=process.argv.includes('--extend-again');
const pool=again?(await import('../../docs/meta/M56-pool.json',{with:{type:'json'}})).default:priorPool;
const prior=new Set([...M51.observations.events,...priorPool.cases,...pool.cases,...M36.cases,
  ...M51.observations.criteria.seed.events].map(e=>e.source));
for(const t of [...M47.changes,...M47.rows])if(t.fork)prior.add(t.fork);
for(const t of M39.interventions)prior.add(t.initial.steps.find(s=>s.decision).source);
const seen=new Set(),starts=new Set(),cases=[];
const stats={starts:0,attempts:0,repeated:0,known:0};

for(const extension of [[],[1],[2],[3],[4]])for(const t of pool.cases){
  const {code,level}=t,prefix=[...t.prefix,+t.first.at(-1),...extension];
  const create=await make({code,level,prefix});
  let g;
  try{g=create();}catch(e){if(e.message==='prefix crosses boundary')continue;throw e;}
  const b=board(g.frame,null,0);
  if(starts.has(b.o.frame_hash))continue;
  starts.add(b.o.frame_hash);
  stats.starts++;
  for(const first of commands){
    stats.attempts++;
    const out=create().send(+first.at(-1));
    if(out.levelsCompleted)continue;
    const next=board(out.frame,out.frames,1),source=next.o.frame_hash;
    if(prior.has(source)){stats.known++;continue;}
    if(seen.has(source)){stats.repeated++;continue;}
    const episode=new ObservationEpisode(new ObservationMemory({...M51,observations:{...M51.observations,events:[]}},
      {mode:'withdraw'}));
    if(episode.suggest(b,commands,first)?.command!==first)continue;
    episode.review(b,first,next,false);
    const decision=episode.suggest(next,commands,first)?.principle;
    if(!decision?.strategy)continue;
    seen.add(source);
    cases.push({code,level,prefix,first,start:b.o.frame_hash,source,facts:decision.facts});
  }
}
console.log(stats,cases.length);
save(again?'M60-pool':'M56-pool',{stats,cases});
