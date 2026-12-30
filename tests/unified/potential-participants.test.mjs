import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {PotentialParticipants,terms} from '../../src/gsa/factors/potential-participants.mjs';
import {chance,rank,cross} from '../../scripts/unified/rank-participants.mjs';

const image=(x,tone=1,more=[])=>{
  const rows=Array.from({length:12},()=>Array(12).fill(0));
  rows[3][x]=tone;rows[3][x+1]=tone;
  for(const [u,v,c]of more)rows[v][u]=c;
  return rows;
};
const pair=(first,second,d,control)=>{
  const s=scan(first),n=scan(second),reader=new PotentialParticipants();
  reader.observe(s,control,n);
  return reader.propose([d,d,6]).map(t=>({...t,id:0,recipient:0}));
};
test('a possible dormant participant is proposed on the first signal',()=>{
  const [c,...others]=pair(image(2),image(2,1,[[9,5,2]]),4,{d:6,p:[9,5]});
  assert.equal(others.length,0);assert.equal(c.d,4);assert.equal(c.history.length,0);
  assert(c.effect.includes('ahead'));assert(!c.effect.includes('behind'));
  assert(c.effect.includes('visible selection'));
  assert(terms(c,'S').every(t=>t.startsWith('shape/')));
});
test('reflection and reassignment of pigments preserve the offers, including an even centre',()=>{
  const a=image(2),b=image(2,1,[[9,3,4]]),flip=s=>s.map(row=>row.toReversed().map(v=>9-v));
  const [x]=pair(a,b,4,{d:6,p:[9,3]}),[y]=pair(flip(a),flip(b),3,{d:6,p:[2,3]});
  assert.deepEqual({...x,d:3},y);
});
test('movement of a different participant remains a hypothesis. A return clears episode votes',()=>{
  const a=scan(image(2)),b=scan(image(4)),r=new PotentialParticipants();
  r.observe(a,{d:4},b);
  assert.deepEqual(r.propose([4]),[]);
  r.observe(b,{d:5},b);
  assert(r.propose([4])[0].history.includes('known command'));
  r.observe(b,{d:'undo'},a);assert.deepEqual(r.propose([4]),[]);
  r.observe(a,{d:5},a);assert.deepEqual(r.propose([4])[0].history,[]);
});
test('the expected coverage of a list treats equivalent candidates without using order',()=>{
  assert.equal(chance(4,2,1),.5);assert(Math.abs(chance(4,2,2)-5/6)<1e-10);
  assert.equal(chance(4,2,3),1);assert.equal(chance(4,0,720),0);assert.throws(()=>chance(1,2,1));
  const claims=[1,1,2,3].map((d,i)=>({d,scores:{k:.2},hit:i===0||i===1}));
  const a=rank([1,2,3],claims,'k',t=>t.hit);
  assert.deepEqual(a,rank([3,1,2],claims.toReversed(),'k',t=>t.hit));
  assert.equal(a[1],.5);assert.equal(a.direction,1/3);assert.equal(a[4],1);
});
test('held-out outcomes have no influence on any of the four rankings',()=>{
  const worlds=Array.from({length:10},(_,i)=>({code:String(i),questions:[{i,claims:
    [true,false].map(outcome=>({facts:outcome?['effect/near']:[],seen:false,near:1,outcome}))}]}));
  const sources=worlds.map(({code},i)=>({code,fold:i,group:code,shape:String(i||1)}));
  const fit=()=>cross(worlds,sources).records.slice(0,2).flatMap(w=>w.questions[0].claims.map(c=>c.scores));
  const first=fit();
  assert.equal(first[0].S,first[1].S);assert(first[0].SR>first[1].SR);
  for(const w of worlds.slice(0,2))for(const c of w.questions[0].claims)c.outcome=!c.outcome;
  assert.deepEqual(first,fit());
});
