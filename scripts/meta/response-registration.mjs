import {ResponseMemory} from '../../src/gsa/response-episode.mjs';
import {make} from './criteria.mjs';
import {save} from './principles.mjs';
import {compact,play} from './response-learning.mjs';
import {check} from './response-tests.mjs';
import snapshot from '../../docs/meta/M78-checkpoint.json' with {type:'json'};
import pool from '../../docs/meta/M80-pool.json' with {type:'json'};
import M80 from '../../docs/meta/M80.json' with {type:'json'};
import assert from 'node:assert/strict';

// Start with the failed active forecast. Test the same composition at
// other failed procedures without giving the observer the judge's labels.
const candidates=M80.rows.filter(r=>['response-refuted','follow-unverified'].includes(r.status))
  .sort((a,b)=>Number(b.status==='response-refuted')-Number(a.status==='response-refuted'));
let current=snapshot;
const study=[];
for(const {source} of candidates){
  const t=pool.cases.find(c=>c.source===source);
  const memory=new ResponseMemory(current,{frozen:true,calibrating:true});
  const before=memory.registration().state;
  const create=await make(t);
  const run=play(create,t,memory);
  assert.equal(run.steps[1].source,source);
  const after=memory.registration().state;
  study.push({source,before,run:compact(run),after});
  current=JSON.parse(JSON.stringify(memory.checkpoint()));
  console.log(t.first,before.phase,after.phase,after.possibilities.length,after.rule,run.steps.map(s=>s.status));
}
save('M81',{study});
save('M81-checkpoint',current);
const changes=[];
for(const {source} of candidates){
  const t=pool.cases.find(c=>c.source===source),create=await make(t);
  const base=play(create,t,new ResponseMemory(snapshot,{frozen:true,mask:true}));
  const active=play(create,t,new ResponseMemory(current,{frozen:true}));
  changes.push({t,base:compact(base),active:compact(active)});
}
console.log(changes.map(c=>[c.t.first,c.active.score.correct]));
save('M82',{changes,checks:await check(changes,current)});
