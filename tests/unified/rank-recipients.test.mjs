import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidates,catalogue,properties} from '../../scripts/unified/recipient-options.mjs';
import {standing,hit,trainReceiver,receiverScores} from '../../scripts/unified/rank-recipients.mjs';
import {factors,groupOptions,trainingWorld,fit,readGroup,objective,dimensions} from '../../scripts/unified/conditional-recipients.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {predicates} from '../../src/gsa/factors/contribution-table.mjs';

const scene=x=>{
  const rows=Array.from({length:8},()=>Array(8).fill(0));rows[4][x]=5;
  return scan(rows);
};
test('the same public frame pair generates every candidate before any demonstration is consulted',()=>{
  const s=scene(1),n=scene(5),a={d:2};
  const m=candidates(s,[2,6,6,4],a);assert.equal(m.size,2);
  const options=catalogue(s,a,n,[2,6,4],[2,6,3]);
  assert.equal(options.length,3);
  assert(options.some(t=>t.command.d===3&&t.visible&&!t.prior));
  assert(options.some(t=>t.command.p?.[0]===1&&!t.visible&&t.prior));
  assert(options.some(t=>t.command.p?.[0]===5&&t.visible&&!t.prior));
  assert(!options.some(t=>[2,4].includes(t.command.d)));
  const neutral=catalogue(s,a,s,[2,6,4],[2,6,4]);
  assert(neutral.every(t=>!t.record.change.length));
});
test('ties share exactly the available ranks and absent commands score zero',()=>{
  const q=standing([5,4,4,4,3],1);
  assert.equal(hit(q,1),0);assert.equal(hit(q,3),2/3);assert.equal(hit(q,8),1);
  assert.equal(hit(standing([], -1),8),0);
  assert.throws(()=>standing([NaN],0));
});
const b=predicates.indexOf('role/background'),c=predicates.indexOf('role/center');
const item=(i,j)=>({record:{kind:'point.point',base:[i],end:[j],change:i===j?[]:[-i-1,j+1]}});
const good=item(b,c),other=item(b,b),menu=[good,other,good];
test('the null response carries no delta, no anonymous weights leak an address',()=>{
  const p=properties(good.record);assert.deepEqual(p.neutral.changes,[]);
  const table=trainReceiver([{label:0,options:menu}]);
  const scores=receiverScores(table,good.record);
  assert(scores.observed>receiverScores(table,other.record).observed);
  assert.deepEqual(receiverScores(table,good.record,true),receiverScores(table,other.record));
  assert.deepEqual(factors(good.record,'full',true),factors(other.record,'full'));
  assert.throws(()=>factors({...good.record,kind:'game.point'},'full'));
  assert.throws(()=>factors({...good.record,end:[-1]},'observed'));
});
test('identical descriptions count with their multiplicity and are exchangeable',()=>{
  const a=groupOptions(menu,0,'full'),z=groupOptions(menu,1,'full');
  assert.equal(a.choices.length,2);
  const blank=new Float64Array(dimensions);
  assert.deepEqual(readGroup(a,blank),{rank:{ahead:0,tied:3},bound:{ahead:0,tied:2}});
  const train=[trainingWorld([a])];
  const r=fit(train,{regularization:.02,steps:20,rate:.1});assert(r.best<r.start);
  assert.equal(readGroup(a,r.model).rank.tied,2);
  assert.equal(readGroup(z,r.model).rank.ahead,2);
  const reversed=groupOptions([other,good,good],2,'full');
  assert.deepEqual(readGroup(reversed,r.model),readGroup(a,r.model));
});
test('gradient at unequal multiplicity matches the measured change in log loss',()=>{
  const a=groupOptions(menu,0,'full'),train=[trainingWorld([a])];
  const w=new Float64Array(dimensions),g=w.slice(),j=factors(good.record,'observed')[0];
  w[j]=.3;objective(train,w,g,.1);
  const probe=x=>{const m=w.slice();m[j]+=x;return objective(train,m,g.slice(),.1)};
  const d=(probe(.00001)-probe(-.00001))/.00002;
  assert(Math.abs(d-g[j])<1e-8);
  const duplicate=[trainingWorld([a,a,a])];
  assert(Math.abs(objective(duplicate,w,g,.1)-probe(0))<1e-9);
});
