import assert from 'node:assert/strict';
import {inverse} from '../../src/gsa/identity-inquiry.mjs';
import {PrincipleMemory} from '../../src/gsa/principle-episode.mjs';
import {ObservationEpisode} from '../../src/gsa/observation-episode.mjs';
import {ResponseMemory} from '../../src/gsa/response-episode.mjs';
import {make,path} from './criteria.mjs';
import {run} from './method-trials.mjs';
import {save} from './principles.mjs';
import {play} from './response-learning.mjs';
import snapshot from '../../docs/meta/M81-checkpoint.json' with {type:'json'};

// Reverse only the direction of the transverse intervention. Supply the
// original frame of reference to the frozen selector to isolate this change.
class Opposite extends ObservationEpisode {
  suggest(b,menu,first){
    const ticket=super.suggest(b,b.left===9?[...menu].reverse():menu,first);
    return ticket;
  }
}
const both=new ResponseMemory(snapshot,{frozen:true});
const observer=both.lab;
const substituted={
  inspect:(source,facts,context)=>observer.inspect(source,facts,{...context,side:inverse(context.side)}),
  observe:(...args)=>observer.observe(...args)
};
const empty=()=>({correct:0,open:0,wrong:0,actions:0});
const results=[];
for(const n of [83,86,87]){
  const pool=(await import('../../docs/meta/M'+n+'-pool.json',{with:{type:'json'}})).default;
  const frozen=(await import('../../docs/meta/M'+n+'.json',{with:{type:'json'}})).default;
  const totals={opposite:empty(),turn:empty(),both:frozen.totals.active},rows=[];
  for(const t of pool.cases){
    const create=await make(t);
    const original=new PrincipleMemory(snapshot.methods,observer);
    original.policy=()=>both.policy();
    original.learnResponse=()=>{};
    const turn=play(create,t,original);
    const opposite=run(create,t.first,new Opposite(new PrincipleMemory(snapshot.methods,substituted)));
    assert.equal(opposite.steps[1].source,t.source);
    assert.equal(turn.steps[1].source,t.source);
    assert.equal(opposite.steps[1].decision.strategy,turn.steps[1].decision.strategy);
    if(turn.steps[1].stage==='local-contrast')assert.equal(opposite.steps[1].command,inverse(turn.steps[1].command));
    for(const [name,trace] of Object.entries({opposite,turn}))for(const key of Object.keys(totals[name]))
      totals[name][key]+=trace.score[key];
    const reference=frozen.rows.find(e=>e.source===t.source);
    if(!opposite.score.correct||!turn.score.correct||turn.steps.some(e=>e.response))
      rows.push({source:t.source,opposite:path(opposite),turn:path(turn),active:reference.status,
        oppositeScore:opposite.score,turnScore:turn.score});
  }
  console.log(n,totals);
  results.push({n,totals,rows});
}
save('M88',{results});
