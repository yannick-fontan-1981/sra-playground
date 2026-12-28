import {controller} from '../../src/gsa/controller.mjs';
import {replay} from './method-controller.mjs';
import {save} from './principles.mjs';
import M33 from '../../docs/meta/M33.json' with {type:'json'};
import M37 from '../../docs/meta/M37.json' with {type:'json'};
import M39 from '../../docs/meta/M39.json' with {type:'json'};
import assert from 'node:assert/strict';

const rows=[];
for(const item of M39.interventions){
  const {code,level,first,prefix}=item;
  for(const arm of ['baseline','initial','revised']){
    const checkpoint=arm==='baseline'?M33.final.methods:
      {...M33.final,principles:arm==='initial'?M33.final.principles:M37.final};
    const agent=controller(true,true,true,true,arm==='baseline'?'investigate-calibrated':
      'investigate-principles',undefined,checkpoint);
    const expected=item[arm];
    const trace=await replay(agent,item,expected.steps.length);
    const differences=['command','source','status','after'].filter(key=>
      JSON.stringify(trace.steps.map(s=>s[key]))!==JSON.stringify(expected.steps.map(s=>s[key])));
    if(!differences.length&&trace.steps.at(-1).status==='local-response-supported'){
      const last=trace.steps.at(-1);
      assert.deepEqual(last.after,last.centre);
      assert.deepEqual(last.local.origin,trace.start);
    }
    if(differences.length)console.log(code,level,prefix,first,arm,differences);
    rows.push({arm,prefix,trace,differences});
  }
}
const matched=rows.filter(t=>!t.differences.length).length;
console.log({matched,attempted:rows.length});
save('M40',{matched,rows});
const snapshot={...M33.final,principles:M37.final};
const restored=controller(true,true,true,true,'investigate-principles',undefined,snapshot);
assert.deepEqual(restored.methodCheckpoint(),snapshot);
save('M40-checkpoint',snapshot);
