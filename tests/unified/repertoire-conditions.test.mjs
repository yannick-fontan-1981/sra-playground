import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {allForms,draw,profile,varieties,cross} from '../../scripts/unified/repertoire-conditions.mjs';
import {packRequests} from '../../scripts/unified/project-occasions.mjs';
import {account} from '../../src/gsa/knowledge/atlas/consult.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {restrictAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';

const seen=read('docs/unified/evidence/U664b-projects.json.gz').arms.jointRanking.metrics.terms;
const {arms,removed}=varieties(seen);
test('Physical removal preserves role types and drops both the result and its executable producers',()=>{
  const values={'cell.links':[[0,1],[1,2]],'cell.bank':[0,1,2],'bank.toll':[0,1,0],
    'bank.origin':0,'bank.destination':2,'supply.stock':[2]};
  const chain=['world.network.quotient','reasoning.navigation.weighted','world.flow.demand'];
  for(const tag of [undefined,...chain]){
    const atlas=restrictAtlas(chain.filter(t=>t!==tag));
    const q=account(atlas);
    const a=q.ask('walk.batches',values);
    if(!tag){
      assert.deepEqual([a.value,a.carry],[[2],1]);
      assert.deepEqual(q.records[0].used,chain);
      continue;
    }
    assert.equal(a.status,'missing');
    assert.equal(a.value,undefined);
    assert.deepEqual(q.records[0].absent,[tag]);
    assert.equal(atlas.explain(tag),undefined);
    assert(!atlas.rules.some(f=>f.id===tag));
  }
});

test('Repertoires cannot supply programs, ordering, goals, aliases or rights',()=>{
  const [x,y]=allForms;
  assert.deepEqual(restrictAtlas([y,x]).rules.map(f=>f.id),[x,y]);
  assert.throws(()=>restrictAtlas([x,x]));
  assert.throws(()=>restrictAtlas([{}]));
  assert.throws(()=>restrictAtlas(['rights.predict']));
  assert.throws(()=>createLearner({repertoire:[x],direct:true}));
  assert.throws(()=>createLearner({repertoire:[x],withdraw:[y]}));
  assert.throws(()=>createLearner({recordRequests:3}));
  assert.equal(restrictAtlas([]).size,0);
  assert.equal(restrictAtlas(allForms).size,900);
});

test('Size, family, topic, overlap and withdrawal controls are separately reproducible',()=>{
  assert.equal(seen.length,35);
  assert.deepEqual(profile(seen).counts,[11,17,7]);
  assert.deepEqual(profile(seen),profile(arms.peerSubjects));
  assert.deepEqual(profile(seen),profile(arms.openingMatched));
  assert.equal(arms.openingOnly.length,23);
  assert.deepEqual(arms.openingMatched.filter(t=>seen.includes(t)),arms.openingOnly);
  assert(!arms.peerSubjects.some(id=>seen.includes(id)));
  for(const [n,counts]of [[100,[45,33,22]],[300,[133,100,67]]]){
    for(const k of ['coreA','coreB','freeA','freeB','peers']){
      const list=arms[k+n],p=profile(list);
      assert.deepEqual(p.counts,counts);
      assert.equal(p.size,n);
      assert.equal(Object.keys(p.topics).length,45);
      assert.equal(new Set(list).size,n);
    }
    assert(seen.every(id=>arms['coreA'+n].includes(id)&&arms['coreB'+n].includes(id)));
    assert(!arms['peers'+n].some(id=>seen.includes(id)));
    assert.notDeepEqual(arms['coreA'+n],arms['coreB'+n]);
    assert.deepEqual(arms['freeA'+n],draw(n,1));
  }
  assert.equal(Object.keys(removed).length,35);
  for(const [key,id]of Object.entries(removed))assert.deepEqual(arms[key],allForms.filter(k=>k!==id));
  assert.throws(()=>draw(100,1,{include:seen,exclude:seen}));
  assert.throws(()=>draw(34,1,{include:seen}));
});

test('Request data are shared only between identical definitions, preserving each occasion and stage',()=>{
  const items=[1,2,3].flatMap(order=>['consider','receive'].map(stage=>({order,stage,kind:'question',
    term:'a',status:'found',branches:1,used:['b']})));
  const {calls,definitions}=packRequests(items);
  assert.equal(definitions.length,2);
  assert.deepEqual(calls.map(([order,i])=>({order,...definitions[i]})),items);
});

test('The four position changes keep all other forms, topic counts and initial support fixed',()=>{
  const {controls,exchanges}=cross(seen,arms);
  assert.equal(exchanges.length,4);
  assert.equal(Object.keys(controls).length,32);
  assert.deepEqual(controls.mixA15,arms.initA300);
  assert.deepEqual(controls.mixB0,arms.initB300);
  for(const [name,keys]of Object.entries(controls)){
    const original=arms['init'+name[3]+'300'],mask=Number(name.slice(4));
    assert.deepEqual(profile(keys),profile(original));
    assert(arms.openingOnly.every(k=>keys.includes(k)));
    for(const [j,t]of exchanges.entries()){
      assert.equal(keys.includes(t.id),!!(mask&(1<<j)));
      assert.notEqual(keys.includes(t.id),keys.includes(t.place));
    }
  }
});
