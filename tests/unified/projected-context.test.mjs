import test from 'node:test';
import assert from 'node:assert/strict';
import {ProjectedContext,lensCounts} from '../../src/gsa/factors/projected-context.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {MeaningChoice,meaningCounts,interpret} from '../../src/gsa/factors/meaning-choice.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {successes} from '../../scripts/unified/admitted-games.mjs';

const root=['container','C19','enclosure','marker','address'];
const path=[...root,'inside','solid','one','pair','initial'];
const prior=[[root,0,[],'local',1,5],[root,16,['initial'],'local',5,1],[root,31,path.slice(5),'local',0,3]];
const claim={path,other:[]};
test('keep the reader optional and the same underlying controller in the matched comparison',()=>{
  const historical=configuration('factoredsourcecontext');
  assert.equal(historical.contextLenses,false);
  assert.equal(historical.meaningPrior,true);
  for(const [key,weight,inherit]of [['weighed',true,true],['pooled',false,true],['local',true,false]]){
    const c=configuration('factored'+key+'context');
    for(const flag of ['meaningBranches','functionalRoles','responsePrior','responseLearning','contextLenses'])
      assert.ok(c[flag]);
    assert.equal(!c.equalContext,weight);
    assert.equal(c.meaningPrior,inherit);
    assert.equal(c.functionalOrder,false);
  }
});
test('anonymous donor views reproduce all five verified folds with each teacher withheld once',()=>{
  const bank=read(evidence+'U413c-priors.json.gz');
  assert.equal(bank.folds.length,5);
  for(const f of bank.folds){
    assert.equal(digest(f.models),f.hash);
    assert.ok(!f.donors.some(k=>f.test.includes(k)));
    assert.ok(f.donors.every(k=>successes.includes(k)));
    assert.equal(new Set(f.donors).size,f.donors.length);
    assert.equal(new Set(f.test).size,f.test.length);
  }
  for(const k of successes)assert.equal(bank.folds.filter(f=>f.test.includes(k)).length,1);
});
test('the active prediction uses the same subset ledger as the controlled study',()=>{
  const counts=lensCounts(),a=new MeaningChoice(prior,meaningCounts(),{context:counts});
  const b=new ProjectedContext(prior,lensCounts(),'learnt');
  assert.deepEqual(interpret(a.reader,[claim]),interpret(b,[claim]));
  const reasoning=interpret(a.reader,[claim]);
  a.reader.note(reasoning,true);
  assert.equal(counts.disagreement,1);assert.equal(counts.selected,1);
  const first=a.reader.expect(path,'local');
  a.reader.observe(reasoning,[{claim,path,values:{local:true}}],true,false,false,false);
  const after=a.reader.expect(path,'local');
  assert.equal(counts.carried,1);assert.equal(counts.contrary,1);
  assert.ok(after.probability>first.probability);
  assert.deepEqual(first,b.expect(path,'local'));
});
test('neither a switched proposal nor its score is an observation',()=>{
  const counts=lensCounts(),a=new ProjectedContext(prior,counts,'pooled');
  const candidate=interpret(a,[claim]);
  const original=a.expect(path,'local');
  a.note(candidate,true);a.note(candidate,false);
  assert.deepEqual(a.expect(path,'local'),original);
  a.observe(candidate,[{claim,path,values:{finish:true}}],true,true,false,true);
  assert.equal(counts.missing,1);assert.equal(counts.ignored,1);assert.equal(counts.achieved,1);
  assert.deepEqual(a.expect(path,'local'),original);
});
test('learn from one selected gesture only once despite overlapping descriptions',()=>{
  const a=new ProjectedContext([],lensCounts(),'learnt');
  const claims=[claim,{...claim},{...claim}];
  assert.equal(a.expect(path,'local'),undefined);
  a.observe(interpret(a,claims),claims.map(t=>({path,claim:t,values:{local:false}})),false,false,false);
  assert.equal(a.expect(path,'local').evidence,1);
});
