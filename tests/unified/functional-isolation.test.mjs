import test from 'node:test';
import assert from 'node:assert/strict';
import {algebraSource} from '../../scripts/unified/algebra-source.mjs';
import {scenes} from '../../src/gsa/world-families.mjs';
import {coherenceLinks} from '../../src/gsa/factors/coherence-links.mjs';
import {KnowledgeBranches as Branches} from '../../src/gsa/factors/knowledge-branches.mjs';
import {KnowledgeBranches} from '../../src/gsa/knowledge-branches.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
test('role hypotheses share a symbolic compatibility relation with the historical questions',()=>{
  assert.equal(KnowledgeBranches,Branches);
  assert.deepEqual(Object.keys(coherenceLinks),Object.keys(scenes));
  for(const [k,v]of Object.entries(coherenceLinks)){
    assert.equal(scenes[k].links,v);
    assert(v.every(t=>/^C(0[1-9]|1[0-9]|2[0-8])$/.test(t)));
    assert(Object.isFrozen(v));
  }
  for(const f of ['world-families','knowledge-branches','knowledge-tree'])assert(!algebraSource('gsa/'+f+'.mjs'));
  assert(!algebraSource('gsa/relational-sources.json'));
  assert(algebraSource('gsa/factors/knowledge-branches.mjs'));
  assert(algebraSource('gsa/factors/coherence-links.mjs'));
});
test('autonomous arms do not silently select a prior from another condition',()=>{
  const initial=configuration('factoredmeaningbranches');
  const projection=configuration('factoredfunctionalroles');
  const live=configuration('factoredfunctionallive');
  const mixed=configuration('factoredfunctionalunion');
  assert(initial.meaningBranches&&initial.meaningPrior&&!initial.functionalRoles);
  assert(projection.functionalRoles&&!projection.functionalOrder);
  assert(live.functionalRoles&&live.functionalOrder&&!live.meaningPrior);
  assert(mixed.responsePrior&&mixed.functionalOrder&&mixed.meaningPrior&&mixed.responseLearning);
});
