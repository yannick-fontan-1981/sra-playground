import assert from 'node:assert/strict';
import test from 'node:test';
import {investigatePrefix,confirmPrefix} from '../../src/gsa/factors/history-question.mjs';
import {HistoryContrast,historyOf,predictContext} from '../../src/gsa/factors/history-contrast.mjs';
import {diagnose} from '../../scripts/unified/history-diagnosis.mjs';
import {digest,read} from '../../scripts/unified/harness.mjs';

const target={d:3},other={d:2},cross={d:6,p:[5,7]};
function context(){
  const g=new HistoryContrast();
  g.observe(3,target,3,'a');g.observe(3,target,9,'b');
  return g.model(3,target);
}
test('Access, budget and a remaining need are separate gates for a costly experiment',()=>{
  const p={model:context(),target,choices:[target,cross,cross,other],needed:true,left:4,restore:1};
  const q=investigatePrefix(p);
  assert.equal(q.status,'probe');
  assert.equal(q.table.length,3);
  assert.deepEqual(q.then,target);
  assert.notDeepEqual(q.first,target);
  for(const [args,status]of [[{needed:false},'unneeded'],[{restore:undefined},'no-return'],
    [{choices:[target]},'defer'],[{left:3},'defer'],[{target:other},'wrong-target']])
    assert.equal(investigatePrefix({...p,...args}).status,status);
  const valid={left:1,returned:true,unchanged:true,available:[2,3]};
  assert.deepEqual(confirmPrefix(q,valid),target);
  for(const changes of [{left:0},{returned:false},{unchanged:false},{available:[2]}])
    assert.equal(confirmPrefix(q,{...valid,...changes}),undefined);
});
test('A later command or a new episode cannot enter a proposed distinction',()=>{
  const step=(after,level=1)=>({action:3,after,level});
  const early={opening:'a',steps:[step('a'),step('b')]};
  const x=diagnose(early);
  assert.equal(x.stats.splits,1);assert.equal(x.stats.forecast,0);
  const long=diagnose({...early,steps:[...early.steps,step('a'),step('q')]});
  assert.deepEqual(x.events[0],long.events[0]);
  assert.equal(diagnose({...early,steps:[step('a'),step('b',2)]}).stats.splits,0);
});
test('A single probe transfers on four untested alternatives, while the direct delay also fits',()=>{
  const x=read('docs/unified/evidence/U603b-reading.json.gz');
  assert.equal(digest(x.groups),x.digest);
  assert.equal(x.groups.reduce((n,g)=>n+g.summary.commands,0),10551);
  const cases=x.groups.flatMap(t=>t.data.flatMap(s=>s.tests));
  assert.equal(cases.length,1);
  const [{attempts,plan,withoutNeed,insufficient}]=cases;
  assert.equal(withoutNeed.status,'unneeded');assert.equal(insufficient.status,'defer');
  assert.deepEqual(plan.first,attempts[0].first);assert.equal(attempts[0].prediction,null);
  const {revised}=attempts[0];
  let novel=0;
  for(const t of attempts.slice(1)){
    assert(t.returned&&t.unchanged&&t.reproduced);
    const predicted=predictContext(revised,historyOf([t.first]));
    assert.equal(predicted,t.prediction);assert.equal(predicted,t.observed);
    assert.equal(t.observed,true);
    if(JSON.stringify(t.first)!==JSON.stringify(plan.then))novel++;
  }
  assert.equal(novel,4);
});
