import assert from 'node:assert/strict';
import {test} from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {sampleWindow} from '../../src/gsa/factors/aperture.mjs';
import {consistent,calibration,homeward} from '../../src/gsa/factors/visible-windows.mjs';

test('read the full registered support regardless of the value predicted by the planner',()=>{
  const rows=(mask,ink)=>scan(Array.from({length:15},(_,i)=>Array.from({length:18},(_,j)=>{
    const x=Math.floor(j/2)-1,y=Math.floor(i/2)-1;
    return x>=0&&y>=0&&x<3&&y<3&&mask[y*3+x]==='1'?ink:0;
  })));
  const window={a:3,b:3,p:[4,4],bbox:[2,2,7,7],scale:2};
  const s=rows('110110000',7),n=rows('110110001',8);
  const t=sampleWindow(s,window,0);
  const [value]=consistent(n,t,calibration(s,t));
  assert.equal(value.mass,5);
  assert.equal(value.tokens.at(-1),8);
  assert.equal(value.identity,sampleWindow(n,t,0).identity);
  assert.notEqual(value.identity,t.identity);
});
test('a projected return includes the planned departure, the current budget and each intermediate cost',()=>{
  const v={first:[1,0],command:4,menu:[3,4],position:t=>t,
    signature:t=>String(t),remaining:3,step:([x,y],d)=>({state:[x+(d===3?-1:1),y]})};
  const seen=new Map([['-1,0','a']]);
  const path=homeward(v,seen);
  assert.equal(path.proof,'a');
  assert.deepEqual(path.commands,[4,3,3]);
  assert.deepEqual(path.path,[[1,0],[0,0],[-1,0]]);
  assert.equal(homeward({...v,remaining:2},seen).status,'no witness');
  assert.equal(homeward(v,seen,1).status,'limit');
  assert.equal(homeward(v,new Map()),undefined);
});
test('removing only window measurement recovers the earlier policy',()=>{
  assert.deepEqual(configuration('factoredwindowswithoutactivewindows'),configuration('factoredversions'));
  assert.deepEqual(configuration('factoredwindowswithoutrevisionhistory'),configuration('factoredexclusions'));
});
test('a reset coinciding with a vantage is not a route for preserving an acquisition',()=>{
  const first={x:0,amount:1};
  const v={first,command:1,menu:[1,2],position:t=>[t.x,0],signature:t=>t.x+'/'+t.amount,
    remaining:4,step:({x,amount},d)=>{
      if(!amount)return;
      if(x===0&&d===2)return {state:{x:2,amount:3},deposit:true};
      if(d===1)return {state:{x:1,amount:amount-1}};
    }};
  const seen=new Map([['1,0','source']]);
  assert.deepEqual(homeward(v,seen).commands,[1,1]);
  assert.deepEqual(homeward({...v,margin:true},seen).commands,[1,2,1]);
  assert.equal(homeward({...v,margin:true,menu:[1]},seen).status,'no witness');
  assert.deepEqual(configuration('factoredsafeviewswithoutviewmargin'),configuration('factoredwindows'));
});