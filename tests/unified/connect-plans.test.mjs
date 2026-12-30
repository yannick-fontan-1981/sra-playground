import {test} from 'node:test';
import assert from 'node:assert/strict';
import {linkChoice,ConnectPlans,canReview} from '../../src/gsa/factors/connect-plans.mjs';
import {decodeReceiver,encodeReceiver,dimensions,factors} from '../../src/gsa/factors/recipient-model.mjs';
import {recipientReader} from '../../src/gsa/factors/recipient-effect.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
const held={score:1,neutral:1,utility:3};
const better={score:3,neutral:0,utility:2,was:true};
test('screen cost, ties and preference already present without the last effect',()=>{
  assert.equal(linkChoice(held,[better]).best.gain,1);
  assert(linkChoice(held,[better,better]).tied);
  assert(!linkChoice(held,[{...better,utility:1}]).best);
  assert(!linkChoice(held,[{...better,was:false}],{previous:true}).best);
  const unchanged={...better,neutral:3};
  assert(!linkChoice(held,[unchanged]).best);
  assert(linkChoice(held,[unchanged],{unchanged:true}).best);
  assert(linkChoice(held,[unchanged],{any:true}).best);
});
test('the transferable table is finite, numeric and contains no command or address',()=>{
  const m=new Float64Array(dimensions);m[15]=1;m[100]=-.2;
  assert.deepEqual(decodeReceiver(encodeReceiver(m)),m);
  for(const t of [[[2,1],[2,.1]],[[3,0]],[[1,'abc']],[[2,9]],[[dimensions,.01]],[[3,1,1]]])
    assert.throws(()=>decodeReceiver(t));
});
function form(x){
  const rows=Array.from({length:9},()=>Array(9).fill(0));rows[3][x]=2;
  return scan(rows);
}
const from=form(1),after=form(5);
const gesture=(d,p)=>({command:{d,...p&&{p}},utility:0});
const a=gesture(4),b=gesture(6,[5,3]),c=gesture(6,[1,3]);
const pass=x=>x,free=()=>false;
test('join only after reading the first response, refuse stale evidence and respect protected plans',()=>{
  const read=recipientReader(from,a.command,after);
  const keys=(q,flat)=>factors(read(q.command),'observed',flat);
  const others=new Set([...keys(c),...keys(c,true),...keys(b,true)]);
  const key=keys(b).find(u=>!others.has(u));assert(Number.isInteger(key));
  const r=new ConnectPlans({models:[[key,1]],apply:true,previous:true});
  assert(!r.decide(from,a,[a,b],pass,free));
  r.observe(from,a.command,after,false,true);
  assert(!r.decide(after,{...c,route:[1,2]},[b,c],pass,free));
  assert(!r.decide(after,c,[b,c],pass,()=>true));
  assert(!r.decide(after,c,[b,c],pass,free,true));
  const picked=r.decide(after,c,[b,c],pass,free);
  assert.equal(picked.choice,b);
  assert.equal(picked.proof.alreadyOffered,true);
  assert.equal(picked.proof.before,0);
  assert.equal(picked.proof.after,1);
  r.observe(after,b.command,from,false,true);assert.equal(r.stats.checked,1);
  assert(!r.decide(from,c,[b,c],pass,free));assert.equal(r.stats.cool,1);
  r.clear(true);assert(!r.decide(after,c,[c,b],pass,free));
  for(const k of ['course','access','inference','agreement','continuationTest','accessChanges'])
    assert(!canReview({...c,[k]:{}}));
});
