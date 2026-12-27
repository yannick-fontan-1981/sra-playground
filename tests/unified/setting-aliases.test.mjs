import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {matchRoles,applies} from '../../src/gsa/factors/setting-aliases.mjs';
import {ground} from '../../src/gsa/factors/setting-grounding.mjs';
import {rulesOf} from '../../src/gsa/factors/setting-pairs.mjs';
import {SettingStudy} from '../../src/gsa/factors/setting-study.mjs';
import {alphabet,relabel,spellings} from '../../scripts/unified/setting-alphabets.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

test('a one-to-one reading uses exclusion, rejects ties and never merges two homonyms',()=>{
  const signs=['pin','arc','dot'].map(shape=>({shape}));
  const records=['from','via','into'].map(shape=>({shape}));
  const allow=(q,t)=>q.shape==='dot'||(q.shape==='pin'?t.shape==='into':t.shape!=='via');
  const pairs=[['arc','from'],['dot','via'],['pin','into']];
  for(const order of [signs,signs.slice().reverse()])for(const sites of [records,records.slice().reverse()]){
    const answer=matchRoles(order,sites,allow);
    assert.deepEqual(answer.links.sort(),pairs);
    assert(answer.facts.some(t=>t.possible.length>1));
    assert.equal(matchRoles(order,sites,()=>true),undefined);
    assert.equal(matchRoles(order,sites,()=>false),undefined);
    assert.equal(matchRoles(order,sites.slice(1),allow),undefined);
    assert.equal(matchRoles(order,[sites[0],sites[0],sites[2]],allow),undefined);
    assert.equal(matchRoles([order[0],order[0],order[2]],sites,allow),undefined);
  }
});

const terms=alphabet();
const opening=read(evidence+'U191r-interventions.json.gz')[0].initial;
const frame=design=>scan(relabel(terms,design).render(opening).frame);
const aliases={aliases:true};
const changes=spellings(terms).filter(d=>d.kind==='arbitrary');
const familiar=spellings(terms).filter(d=>d.kind==='familiar');
const native=scan(opening.frame);

test('argument structure binds an unrelated alphabet and can overrule a misleading shape resemblance',()=>{
  const model=rulesOf(ground(native));
  assert(!ground(native,undefined,aliases).memory.reading);
  for(const [i,d]of changes.concat(familiar.slice(1)).entries()){
    const image=frame({...d,kind:'arbitrary'});
    const z=ground(image,undefined,aliases);
    assert(z.memory.reading);
    assert.deepEqual(rulesOf(z),model);
    assert.equal(z.memory.reading.links.length,terms.keys.length);
    assert.equal(ground(image),undefined);
    assert(!ground(image,undefined,{...aliases,sameInk:true}));
    if(i===0){
      const study=new SettingStudy(aliases);
      const q=study.propose(image,[5,6],10);
      assert.deepEqual(q.proof.dictionary,z.memory.reading);
      assert(q.proof.complete);
    }
  }
});

test('a changed argument address invalidates the cached translation before the next proposal',()=>{
  const z=ground(frame(changes[0]),undefined,aliases);
  assert(applies(z.view,z.memory));
  for(const d of changes.slice(1)){
    const y=ground(frame(d),z.memory,aliases);
    assert(!applies(y.view,z.memory));
    assert.notDeepEqual(y.memory.reading.links,z.memory.reading.links);
    assert.deepEqual(rulesOf(y),rulesOf(z));
  }
  const now=ground(native,z.memory,aliases);
  assert(!now.memory.reading);
  assert.deepEqual(rulesOf(now),rulesOf(z));
});

test('operator rows with a duplicate label cannot support this bijection',()=>{
  for(const shape of terms.keys.concat(terms.novel)){
    const s=frame({kind:'arbitrary',to:terms.keys.map(()=>shape)});
    assert(!ground(s,undefined,aliases));
  }
});
