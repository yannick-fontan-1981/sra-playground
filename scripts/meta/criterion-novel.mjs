import {CriterionLab} from '../../src/gsa/criterion-lab.mjs';
import {applies} from '../../src/gsa/criterion-search.mjs';
import {make,execute,path,substitute} from './criteria.mjs';
import {controls,totals,add} from './criterion-controls.mjs';
import {commands} from './native-judge.mjs';
import {board} from './method-trials.mjs';
import {save} from './principles.mjs';
import M33 from '../../docs/meta/M33.json' with {type:'json'};
import M35 from '../../docs/meta/M35.json' with {type:'json'};
import M36 from '../../docs/meta/M36.json' with {type:'json'};
import M39 from '../../docs/meta/M39.json' with {type:'json'};
import snapshot from '../../docs/meta/M46-checkpoint.json' with {type:'json'};
import assert from 'node:assert/strict';

// Freeze before enumerating. Same eight strata as M39, every length-three
// prefix. Remove all shallower starts, including discarded M39 prefixes.
const cohort=[['SS03',1],['SS03',2],['SS13',1],['SS13',6],['SS14',1],['SS16',5],['HDL2',6],['HDL2',7]];
const prefixes=n=>n===0?[[]]:prefixes(n-1).flatMap(p=>[1,2,3,4].map(k=>[...p,k]));
const starts=new Set([...M33.rows.map(t=>t.live.steps[0].source),...M35.rows.map(t=>t.source),
  ...M39.rows.map(t=>t.initialFrame),...M39.interventions.map(t=>t.initial.steps[0].source)]);
const forks=new Set([...M33.final.principles.events,...M36.cases].map(t=>t.source));
for(const t of M39.interventions)forks.add(t.initial.steps.find(s=>s.decision).source);
async function prepare(code,level,prefix){
  const create=await make({code,level,prefix});
  try{return {create,source:board(create().frame,null,0).o.frame_hash};}
  catch(e){if(e.message!=='prefix crosses boundary')throw e;}
}
const direct=controls().direct;
for(const [code,level] of cohort)for(const depth of [0,1,2])for(const prefix of prefixes(depth)){
  const start=await prepare(code,level,prefix);
  if(!start)continue;
  starts.add(start.source);
  for(const first of commands){
    const fork=execute(start.create,{first},direct).steps.find(s=>s.decision);
    if(fork)forks.add(fork.source);
  }
}
const stats={attempted:0,boundary:0,oldStart:0,repeatStart:0,oldFork:0,repeatFork:0,
  included:0,forks:0,disagreements:0},scores={},rows=[],changes=[];
const visited=new Set(),seen=new Set();
const frozen=new CriterionLab(snapshot.criteria);
const rivals=frozen.survivors();
const arms={...controls(),revised:substitute(frozen.state().rule)};
for(const [code,level] of cohort)for(const prefix of prefixes(3)){
  stats.attempted+=4;
  const start=await prepare(code,level,prefix);
  if(!start){stats.boundary+=4;continue;}
  const {source,create}=start;
  if(starts.has(source)){stats.oldStart+=4;continue;}
  if(visited.has(source)){stats.repeatStart+=4;continue;}
  visited.add(source);
  for(const first of commands){
    const t={code,level,prefix,first};
    const ref=execute(create,t,arms.direct);
    const decision=ref.steps.find(s=>s.decision)?.decision;
    if(decision){
      if(forks.has(decision.source)){stats.oldFork++;continue;}
      if(seen.has(decision.source)){stats.repeatFork++;continue;}
      seen.add(decision.source);
      stats.forks++;
    }
    stats.included++;
    const votes=decision?rivals.map(when=>applies({when},decision.facts)):[];
    if(new Set(votes).size>1)stats.disagreements++;
    const record={...t,source,fork:decision?.source,facts:decision?.facts,votes,arms:{}};
    let changed=false;
    for(const [name,policy] of Object.entries(arms)){
      const trace=name==='direct'?ref:execute(create,t,policy);
      assert.deepEqual(trace.start,ref.start);
      const i=trace.steps.findIndex(s=>s.displaced);
      if(i<0)assert.deepEqual(path(trace),path(ref));
      else{
        assert.deepEqual(path(trace).slice(0,i),path(ref).slice(0,i));
        assert.equal(trace.steps[i].source,decision.source);
        changed=true;
      }
      add(scores[name]??=totals(),trace,ref);
      record.arms[name]={score:trace.score,path:path(trace),positions:trace.steps.map(s=>s.after)};
    }
    if(changed)changes.push(record);
    else rows.push({...t,source,score:ref.score,fork:decision?.source,facts:decision?.facts,votes});
  }
}
console.log(stats);
console.table(scores);
save('M47',{stats,scores,rows,changes});
