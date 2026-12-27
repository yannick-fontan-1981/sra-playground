import assert from 'node:assert/strict';
import test from 'node:test';
import {digest,read,evidence} from '../../scripts/unified/harness.mjs';
import {effectStudy} from '../../scripts/unified/graduate-timeline.mjs';
import {check} from '../../scripts/unified/graduate-antecedents.mjs';

const part=k=>read(evidence+'U155'+k+'.json.gz');
test('every measured display address has a prediction or an explicit unresolved centre',()=>{
  for(const [code,analyze] of [['MEMO',check],['REWI',effectStudy]]){
    const views=part('a-'+code+'-views'),analysis=part('b-'+code+'-effects');
    const r=analyze(views);
    assert.equal(r.source,views.source);
    assert.equal(r.views,views.proof);
    assert.equal(r.proof,analysis.proof);
    const total=views.views.reduce((n,v)=>n+v.w*v.h+v.controls.length,0);
    const stats=r.stats;
    assert.equal(r.errors??stats.errors,0);
    assert.equal(r.trialCount??stats.total,total);
    if(r.levels){
      assert(0<stats.unresolved&&stats.unresolved<total-stats.calibration);
      assert.equal(total,stats.forward+stats.back+stats.empty);
      assert.equal(stats.chosen,views.views.length);
      assert.deepEqual(r.rivals['orbit/all'],r.rivals['orbit/spared']);
      assert(r.rivals['orbit/selected'].absent>0);
    }else{
      assert(r.records.every(t=>t.facts.coordinates.length===1));
      assert(r.records.some(t=>t.facts.both>0));
      assert(r.records.some(t=>t.facts.necessary.some(m=>m.count>1)));
      assert(r.clamped>0);
    }
    const repairs=part('b-'+code+'-recovery');
    assert.equal(repairs.source,views.source);
    assert.equal(digest(repairs.cases),repairs.proof);
    assert(repairs.cases.length>0&&repairs.cases.every(t=>t.won&&(t.same||t.check)));
    assert.equal(repairs.cases.length,r.levels?stats.items-stats.chosen:r.displays);
  }
});
test('a visual explanation, a cheaper path and a level gained are separate outcomes',()=>{
  const selected=part('f-selected');
  assert.equal(digest(selected.arms),selected.proof);
  const get=(id,k='')=>selected.arms.find(t=>t.policy==='counted-factoredrelative'+k).rows.find(r=>r.code===id).stats;
  for(const code of ['MEMO','REWI']){
    const full=get(code),old=get(code,'withoutdiscriminants');
    assert.equal(full.closure,old.closure);
    assert.equal(full.paid,old.paid);
    assert(full.discriminants>0&&!old.discriminants);
    assert.equal(full.confirmed,full.paid);
  }
  const timed=get('REWI'),blind=get('REWI','withoutfilmevidence');
  assert.equal(timed.closure,blind.closure);
  assert(timed.paid<blind.paid);
  assert(get('MEMO','withoutformtransfer').closure<get('MEMO').closure);
  assert(get('MEMO','withoutglyphorbit').closure<get('MEMO').closure);
});
