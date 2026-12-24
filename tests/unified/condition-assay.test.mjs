import test from 'node:test';
import assert from 'node:assert/strict';
import { laws } from '../../scripts/unified/barrier-world.mjs';
import { contrast,explanation } from '../../scripts/unified/condition-assay.mjs';

test('a joint success counts once, while an interference remains visible',()=>{
  const samples=laws.flatMap((law,i)=>{
    const cases=[[0,0,0,1],[1,1,1,0],[0,0,1,1],[0,1,1,1]][i];
    return ['pairedaccess','probefeature','probecontext','conditionalprobe'].map((mode,j)=>({
      mode,index:0,law,won:cases[j],tests:[],context:0,indirect:0,cpuUs:1,ms:2,gestures:1,optimum:1,
      path:cases[j]?'exact':'miss',
    }));
  });
  const result=contrast(samples,[{}]);
  assert.deepEqual(result.detail.map(t=>t.interaction),[1,-1,0,-1]);
  assert.equal(result.reports.at(-1).joint,1);
  assert.equal(result.reports.at(-1).arms.at(-1).gains,3);
  assert.equal(result.reports.at(-1).arms.at(-1).losses,1);
  assert.throws(()=>contrast(samples.slice(1),[{}]));
});

test('a context cannot cite a future intervention even if the trajectory wins',()=>{
  const d={exchange:{inference:{method:'conditional-access',context:{negative:'a',intervention:'z'},
    complete:false}},receipt:{after:'b',subscribers:{}}};
  const packet={unified:{knowledge:{journal:[]},decisions:[d]}};
  assert.throws(()=>explanation(packet));
});
