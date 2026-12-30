import test from 'node:test';
import assert from 'node:assert/strict';
import {freeze,intervene,results} from '../../scripts/unified/attempt-analogy.mjs';

const click=x=>({d:6,p:[x,4]});
const action=x=>({action:6,point:{x,y:4}});
const rows=()=>{
  const r=Array.from({length:10},()=>Array(16).fill(0));
  r[4][3]=2;r[4][7]=3;r[4][9]=7;
  return r;
};
const events=[3,7,3,7].map((x,i)=>({menu:[6],view:rows(),...action(x),changed:true,credit:!!(i%2)}));
test('the examiner may supply the slot but not either command',()=>{
  const t=structuredClone(events);
  const ask=()=>freeze(t,new Set([0,2]),{menu:8,recent:160});
  const a=ask();
  assert(!a[0].proposed.literal&&!a[0].proposed.goal);
  assert.deepEqual(a[1].proposed.literal,[click(3),click(7)]);
  t[2].point.x=11;t[2].changed=false;t[2].credit=true;t[3].point.x=6;
  assert.deepEqual(a,ask());
});
test('a repeated proposal is tested once and a necessary preparation requires a separate negative trial',async()=>{
  for(const solo of [false,true]){
    const row={steps:[{level:1,...action(3),after:'a'},{level:1,...action(7),after:'b'}]};
    let count=0;
    const info={row,state:{availableActionIds:[6]},i:0,step:row.steps[0],branch:async commands=>{
      count++;
      return {restored:'base',history:commands.length===2?
        [{before:'base',after:'a'},{before:'a',after:'b',credited:true}]:
        [{before:'base',after:'other',credited:solo}]};
    }};
    const q={i:0,proposed:{goal:[click(3),click(7)],all:[click(3),click(7)]}};
    const trial=await intervene(info,q);
    assert.equal(count,2);
    const t=results(row,{requests:[q],cases:[{i:0,...trial}]})[0];
    assert.equal(t.slots,1);assert.equal(t.critical,!solo);assert(t.chosen.goal.same);
  }
});
test('no follower can obtain the credit of the first action',async()=>{
  const row={steps:[{level:1,...action(1),after:'a'},{level:1,...action(7),after:'b'}]};
  const q={i:0,proposed:{goal:[click(3),click(7)]}};
  const info={row,state:{availableActionIds:[6]},i:0,step:row.steps[0],branch:async ()=>
    ({restored:'s',history:[{before:'s',after:'done',credited:true}]})};
  const trial=await intervene(info,q);
  const t=results(row,{requests:[q],cases:[{i:0,...trial}]})[0];
  assert(t.any&&t.chosen.goal.early&&!t.critical&&!t.chosen.goal.distinct);
});
