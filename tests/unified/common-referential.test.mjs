// Fixed, deliberately exposed fixtures. Never invoke the held-out draw.
import test from 'node:test';
import assert from 'node:assert/strict';
import {digest} from '../../scripts/unified/redistribution-trial.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {policies,frozen} from '../../scripts/unified/referential-policies.mjs';
import {archive,read} from '../../scripts/unified/referential-study.mjs';
import {ceiling} from '../../scripts/unified/referential-limits.mjs';
import {display,effects,apply,same} from '../../scripts/unified/referential-world.mjs';
import {session,audit,behavior} from '../../scripts/unified/referential-session.mjs';

const panels=[{x:1,y:1},{x:5,y:1},{x:1,y:5},{x:5,y:5}].map((p,i)=>({...p,base:i%2,
  tokens:['11010001','01110100','10001101','10011010'][i].split('').map(Number)}));
const makeT=(relative=true)=>panels.flatMap(p=>p.tokens.map(t=>relative&&p.base?1-t:t));
const skin={z:[0,2,4,6,8,1],zoom:1,pad:2,origin:[5,7]};
const setup=(ids,relative=true)=>{const goal=makeT(relative);const world={panels,marks:goal.map((_,i)=>[1,3,4].includes(i%8)?[[0,-1]]:[]),start:goal.map((b,i)=>ids.includes(i)?1-b:b),limit:8};return {world,goal}};

const skins=[skin,{...skin,zoom:2,pad:1}];
const {createCommon,receipt}=await detached('constraint-inquiry');

function example(relative=true){
  const {world,goal}=setup([1,3,9,31],relative);
  const rules=['contact','both'].map(scope=>({goal,scope}));
  return {world,rules,skins,bound:ceiling(world,rules)};
}
function check(arm,group=example()){
  const rows=skins.map(view=>group.rules.map(q=>session(createCommon,policies[arm],group.world,view,q)));
  audit(group,rows);
  return rows;
}
test('the isolated controller inherits the measurement graph but none of the previous traces',()=>{
  // The old graph is immutable. A later opt-in may add modules, but
  // the original archived code and every measurement slice stay bound.
  const old=read(archive);
  assert.equal(digest(old.linkage),frozen);
  assert.equal(Object.keys(old.linkage).length,149);
  for(const [k,node]of Object.entries(old.linkage))if(node.parts)assert.deepEqual(receipt[k],node);
  assert.deepEqual(receipt['gsa/factors/insets.mjs'].parts,[[9,12],[19,78],[146,168]]);
  const {world,skins:views,rules}=old.groups[0];
  assert.deepEqual(behavior(session(createCommon,policies.model,world,views[0],rules[0])),
    behavior(old.runs.model.rows[0][0][0]));
  const group=example();
  const rows=check('model',group);
  assert.deepEqual(rows.flat().map(t=>t.log.length),[4,5,4,5]);
  assert(rows.flat().every(t=>t.won));
  assert(check('disabled',group).flat().every(t=>!t.log[0].command));
  assert.deepEqual(rows.flat().map(behavior),check('model',group).flat().map(behavior));
  const tamper=structuredClone(rows);
  tamper[0][1].log[0].command.p[0]++;
  assert.throws(()=>audit(group,tamper));
});
test('same pixels for distinct dynamics, first action and actual response before attribution',()=>{
  const keep=check('first'),drop=check('drop');
  assert.deepEqual(keep[0].map(t=>t.won),[true,true]);
  assert.deepEqual(drop[0].map(t=>t.won),[true,false]);
  assert.deepEqual(keep[1].map(t=>t.won),[true,true]);
  assert.deepEqual(drop[1].map(t=>t.won),[true,true]);
  for(const [j,t]of keep[0].entries()){
    assert.deepEqual(t.log[2].effect.possible,['both','contact']);
    assert.equal(t.log[2].effect.lost,false);
    assert.equal(drop[0][j].log[2].effect.lost,true);
    assert.deepEqual(t.log[2].spent,drop[0][j].log[2].spent);
  }
});
test('same rendering language can call for a fixed value instead of a relation to another site',()=>{
  for(const relative of [true,false]){
    const g=example(relative),seen=check('model',g);
    assert(seen.flat().every(t=>t.won&&t.log[0].condition.relations.every(r=>r[1]===relative)));
    assert.equal(display(g.world,skin).length,64);
    assert(check('permuted',g).flat().every(t=>t.won));
  }
});
test('all listed controls run through public input and bounded transitions',()=>{
  for(const arm of Object.keys(policies))check(arm);
});

// Exhaustive policy tree, no use of shortest-path tables. A first
// observed difference permits an independent continuation in each branch.
function optimal(w,rules){
  const actions=rules.map(t=>effects(w,t.scope)),cache=new Map();
  function best(state,active,h){
    if(h===0)return 0;
    const key=JSON.stringify([state,active,h]);
    if(cache.has(key))return cache.get(key);
    let score=0;
    for(let j=0;j<state.length;j++){
      const after=active.map(i=>({i,v:apply(state,actions[i],j)}));
      const live=after.filter(t=>!same(t.v,rules[t.i].goal));
      let won=after.length-live.length;
      for(const set of Map.groupBy(live,t=>t.v.join('')).values())
        won+=best(set[0].v,set.map(t=>t.i),h-1);
      score=Math.max(score,won);
      if(score===active.length)break;
    }
    cache.set(key,score);
    return score;
  }
  return best(w.start,[0,1],w.limit);
}
test('the public ceiling agrees with complete trees including impossibility and silent transitions',()=>{
  const bits=indices=>Array.from({length:8},(_,i)=>Number(indices.includes(i)));
  const base=bits([]);
  const e=bits([1,3]),z=bits([0,3,4]);
  const pair=(scope,goal)=>({scope,goal});
  let conflict=false,impossible=false;
  for(const limit of [1,2,3,4,5]){
    const world={panels:[panels[0]],marks:base.map((_,j)=>[1,3,4,6].includes(j)?[[0,-1]]:[]),start:base,limit};
    for(const rules of [
      [pair('contact',e),pair('both',e)],[pair('both',z),pair('remote',z)],
      [pair('contact',e),pair('contact',z)],[pair('both',e),pair('both',z)],
      [pair('contact',e),pair('remote',e)]
    ]){
      const b=ceiling(world,rules);
      assert.equal(optimal(world,rules),b.possible);
      if(b.possible<b.affordable)conflict=true;
      if(b.steps.includes(null))impossible=true;
    }
  }
  assert(conflict&&impossible);
});
