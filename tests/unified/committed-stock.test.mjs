import test from 'node:test';
import assert from 'node:assert/strict';
import {assessRoles,selectPressure} from '../../src/gsa/knowledge/experiments/committed-stock.mjs';
import {cohort,resourceWorld} from '../../scripts/unified/relational/resource-world.mjs';
import {mark} from '../../scripts/unified/relational/stock-draw.mjs';

test('A role can use a distinct holder without imposing an irreversible ban',()=>{
  const claims=[{plates:[4]},{plates:[4,5]}];
  const x=assessRoles({stock:[4,9],charges:[8,8],claims,required:[claims[0]]});
  assert.deepEqual(x,{spare:1,active:1,engaged:1,open:0,free:0,necessary:true});
  assert.deepEqual(selectPressure(x,{}),{occupied:1,relevant:true,reserve:false,position:true});
  assert(!selectPressure(x,{ignoreOccupied:true}).position);
  const y=assessRoles({stock:[4,9,6],charges:[8],claims,required:claims});
  assert(!selectPressure(y,{}).position);
});
test('A bypass keeps the shortage check but suspends position scoring',()=>{
  const x=assessRoles({stock:[4],charges:[8],claims:[{plates:[4]}],required:[]});
  assert.deepEqual(selectPressure(x,{}),{occupied:0,relevant:false,reserve:true,position:false});
  assert(selectPressure(x,{ignoreAlternative:true}).position);
});
test('Eight families of siblings have a common entrance before the first changed outcome',()=>{
  for(let i=0;i<12;i++){
    const cases=cohort(mark(['fictitious',i]).slice(0,40));
    const roots=cases.filter(t=>t.law==='fill'),twins=cases.filter(t=>t.law==='drain');
    assert.equal(roots.length,48);assert.equal(twins.length,8);
    assert.equal(new Set(roots.map(t=>t.id)).size,48);
    assert.equal(roots.filter(t=>t.bypass).length,24);
    for(const t of roots){
      const w=resourceWorld(t);
      assert(!w.win(w.start));
      assert.equal(w.start.loads.length,2);assert.equal(w.open(w.start),t.family==='in-place');
    }
    for(const t of twins){
      const a=resourceWorld(t),b=resourceWorld(roots.find(v=>t.id===v.id));
      assert.deepEqual(a.frame(a.start),b.frame(b.start));assert.deepEqual(a.menu,b.menu);
    }
  }
});
