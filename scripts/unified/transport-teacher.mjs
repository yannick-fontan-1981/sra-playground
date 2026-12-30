// Offline capture. The solver sees only the current public board and a
// command budget. The chronological witness is never imported by a pilot.
import assert from 'node:assert/strict';
import {createPicoBackend} from '../../src/games/pico/backend.ts';
import {readBoard} from '../../src/games/pico/read.ts';
import {searchObserved} from '../../src/gsa/transport/observed.ts';
import {signature,transition} from '../hid/guided.mjs';
import {digest,save} from './harness.mjs';

export const begin=backend=>backend.dispatch({type:'load',code:'PICO',level:1});
export const act=(backend,actionId)=>backend.dispatch({type:'action',actionId});
export const target='docs/unified/transport/';
export const settings={procs:1,nodes:48000,mem:512,t:90,strategy:'fa2'};
export const budget=600;

export async function capture(progress=()=>{}){
  const backend=createPicoBackend();
  let b=begin(backend);
  const opening=signature(b),levels=b.levelCount,steps=[],runs=[];
  while(b.levelsCompleted<levels){
    const level=b.level;
    assert.equal(level,runs.length+1);
    const scene=readBoard(b);
    let outcome;
    const plan=await searchObserved(scene,scene.start,budget,{
      experimental:true,settings,observe:r=>{outcome=r}
    });
    assert.equal(plan?.strategy,'transport/fa2','L'+level);
    assert.deepEqual(Object.keys(outcome.stats.details.portfolio),['fa2']);
    assert(plan.moves.length>0&&plan.moves.length<=budget);
    const run={level,opening:signature(b),actions:plan.moves.length,strategy:plan.strategy};
    for(const [i,action] of plan.moves.entries()){
      assert.equal(b.level,level);
      assert(b.availableActionIds.includes(action));
      const next=act(backend,action);
      const {after,film,credit,changed}=transition(b,next);
      assert(changed>0);
      assert.equal(credit,i+1===plan.moves.length);
      steps.push({level,action,after,film});
      b=next;
    }
    assert.equal(b.levelsCompleted,level);
    runs.push(run);
    progress(run);
  }
  assert.equal(b.state,'WIN');
  return {code:'PICO',levels,budget,settings,opening,steps,hash:digest(steps),runs};
}
if(import.meta.main){
  const source=await capture(r=>console.log('L'+r.level,r.actions,r.strategy));
  save(process.argv[2]??target+'teacher.json.gz',source);
  console.log(source.hash,source.steps.length);
}
