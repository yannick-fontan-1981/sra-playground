import test from 'node:test';
import assert from 'node:assert/strict';
import {lift,instantiate,reduceSupply,shrinking} from '../../src/gsa/factors/replacements.mjs';
import {Transactions,namedFrame} from '../../src/gsa/factors/transactions.mjs';
import {verifyRewrite} from '../../scripts/unified/verify-rewrite.mjs';

const items=Array.from({length:20},(_,id)=>{
  const p=[id%5,Math.floor(id/5)];
  return {id,p,source:p.map(x=>x*3+1),bbox:p.concat(p)};
});
const places={items};
const sample=(...on)=>items.map((_,i)=>on.includes(i)?'occupied':'ordinary');
const action=(a,b)=>lift(places,[a,b],sample(0,1),sample(6));
const proof=(schema,plan)=>({form:schema.form,role:schema.values.indexOf(plan.role.symbol),
  layout:items.map(t=>t.p.concat(t.source)),state:plan.initial.map(x=>schema.values.indexOf(x)),
  plan:plan.route,step:0,progress:plan.role.progress,amount:plan.amount,required:plan.role.produced});
test('an observed non-collinear change induces translated and turned local operators',()=>{
  const rule=action(0,6);
  const instances=instantiate(places,rule);
  assert(!instances.some(o=>o.input.includes(undefined)));
  for(const start of [sample(9,14),sample(2,3),sample(11,16)]){
    const p=reduceSupply(places,rule,start,2);
    assert.equal(p.route.length,2);
    assert.equal(p.expected.filter(x=>x==='occupied').length,1);
    assert.equal(reduceSupply(places,rule,start,1),undefined);
    assert.equal(verifyRewrite(proof(rule,p),p.route).operations,1);
  }
  assert(!reduceSupply(places,rule,sample(0,14),5));
});
test('opaque, global, ineffective and nonconserving changes cannot justify a contraction',()=>{
  assert(!lift(places,[0,0],sample(0,1),sample(6)));
  assert(!lift(places,[0,7],sample(0,1),sample(6)));
  assert(!lift(places,[0,7],sample(0,1),items.map(()=>'?')));
  assert(!lift(places,[],sample(0,1),sample(6)));
  assert.deepEqual(shrinking([{from:'a',to:'b'},{from:'b',to:'a'}]),[]);
  assert.deepEqual(shrinking([{from:'a',to:'b'},{from:'a',to:'b'}]),[]);
});
test('a third party can refute a claimed reduction before the last action',()=>{
  const rule=action(0,6),p=reduceSupply(places,rule,sample(2,3),3);
  const disclosure=proof(rule,p);
  assert.equal(verifyRewrite({...disclosure,step:1},p.route.slice(1)).operations,1);
  assert.throws(()=>verifyRewrite({...disclosure,progress:2},p.route));
  assert.throws(()=>verifyRewrite({...disclosure,state:items.map(()=>0)},p.route));
  const altered=[p.route[0],[88,35]];
  assert.throws(()=>verifyRewrite({...disclosure,plan:altered},altered));
});
test('reading an earlier image requires one bijective renaming over the entire surface',()=>{
  const tiny={items:[{bbox:[0,0,1,0]},{bbox:[2,0,3,0]},{bbox:[4,0,5,0]}]};
  const old=['BB','BA','AA'],newer=['DD','DE','EE'],visible=[[1,1,1,0,0,0]];
  assert.deepEqual(namedFrame(tiny,old,newer,[visible]),{words:old,index:0});
  assert.deepEqual(namedFrame(tiny,old,newer,[]),{words:newer});
  assert(!('index' in namedFrame(tiny,old,['DD','DD','EE'],[visible])));
  assert(!('index' in namedFrame(tiny,old,['DD','DE','EF'],[visible])));
});
test('a paid return must fit the remaining budget and preserve its premises',()=>{
  const restore=()=>{
    const h=new Transactions();
    h.rule={witness:['first','second']};h.request=Array(5).fill('point');return h;
  };
  const a=restore(),start={hash:'a'},next={frame_hash:'b'};
  assert(!a.returnTo({canReset:true,left:5},start,next));
  assert(!a.returnTo({canReset:false,left:9},start,next));
  assert.equal(a.returnTo({canReset:true,left:6},start,next).host,'reset');
  a.restore(true,'reset');assert.equal(a.rule.witness[0],'first');
  const b=restore();b.restore(false,'reset');assert(!b.rule);
  const c=restore();c.restore(true,'undo');assert(!c.rule);
});
test('post-action feedback can propose a restart, but only the next decision can authorize it',()=>{
  const rows=words=>Array.from({length:4},(_,i)=>words.slice(i*5,(i+1)*5).map(v=>+(v==='occupied')));
  const opening=sample(0,1,7),end=sample(5,7);
  const initial={rows:rows(opening),observation:'start'};
  const question={site:items[5],space:places,scene:{observation:'during'},
    previous:{scene:initial,address:0,edits:[0,5],content:opening.map(x=>x==='occupied'?'B':'A')}};
  const attempt=()=>{
    const engine=new Transactions();engine.initial=initial;
    const result=engine.observe({plan:{rewrite:{q:question}}},{rows:rows(end)},false,
      {left:5,o:{frame_hash:'blocked'}});
    assert.equal(result.return,4);
    return engine;
  };
  const h=attempt(),state={frame_hash:'blocked'},start={hash:'initial'};
  assert(!h.returnTo({left:5,canReset:false},start,state));
  assert.equal(h.returnTo({left:5,canReset:true},start,state).host,'reset');
  const other=attempt();
  assert.equal(other.returnTo({left:5,canReset:true},start,{frame_hash:'unrelated'}),undefined);
  assert.equal(other.request,undefined);
});
