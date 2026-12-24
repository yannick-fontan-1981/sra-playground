import test from 'node:test';
import assert from 'node:assert/strict';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { jointTrace,RemoteTrace } from '../../src/gsa/remote-trace.mjs';

const origin=1100;
const key=p=>[p%64,p>>6].join();
const clear=()=>({uniform:true,passable:true,pixels:[4,4,4,4]});
const load=()=>({object:true,pixels:[6,2,6,6]});
const field=entries=>({scene:{tiles:new Map(entries.map(([p,t])=>[key(p),t]))}});
function event(x,y,offset=2){
  const a=origin+y*2,b=origin-y*offset;
  return {actor:0,axis:x,role:'carrier',source:'pre',ref:'post',
    before:{actors:[origin],loads:[a,b]},after:{actors:[origin+x],loads:[a+x]},
    prior:field([[a,load()],[a+x,clear()],[b,load()],[b+x,clear()]]),
    field:field([[a,clear()],[a+x,load()],[b,clear()],[b+x,{uniform:false,pixels:[1,3,1,3]}]])};
}
test('a co-moving witness can implicate the landing of a transformed copy under a change of axes',()=>{
  for(const x of [1,-1,64,-64])for(const y of Math.abs(x)===1?[64,-64]:[1,-1]){
    const q=event(x,y);
    assert.deepEqual(jointTrace(q),{span:2,witness:origin+y*2,companion:origin-y*2,axis:x});
    assert(!jointTrace(event(x,y,3)));
    const [a,b]=q.before.loads;
    q.field.scene.tiles.set(key(b+x),clear());
    assert(!jointTrace(q));
    q.field=event(x,y).field;
    q.prior.scene.tiles.get(key(b)).pixels[1]=8;
    assert(!jointTrace(q));
    q.prior=event(x,y).prior;
    q.field.scene.tiles.set(key(a+x),clear());
    assert(!jointTrace(q));
  }
});
test('a refusal under the transferred relation contests it, blocking further projections',()=>{
  const k=new Knowledge(),rule=new RemoteTrace(k);
  const e=event(1,64);
  rule.observe(e);
  const claim=rule.range(e.role);
  assert.equal(claim.span,2);
  assert.equal(rule.range('other'),undefined);
  assert.equal(k.status(claim.id).state,'supported');
  const plan=[{actor:0}],test={...claim,actor:0};
  rule.assign(plan,[test]);
  assert.deepEqual(rule.paths.get(plan[0]).evidence,[test]);
  const p=e.before.loads[0];
  const next={...e,source:'other-pre',ref:'other-post',before:{actors:[origin],loads:[p]},
    after:{actors:[origin+1],loads:[p]},field:e.prior};
  rule.observe(next);
  assert.equal(k.status(claim.id).state,'contested');
  assert.equal(rule.range(e.role),undefined);
});
