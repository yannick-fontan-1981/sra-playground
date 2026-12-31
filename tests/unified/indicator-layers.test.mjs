import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {enclosed,innerRole} from '../../src/gsa/knowledge/atlas/address-space.mjs';
import {read,caseAt,lanes} from '../../scripts/unified/indicator-transfer.mjs';
import {arrangements} from '../../scripts/unified/indicator-layers.mjs';
import {play} from '../../scripts/unified/indicator-study.mjs';

const meter=options=>measure(initialEffort(),options);
function figure(gap=false){
  const rows=Array.from({length:24},()=>Array(24).fill(1));
  for(let i=0;i<=8;i++)rows[0][i]=rows[8][i]=rows[i][0]=rows[i][8]=3;
  if(gap)rows[4][0]=1;
  rows[5][3]=8;rows[5][9]=7;
  const scene=scan(rows);
  return {scene,contour:scene.label([0,0])};
}
test('an intact contour and an interrupted one at the same edge are distinguished',()=>{
  for(const direct of [false,true]){
    const {contour}=figure();
    assert(!contour.margin);
    assert.equal(enclosed(contour,[4,4],meter({direct})).area,49);
    assert(!enclosed(figure(true).contour,[4,4],meter({direct})));
    assert(!enclosed(contour,[0,4],meter({direct})));
    assert(!enclosed(contour,[4,4],measure({...initialEffort(),edges:1},{direct})));
    assert(!enclosed(contour,[4,4],meter({withdraw:['world.shapes.hollow']})));
  }
});

test('a repeated attribute outside the enclosed region cannot attest a second role',()=>{
  const {scene}=figure(),cell={p:[4,4],bbox:[0,0,10,10],base:1};
  for(const direct of [false,true]){
    assert.equal(innerRole(scene,cell,meter({direct}),8).token,8);
    assert(!innerRole(scene,cell,meter({direct}),7));
    assert(!innerRole(scene,cell,meter({direct}),3));
    assert(!innerRole(scene,{...cell,bbox:[1,1,9,9]},meter({direct}),8));
  }
});

test('all three exclusions are independently defeasible before any feedback',()=>{
  const data=read('docs/unified/evidence/U706b-transfer.json.gz');
  for(const [id,role,control]of [['rays-0','signal-on-control','noInterior'],
    ['rays-1','enclosed-at-edge','noEdge'],['leap-0','destination-on-control','noControl']]){
    const w=data.population.find(v=>v.id===id),options=arrangements(data,w,1);
    for(const cause of [0,1]){
      const m=caseAt(w,lanes(w)[0],1,cause);
      const base=play(m,options.original,true),r=play(m,options.use,true);
      const first=r.log[0].before.offer.binding.dual;
      assert(first.some(t=>t.role===role&&t.support.area>0));
      assert(r.credit&&r.peak<=32);
      assert.deepEqual(play(m,options.direct).commands,r.commands);
      for(const k of [control,'noProof'])assert.deepEqual(play(m,options[k]).commands,base.commands);
    }
  }
});
