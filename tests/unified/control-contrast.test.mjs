import test from 'node:test';
import assert from 'node:assert/strict';
import {channels,identifyControls} from '../../src/gsa/factors/control-contrast.mjs';
import {scan,unit} from '../../src/gsa/factors/scene.mjs';

const permutations=list=>!list.length?[[]]:list.flatMap(i=>permutations(list.filter(j=>j!==i)).map(p=>[i,...p]));
function picture(d,rotate=false,change=0,scale=1,palette=2,companion=0){
  const rows=Array.from({length:24},()=>Array(27).fill(0));
  const [dx,dy]=unit[d],x=(rotate?15:10)+4*dx,y=11+4*dy;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)
    if(!change||!d||!i||!j)rows[y+j][x+i]=palette;
  // This unrelated change always goes right, whatever the input.
  const z=1+Number(!!d);rows[3][z]=8;rows[4][z]=8;
  const [a,b]=unit[companion];rows[19+b][16+a]=9;
  return scan(rows.flatMap(r=>Array(scale).fill(r.flatMap(v=>Array(scale).fill(v)))));
}
const trial=(s,n,control)=>({control,effects:channels(s,n)});
test('All permutations retain their functional labels while a constant moving distractor has none',()=>{
  for(const [rot,change,scale,palette]of [[true,0,1,7],[false,1,1,6],[false,1,2,4]]){
    const q=(d)=>picture(d,rot,change,scale,palette);
    const s=q(0),effects=[1,2,3,4].map(d=>channels(s,q(d)));
    for(const p of permutations([1,2,3,4])){
      const answers=p.map((d,j)=>({control:j+1,effects:effects[d-1]}));
      const {direct,implied,constant}=identifyControls(answers.slice(0,3));
      assert.equal(direct.size,3);assert(constant>0);
      for(const [k,d]of direct)assert.equal(p[k-1],d);
      assert.deepEqual(implied,[4,p[3]]);
    }
  }
});
test('Opposed actors preserve ambiguity, and a missing response never implies a refusal',()=>{
  const s=picture(0);
  const a=trial(s,picture(1,false,0,1,2,2),1);
  const b=trial(s,picture(2,false,0,1,2,1),2);
  const q=identifyControls([a,b]);
  assert.equal(q.direct.size,0);assert.equal(q.ambiguous,2);
  assert.equal(identifyControls([a,{control:2,effects:new Map()}]).direct.size,0);
});
test('Inconsistent outcomes under one input invalidate its source',()=>{
  const s=picture(0);
  const q=identifyControls([trial(s,picture(1),1),trial(s,picture(2),1),trial(s,picture(3),3)]);
  assert.equal(q.direct.size,0);assert(q.unstable>0);
});
test('An extent can survive a changed silhouette and has no privileged relation to the background',()=>{
  const s=picture(0);
  const trials=[trial(s,picture(3,false,1),2),trial(s,picture(4,false,1),3)];
  assert.equal(identifyControls(trials,['shape']).direct.size,0);
  assert.deepEqual([...identifyControls(trials,['extent']).direct],[[2,3],[3,4]]);
  const none=channels(s,picture(2,false,1,2));
  assert.equal(none.size,0);
  assert(trials.every(t=>!t.effects.has('mass/0')&&!t.effects.has('extent/0')));
});
