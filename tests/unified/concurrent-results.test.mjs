import test from 'node:test';
import assert from 'node:assert/strict';
import {coincident} from '../../scripts/unified/forecast-results.mjs';

test('a shared deadline cannot borrow the movement or witness of a second body',()=>{
  const p={n:3,others:[{id:4,source:[9,7],projection:[8,7],axis:[-1,0],
    end:[6,7],witness:[6,10],members:[2]}]};
  const q={hypotheses:[{relation:'registrationStep',subject:'o1',id:'first'},
    {relation:'concurrentStep',subject:'o4',id:'second'}]};
  const d={modelReceipt:{observed:[{id:'first',matched:true},{id:'second',matched:false}]}};
  assert.deepEqual(coincident(p,q,d,false),[false]);
  for(const change of [r=>r.n++,r=>r.others.push(r.others[0]),
    r=>r.others[0].members.push(4),r=>r.others[0].witness[0]++,r=>r.others[0].id=1]){
    const r=structuredClone(p);
    change(r);
    assert.throws(()=>coincident(r,q,d,false));
  }
  assert.throws(()=>coincident(p,q,d,true));
});
