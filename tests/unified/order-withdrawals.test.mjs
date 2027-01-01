import assert from 'node:assert/strict';
import test from 'node:test';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {induceClasses} from '../../src/gsa/knowledge/common/descriptive-classes.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';
import {arms,omissions} from '../../scripts/unified/transmission/withdrawals.mjs';

test('all interventions remain admissible, each withdrawal removes exactly one lesson',()=>{
  for(const arm of Object.values(arms))assert(admission(arm));
  const {lessons}=arms.active;
  assert.equal(lessons.length,17);
  const missing=new Set();
  for(const arm of Object.values(omissions)){
    const rest=lessons.filter(x=>!arm.lessons.some(y=>JSON.stringify(y)===JSON.stringify(x)));
    assert.equal(rest.length,1);
    const i=lessons.indexOf(rest[0]);
    missing.add(i);
    assert.deepEqual(arm.lessons,lessons.filter((_,j)=>i!==j));
    assert.deepEqual(arm.controls,{});
  }
  assert.equal(missing.size,lessons.length);
});

test('cyclic transformations and positions in a word can be withheld separately',()=>{
  const examples=Array.from({length:16},(_,i)=>{
    const s=Array.from({length:4},(_,j)=>i>>j&1);
    return {fields:{s},label:Number(s[0]===s.at(-1))};
  });
  const fit=t=>induceClasses(examples,generation(measure(initialEffort()),'order'),arms[t].controls);
  assert(fit('active'));
  assert.deepEqual(fit('active'),fit('facets'));
  assert.equal(fit('joint'),undefined);
  assert.equal(fit('sequence'),undefined);
  assert.throws(()=>admission({lessons:[],controls:{noSequence:false}}),/Invalid study/);
});
