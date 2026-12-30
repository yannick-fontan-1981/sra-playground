import test from 'node:test';
import assert from 'node:assert/strict';
import {OpenArgument} from '../../src/gsa/factors/open-argument.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const point=(x,y=3)=>({d:6,p:[x,y]});
const plan=x=>({command:point(x),relation:'responseTo'});
function world(){
  const rows=Array.from({length:8},()=>Array(15).fill(0));
  for(let i=1;i<15;i+=2){rows[3][i]=1;rows[6][i]=2}
  return scan(rows);
}
function stalled(options){
  const m=new OpenArgument(options),s=world();
  m.observe(s,point(1),true,false);
  m.observe(s,point(3),true,false);
  m.observe(s,point(5),false,false);
  return {m,s};
}
test('an ordinary failed input can be reopened without assuming that the proposed input works',()=>{
  const {m,s}=stalled({apply:true});
  const seek=()=>m.ask(s,[6],plan(5),2,()=>false);
  assert(!seek());
  m.observe(s,point(7),false,false);
  const t=seek();
  assert(t.p);assert(!['6@5,3','6@7,3'].includes(opKey(t)));
  assert.equal(m.stats.issued,0);
  m.observe(s,t,true,false);
  assert.equal(m.stats.responsive,1);assert.equal(m.stats.credited,0);
  assert(!seek());
  m.observe(s,point(5),true,true);
  assert.equal(m.stats.nextCredit,1);assert.equal(m.stats.credited,0);
});
test('an interrupted nomination cannot claim the reward of a different action',()=>{
  const {m,s}=stalled({apply:true,early:true,query:true});
  const t=m.ask(s,[6],plan(5),2,()=>false);
  assert.deepEqual(t.proof.anchor,point(5));
  m.observe(s,point(5),true,true);
  assert.equal(m.stats.interrupted,1);assert.equal(m.stats.issued,0);
  assert.equal(m.stats.credited,0);assert(!m.following);
});
test('a protected plan stays in place and restoration cuts links without deleting past experience',()=>{
  const {m,s}=stalled({apply:true,early:true});
  assert(!m.ask(s,[6],{...plan(5),route:[6]},3,()=>false));
  assert(!m.ask(s,[6],plan(5),3,()=>false,true,true));
  assert(!m.ask(s,[6],plan(5),3,()=>true));
  assert(!m.ask(s,[1,2],plan(5),3,()=>false));
  assert(!m.ask(s,[6],plan(5),0,()=>false));
  assert(m.ask(s,[6],plan(5),1,()=>false));
  m.boundary(true);assert.equal(m.stats.interrupted,1);
  assert.equal(m.silent,0);assert.equal(m.examples.records.length,3);assert(!m.examples.prior);
  assert(!m.ask(s,[6],plan(5),1,()=>false));
});
test('no proposed operation is needed to investigate an unused operand at exhaustion',()=>{
  const s=world(),m=new OpenArgument();
  assert(!m.ask(s,[6],undefined,3,()=>false,true));
  assert.equal(m.stats.dormant,1);assert.equal(m.pending,undefined);
  const n=new OpenArgument({apply:true});
  const t=n.ask(s,[6],undefined,3,()=>false,true);
  assert(t.proof.abstention);assert.equal(t.proof.anchor,undefined);
  n.observe(s,t,false,true);
  assert.equal(n.stats.credited,1);assert.equal(n.stats.replaced,0);
});

test('the two support permissions divide the original decision without changing the requested address',()=>{
  for(const rare of [false,true]){
    const decide=options=>{
      const {m,s}=stalled({apply:true,early:true,...options});
      m.examples.offer=(_s,_menu,_prior,{explain})=>{
        const a=point(1),b=point(7);
        explain(a,{role:1,forms:rare?['neighbors']:['common','earlier']});
        explain(b,{role:1,forms:rare?['common']:['neighbors']});
        return [a,b];
      };
      const t=m.ask(s,[6],plan(3),4,()=>false);
      if(!t){assert.equal(m.stats.selected,0);assert.equal(m.pending,undefined)}
      return t?.p;
    };
    assert.deepEqual(decide({}),[1,3]);
    assert.deepEqual(decide({onlyExtensions:true}),rare?[1,3]:undefined);
    assert.deepEqual(decide({onlyRepresentatives:true}),rare?undefined:[1,3]);
  }
  assert.throws(()=>new OpenArgument({onlyExtensions:true,onlyRepresentatives:true}));
});
