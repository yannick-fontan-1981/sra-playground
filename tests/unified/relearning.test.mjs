import test from 'node:test';
import assert from 'node:assert/strict';
import { observedProfile } from '../../scripts/hid/distill.mjs';
import { indicators } from '../../scripts/unified/self-training.mjs';
import { assemble,registration,refitted } from '../../scripts/unified/refit.mjs';
import { read,evidence,digest } from '../../scripts/unified/harness.mjs';
import { experiencePacket } from '../../scripts/unified/experience-bank.mjs';
import { separate } from '../../scripts/unified/withdrawals.mjs';
import { bankKeys as keys } from '../../scripts/unified/restrict.mjs';
import { KnowledgeTree } from '../../src/gsa/knowledge-tree.mjs';

test('rebuilding all arms never grants a record of the recipient or a disallowed fold',()=>{
  const groups=read(evidence+'U56-separation.json').summaries;
  const result=registration();
  assert.deepEqual(result,read(evidence+'U59e-register.json'));
  for(const [i,{origins,arms,test,composition}]of result.entries()){
    assert.deepEqual(origins.slice().sort(),groups[i].train.slice().sort());
    assert(test.every(c=>!origins.includes(c)));
    assert(composition.every(t=>origins.includes(t.code)));
    const id=test[0];
    const neutral=separate('defaultopen',id);
    const firsthand=experiencePacket('firsthand',id);
    for(const [arm,summary]of Object.entries(arms)){
      const tables=refitted(arm,id);
      assert.equal(digest(tables),summary.digest);
      assert.deepEqual(tables[keys.episodes],firsthand[keys.episodes]);
      for(const key of Object.keys(neutral))
        if(![keys.effects,keys.relations,keys.episodes].includes(key))assert.deepEqual(tables[key],neutral[key]);
    }
    assert.equal(arms.onlylink.paths+arms.nolink.paths,arms.selfrelations.paths);
    assert.equal(arms.opposedlink.yes,arms.onlylink.no);
    assert.equal(arms.opposedlink.no,arms.onlylink.yes);
  }
});
test('unsuccessful histories carry measurements but cannot teach a preferred command',()=>{
  const start='0'.repeat(4096);
  const moved='1'+start.slice(1);
  const steps=[{grid:start,allowed:[1,2,3,4],id:1},{grid:moved,allowed:[1,2,3,4],id:4}];
  const episode={steps,end:moved,won:false};
  const failure=observedProfile([episode]),success=observedProfile([{...episode,won:true}]);
  assert.deepEqual(failure.actions,{});
  assert.deepEqual(failure.sites,{});
  assert.equal(failure.effects.move.still,1);
  assert(!success.effects.move.still);
  assert(Object.keys(success.actions).length);
});

test('one matched result per coherence and return, with uninformative outcomes kept separate',()=>{
  const path=['compose','C28','C07+C21','point','change'];
  const journal=[
    {kind:'define',id:'c',body:{subject:path,relation:'predicts-indicator',when:{probe:'p'}}},
    {kind:'justify',claim:'c',source:{kind:'tested-indicator',coherence:'C28',action:'ACTION6:1,2',
      ref:'r',before:'s'}},
  ];
  const run={unified:{decisions:[{exchange:{source:'s',command:'ACTION6:1,2',seq:1,
    expectations:{world:{investigation:{programs:[['c','C28',['p']]]}}}},
    receipt:{after:'r',seq:1,subscribers:{world:{investigation:{C28:true}}}}}],knowledge:{journal}}};
  assert.deepEqual(indicators(run),[[path.join('/'),1,0,0]]);
  journal[1].source.before='later';
  assert.throws(()=>indicators(run));
  journal.pop();
  assert.throws(()=>indicators(run));
  run.unified.decisions[0].receipt.subscribers.world.investigation.C28=null;
  assert.deepEqual(indicators(run),[[path.join('/'),0,0,1]]);
});

test('family votes can transfer a structural prefix across interfaces and respect a reversed verdict',()=>{
  const blank={[keys.effects]:{actions:{},effects:{},sites:{},support:{}},[keys.relations]:{records:[]}};
  const profile={actions:{direction:1},effects:{move:2},sites:{point:4},support:{move:2}};
  const support=[{row:['compose/C28/C07+C21/point/change',1,6,2,4]},
    {row:['compose/C28/C07+C21/point/opening',1,4,2,1]},
    {row:['expect/C09/alone/key/opening',2,3,0,1]}];
  const get=t=>assemble(t,blank,[],profile,support);
  const tree=t=>new KnowledgeTree(0,true,get(t)[keys.relations].records);
  assert.equal(tree('selftaught').bridge().yes,1);
  assert.equal(tree('onlylink').bridge().path,'compose/C28/C07+C21');
  assert.equal(tree('nolink').bridge(),undefined);
  assert.equal(tree('opposedlink').bridge(),undefined);
  assert.deepEqual(get('selftaught')[keys.effects],profile);
  assert.deepEqual(get('selfrelations')[keys.effects],blank[keys.effects]);
  assert.deepEqual(get('selfchoices')[keys.effects].support,{});
  assert.deepEqual(get('selfoutcomes')[keys.effects].sites,{});
});
