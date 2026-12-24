import assert from 'node:assert/strict';
import { test } from 'node:test';
import { digest, evidence, read, panel } from '../../scripts/unified/harness.mjs';
import { ledger, packet } from '../../scripts/unified/heritage.mjs';
import { separate, individual } from '../../scripts/unified/withdrawals.mjs';
import { bankKeys, boundaries, paths, restrict, treatment, preset } from '../../scripts/unified/restrict.mjs';
import { checkPacket } from '../../scripts/unified/panel.mjs';
import { project } from '../../scripts/hid/strategy-views.mjs';

const archive=read(evidence+'U56-separation.json');
test('the original isolated observation switch does not mean disabling the data banks',()=>{
  assert.equal(treatment('isolated'),undefined);
  assert.equal(treatment('counted-isolated'),undefined);
  assert.equal(treatment('counted-nobanks'),'isolated');
  assert.equal(treatment('counted-isolated',true),'isolated');
  assert.equal(treatment('counted-filtered'),'filtered');
  assert.equal(treatment('counted-filtered-calibrated'),'filtered');
  assert.equal(preset('counted-nobanks-calibrated'),'counted-calibrated');
  assert.equal(preset('counted-filtered-calibrated'),'counted-calibrated');
  assert.equal(preset('filteredhid'),'circulation');
  assert.throws(()=>preset('counted-filtered-other-arm'));
});

test('unfiltered sufficient statistics regenerate the original tables before partitioning',()=>{
  assert.deepEqual(ledger(),archive);
  assert.equal(archive.legacy.goals,80);
  assert.equal(archive.legacy.examples,137);
  assert.deepEqual(archive.summaries.map(x=>x.test.length).sort((a,b)=>a-b),[13,25,25,25,50]);
  assert.deepEqual(archive.summaries.flatMap(g=>g.test).sort(),panel.map(x=>x.code).sort());
  assert.throws(()=>packet('filtered',''));
  assert.throws(()=>packet('unregistered',panel[0].code));
});

test('the two interventions act on different sets of libraries and withhold whole groups',()=>{
  const blank=packet('isolated',panel[0].code);
  for(const {test,train,folds,arms}of archive.summaries){
    assert.deepEqual([...test,...train].sort(),panel.map(x=>x.code).sort());
    const groups=panel.filter(p=>test.includes(p.code)).map(p=>p.group);
    for(const p of panel){
      assert.equal(folds.includes(p.fold),train.includes(p.code));
      assert.equal(groups.includes(p.group),test.includes(p.code));
    }
    assert(Object.values(arms.isolated.counts).every(x=>!x));
    const dual=packet('filtered',test[0]);
    for(const name of boundaries){
      const tables=packet(name,test[0]);
      assert.deepEqual(Object.keys(tables).sort(),paths.slice().sort());
      assert.equal(arms[name].digest,digest(tables));
      for(const [k,v]of Object.entries(tables)){
        const hid=/\.mjs$/.test(k);
        const active=name==='filtered'||name===(hid?'filteredhid':'filteredan');
        assert.deepEqual(v,(active?dual:blank)[k]);
      }
      for(const row of tables['gsa/covariance.json'])assert(Number.isInteger(row.code)&&row.group>0);
      for(const row of tables['gsa/witnesses.json'])assert(!('source' in row)&&row.group>0);
      for(const row of tables['gsa/methods.json'])assert.deepEqual(Object.keys(row),['counts','group']);
      assert.equal(tables['sic/gsa-goal-memory.json'].tables.length,1);
      assert.deepEqual(tables['logos-engine/v6/programs.json'].programs,{});
      assert.deepEqual(tables['logos-engine/v6/programs.json'].strategy,{});
      assert.deepEqual(tables['logos-engine/v6/frontier-policy.json'],{});
      assert.deepEqual(tables['sic/choice-rationale-reviewed.json'].criteria,{});
    }
  }
});

test('single-bank controls are exact complements and the permissive control has no examples',()=>{
  assert.deepEqual(individual(),read(evidence+'U57-gates.json'));
  for(const {test}of archive.summaries){
    const code=test[0],full=packet('filtered',code),empty=packet('isolated',code);
    for(const [label,key]of Object.entries(bankKeys)){
      const unit=separate(label+'alone',code),minus=separate(label+'absent',code);
      assert.deepEqual(unit,{...empty,[key]:full[key]});
      assert.deepEqual(minus,{...full,[key]:empty[key]});
      assert.equal(preset('counted-'+label+'alone-generated'),'counted-generated');
    }
    const blank=separate('defaultopen',code);
    const before=blank[bankKeys.laws];
    for(const [k,m] of Object.entries(before)){
      if(k==='contexts')assert.deepEqual(m,{});
      else assert.deepEqual(m,{admitted:true,donors:0,yes:0,tests:0});
    }
    assert.deepEqual({...blank,[bankKeys.laws]:empty[bankKeys.laws]},empty);
    assert.deepEqual(separate('defaulteffects',code),{...blank,[bankKeys.effects]:full[bankKeys.effects]});
  }
  assert.throws(()=>separate('unknown',panel[0].code));
});

test('the receipt rejects missing tables, a foreign fold, an extra donor or the wrong library',()=>{
  const {test,arms}=archive.summaries[0];
  const row={code:test[0],policy:'counted-filtered',donors:0,memoryDigest:digest([]),
    separation:{digest:arms.filtered.digest,fold:0,loaded:paths.slice().sort(),
      fixed:['gsa/world-ontology.json','gsa/world-stories.json','logos-engine/v6/control-language.drm.json',
        'logos-engine/v6/handle.drm.json','sic/coherence-patterns.json']}};
  assert.doesNotThrow(()=>checkPacket(row));
  for(const change of [{loaded:[]},{fixed:[]},{digest:arms.isolated.digest},{fold:1}])
    assert.throws(()=>checkPacket({...row,separation:{...row.separation,...change}}));
  assert.throws(()=>checkPacket({...row,donors:1}));
  assert.throws(()=>checkPacket({...row,code:archive.summaries[1].test[0]}));
  assert.throws(()=>restrict({}));
});

test('the factorial palette is exactly the palette of the combined quarter turn',async()=>{
  const raw={send:async req=>({req,availableActionIds:[1,3,6],frame:[[0,9],[4,15]]})};
  const query={type:'action',actionId:6,data:{x:0,y:1}};
  const simple=project(raw,'shift'),compound=project(raw,'combined');
  const chained=project(project(raw,'clockwise'),'shift');
  assert.deepEqual((await simple.send({type:'load'})).frame,[[7,0],[11,6]]);
  assert.deepEqual((await simple.send(query)).req,query);
  for(const cmd of [{type:'load'},query,{type:'action',actionId:1}])
    assert.deepEqual(await chained.send(cmd),await compound.send(cmd));
});
