// Prospecting stops at the decision. No observation after that command,
// private position, score or game result is part of the available menu.
import {opening,save} from './principles.mjs';
import {commands} from './native-judge.mjs';
import {board} from './method-trials.mjs';
import {PrincipleMemory,PrincipleEpisode} from '../../src/gsa/principle-episode.mjs';
import {CriterionLab} from '../../src/gsa/criterion-lab.mjs';
import {applies} from '../../src/gsa/criterion-search.mjs';
import M48 from '../../docs/meta/M48-checkpoint.json' with {type:'json'};
import M47 from '../../docs/meta/M47.json' with {type:'json'};
import M39 from '../../docs/meta/M39.json' with {type:'json'};
import M36 from '../../docs/meta/M36.json' with {type:'json'};
const lab=new CriterionLab(M48.criteria);
const old=new Set([...M48.criteria.seed.events,...M36.cases].map(t=>t.source));
for(const t of M39.interventions)old.add(t.initial.steps.find(s=>s.decision).source);
for(const t of [...M47.changes,...M47.rows])if(t.fork)old.add(t.fork);
const starts=new Set(),seen=new Set();
const prefixes=n=>n===0?[[]]:prefixes(n-1).flatMap(p=>[1,2,3,4].map(a=>[...p,a]));
const stats=[],cases=[];
const cohort=[['SS13',1],['SS13',6],['SS03',1],['SS03',2],['SS14',1]];
const depth=Number(process.argv[2]??4);
if(![4,5].includes(depth))throw Error('use 4 or 5');
if(depth===5){
  const pool=(await import('../../docs/meta/M51-pool.json',{with:{type:'json'}})).default;
  for(const t of pool.cases)old.add(t.source);
}
const create=new Map();
for(const [code,level] of cohort)create.set(code+level,await opening(code,level));
for(let n=0;n<=depth;n++)for(const [code,level] of cohort){
  const counts={code,level,n,unique:0,eligible:0};
  for(const prefix of prefixes(n)){
    const reset=()=>{
      const g=create.get(code+level)();
      for(const a of prefix){
        const o=g.send(a);
        if(o.levelsCompleted)return;
        g.frame=o.frame;
      }
      return g;
    };
    const start=reset();
    if(!start)continue;
    const b=board(start.frame,null,0);
    if(starts.has(b.o.frame_hash))continue;
    counts.unique++;
    starts.add(b.o.frame_hash);
    if(n<depth)continue;
    for(const first of commands){
      const g=reset(),o=g.send(+first.at(-1));
      if(o.levelsCompleted)continue;
      const next=board(o.frame,o.frames,1);
      const source=next.o.frame_hash;
      if(old.has(source)||seen.has(source)||source===b.o.frame_hash)continue;
      const episode=new PrincipleEpisode(new PrincipleMemory(M48.methods,lab));
      const offer=episode.suggest(b,commands,first);
      if(offer?.command!==first)continue;
      episode.review(b,first,next,false);
      const decision=episode.suggest(next,commands,first)?.principle;
      if(!decision||!applies(lab.state().rule,decision.facts))continue;
      seen.add(source);
      counts.eligible++;
      cases.push({code,level,prefix,first,source,start:b.o.frame_hash,facts:decision.facts});
    }
  }
  stats.push(counts);
  if(n===depth)console.log(counts);
}
save(depth===4?'M51-pool':'M54-pool',{stats,cases});
