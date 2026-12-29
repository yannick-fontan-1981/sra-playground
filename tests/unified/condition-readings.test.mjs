import assert from 'node:assert/strict';
import test from 'node:test';
import {followCondition,counts,subjects,inferCondition} from '../../src/gsa/factors/condition-readings.mjs';

const state=(a=1,b=2)=>({agents:[a],crates:[b],threats:[],bridges:[],mirrors:[]});
const cells=(a=0,b=1)=>[{center:1},{center:1},{center:1},{center:a},{center:b}];
const setup=()=>({base:state(),floor:0,signal:1,cells:cells()});
const reading=(s,a=0,b=1)=>({state:s,map:{cells:cells(a,b)}});
const condition=()=>({plates:[0],linked:[{i:3},{i:4}]});

test('opposite gate polarities cast one vote, inconsistent or occluded signals cast none',()=>{
  const g=setup(),c=condition();
  const first=followCondition(g,c,g.base,reading(state(0,2),1,0));
  assert.equal(first.row.changed,true);assert(first.fresh);
  const second=followCondition(g,c,state(0),reading(state(),0,0),first.record);
  assert.equal(second.row.changed,undefined);assert(second.clash);
  const hidden=followCondition(g,c,state(),reading(state(3,4)),second.record);
  assert.equal(hidden.row.changed,undefined);
  const gap=followCondition(g,c,state(3,4),reading(state()),hidden.record);
  assert.equal(gap.row.changed,undefined);
  assert.equal(gap.record.rows.length,1);
  const still=followCondition(g,c,state(),reading(state()),gap.record);
  assert.equal(still.row.changed,false);
  const late=followCondition(g,c,state(),reading(state(),1,0),still.record);
  assert.equal(late.row.changed,true);assert(late.fresh);
  assert(!inferCondition(late.record).binding);
});
test('a relabelled support must not inherit an old count at the same capacity',()=>{
  const g=setup(),c=condition();
  const first=followCondition(g,c,g.base,reading(state(0),1,0));
  c.plates=[1];
  const next=followCondition(g,c,state(0),reading(state()),first.record);
  assert.notEqual(next.record,first.record);
  assert(!next.fresh);assert.equal(next.row.changed,undefined);
  assert.deepEqual(counts(c,state(),subjects(state())),{any:1,active:1,material:0});
});
test('an unreadable mark is not silently called closed',()=>{
  const g=setup(),c=condition();
  const z=reading(state(0));
  z.map.cells[3]={flat:true};z.map.cells[4]={};
  const x=followCondition(g,c,g.base,z);
  assert.equal(x.row.changed,undefined);assert(!x.fresh);
});
