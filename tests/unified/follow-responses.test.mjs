import assert from 'node:assert/strict';
import {test} from 'node:test';
import {criteria,subjects,table} from '../../scripts/unified/follow-responses.mjs';

test('the two witnesses cannot inspect outcome, intervention cost or identity',()=>{
  const t={menus:[{remoteSelective:1}],long:null,pixels:1};
  assert.deepEqual(criteria(t),criteria({...t,success:false,code:'ignored',reason:'credit'}));
  assert(criteria(t).distant);assert(criteria(t).either);assert(!criteria(t).later);
  const late=criteria({menus:[],long:15});
  assert(late.either&&!late.early&&!late.distant);
  const info=table([{lost:true,signals:late},{lost:false,signals:criteria(t)}]);
  assert.equal(info.ratios.later.balanced,1);assert.equal(info.ratios.either.balanced,.5);
  assert.equal(table([]).ratios.either.balanced,null);
});
test('recoveries are kept separate even when the next two commands are eligible',()=>{
  const steps=[5,6,4,'undo',5,3].map((action,i)=>({action,level:i<4?1:2,credit:i===3||i===5,menu:[3,4,5,6]}));
  const {plan,excluded}=subjects(steps,steps);
  assert.deepEqual(excluded,[0,1]);assert.deepEqual([...plan.keys()],[4]);
});
