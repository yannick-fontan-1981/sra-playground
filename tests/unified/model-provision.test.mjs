import assert from 'node:assert/strict';
import {test} from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {publicPolicy} from '../../src/gsa/factors/model-advisor.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {profiles} from '../../scripts/unified/model-stream.mjs';
import {trials} from '../../scripts/unified/model-comparison.mjs';

const cfg=name=>configuration('factored'+name);
test('U680 exposes the frozen model to the pilot and keeps role revision separate from intervention',()=>{
  const old=cfg('modelaligned'),study=cfg('modelprovision');
  assert.deepEqual(publicPolicy(old),profiles.original);
  assert.deepEqual(publicPolicy(study),profiles.updated);
  assert.deepEqual(publicPolicy(cfg('modelalignedopening')),publicPolicy(old));
  assert.deepEqual(publicPolicy(cfg('modelprovisionwatch')),publicPolicy(study));
  assert.equal(!!cfg('modelprovisionwatch').actModel,false);
  assert.equal(cfg('modelprovisionrelay').silentRelay,true);
  assert.equal(cfg('modelprovisioncautious').allowFresh,false);
  assert.equal(study.allowFresh,true);
  assert.equal(study.compareProjectsByGoal,true);
  assert.deepEqual(publicPolicy(cfg('modelprovisioncomputed')),{...profiles.updated,direct:true});
  assert.deepEqual(publicPolicy(cfg('modelprovisionsimple')),{...profiles.updated,uncostedReuse:true});
  assert.equal(!!publicPolicy(cfg('modelprovisionwithoutinterpreteffects')).positionStudy,false);
  assert.equal(!!publicPolicy(cfg('modelprovisionwithoutreservechoice')).priceStock,false);
  assert.deepEqual(publicPolicy(cfg('modelprovisionwithoutreservechoice')),publicPolicy(cfg('modelprovisionunpriced')));
  for(const k of ['provisionWatch','provisionReduced','provisionIntact']){
    for(const name of Object.values(trials[k])){
      if(name==='contactstakes')continue;
      const a=cfg(name),o=publicPolicy(a);
      assert.equal(!!o.studyReception,false);
      assert.equal(!!o.recoverOrder,false);
      assert.equal(!!o.traceConversion,false);
      assert.equal(!!o.mobileSupport,!!a.interpretEffects);
      assert.equal(!!o.priceStock,!!a.reserveChoice);
      if(k==='provisionReduced')assert(name.endsWith('withoutnominationrelative'));
      assert.equal(typeof createLearner(o).consider,'function');
    }
  }
});
