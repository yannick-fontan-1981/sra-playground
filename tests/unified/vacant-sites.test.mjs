import test from 'node:test';
import assert from 'node:assert/strict';
import {vacantArgument,cavities,siteCounts} from '../../src/gsa/factors/vacant-sites.mjs';
import {skeleton} from '../../src/gsa/factors/grounds.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {annotate} from '../../src/gsa/factors/facets.mjs';

const tile=(...rows)=>rows.map(row=>[...row].map(Number));
const key=(lines)=>({lines,ink:[...new Set(lines.flat())]});
const turn=rows=>rows[0].map((_,j)=>rows.map(row=>row[j]).reverse());

test('a vacant pocket can be asymmetric and displaced from the middle',()=>{
  let shape=tile('000000','033300','030300','030030','033330','000000');
  for(let i=0;i<4;i++){
    const p=cavities(shape).filter(z=>z.fill===0);
    assert.deepEqual(p,[{fill:0,skin:3,area:3,contacts:8,complete:true}]);
    shape=turn(shape);
  }
  assert(!cavities(tile('313','202','313')).length);
  assert(!cavities(tile('111','100','111')).length);
});
test('equivalent assignments abstain, multiplicity respects the available roles',()=>{
  const actor={center:7,flat:true,ink:[7]},a=key(tile('111','101','111')),b=key(tile('222','202','222'));
  const audit=siteCounts();
  assert.equal(vacantArgument([actor,a,b],actor,0,1,audit),undefined);
  assert.equal(audit.ambiguous,1);
  const c=key(b.lines);
  assert.equal(vacantArgument([actor,b,c],actor,0,1),undefined);
  assert.deepEqual(vacantArgument([actor,b,c],actor,0,2).sites,[b,c]);
  assert.equal(vacantArgument([actor,b,c],actor,6,2),undefined);
});
function makeView(receiver){
  const size=5,n=5*size,rows=Array.from({length:n},()=>Array(n).fill(0));
  for(const [x,y,patch]of [[1,1,tile('00100','02220','22222','02220','00200')],[3,2,receiver]]){
    for(const [j,line]of patch.entries())for(const [i,z]of line.entries())rows[y*size+j][x*size+i]=z;
  }
  const m=annotate(tiles(scan(rows),size,[0,0]));
  return {m,active:m.at([1,1]),floor:0};
}
test('masking also removes the inherited answer and the alternate reader does not query it',()=>{
  const view=makeView(tile('33333','33333','33033','33333','33333'));
  const menu=[1,2,3,4],flags={maskDestination:true};
  const legacy=skeleton(view,{},menu,{goal:3});
  assert(legacy);
  const memory={get goal(){throw Error('withheld')}};
  assert.equal(skeleton(view,{},menu,memory,flags),undefined);
  const rebuilt=skeleton(view,{},menu,memory,{...flags,inferVacancy:true});
  assert.deepEqual(rebuilt.dock.sites.map(t=>t.p),[[3,2]]);
  assert.equal(rebuilt.dock.hue,3);assert.equal(rebuilt.dock.origin,'vacancy');
  assert.equal(skeleton(view,{},menu,{goal:3},{inferVacancy:true}).dock.origin,undefined);
  const other=makeView(tile('00000','03330','03030','03330','00000'));
  assert.equal(skeleton(other,{},menu),undefined);
  assert.equal(skeleton(other,{},menu,{},{inferVacancy:true}).dock.hue,3);
});
