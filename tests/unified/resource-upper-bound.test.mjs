import test from 'node:test';
import assert from 'node:assert/strict';
import {cut} from '../../scripts/unified/relational/resource-results.mjs';
import {resourceWorld} from '../../scripts/unified/relational/resource-world.mjs';
import {shortest} from '../../scripts/unified/relational/stock-world.mjs';

function row(cells,law='fill'){
  const wall='#'.repeat(cells.length+2);
  return {layout:[wall,'#'+cells+'#',wall],law};
}
test('A support spent before crossing cannot hold a separate switch',()=>{
  assert.equal(cut(row('@$~o=!')).missing,1);
  assert.equal(cut(row('@$~*=!')).missing,0);
  assert.equal(cut(row('@$o=~!')).missing,0);
  assert.equal(cut(row('@$o=~!','drain')).missing,1);
});
test('Potentially reachable is weaker than a feasible push',()=>{
  const scene=row('@$o=~!');
  assert.equal(cut(scene).missing,0);
  assert.equal(shortest(resourceWorld(scene)).status,'impossible');
});
test('The relaxed cut does not rule out any exact success on short arrangements',()=>{
  const order=(s)=>s.length===0?['']:[...s].flatMap(c=>order(s.replace(c,'')).map(rest=>c+rest));
  let ok=0,excluded=0;
  for(const cells of order('@$~o=!')){
    const entry=row(cells);
    const found=shortest(resourceWorld(entry)).status;
    if(found==='reachable')ok++;
    if(cut(entry).missing){
      assert.equal(found,'impossible');
      excluded++;
    }
  }
  assert(ok>0&&excluded>0);
});
