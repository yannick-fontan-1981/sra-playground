import assert from 'node:assert/strict';
import test from 'node:test';
import {chapter} from '../../../src/gsa/knowledge/atlas/contracts.mjs';
import {audit} from '../../../scripts/knowledge/atlas/distinguish.mjs';
import {readAtlas} from '../../../scripts/knowledge/atlas/files.mjs';

test('check every example, influence of each argument, and separate comparable kernels',async()=>{
  const {forms,probes}=await readAtlas();
  assert(forms.length>0);
  const data=audit(forms,probes);
  assert.deepEqual(data.faults,[]);
  assert.deepEqual(data.flags,[]);
  assert.deepEqual(data.untested,[]);
});

test('reject renaming, thresholds, permuted inputs, dead parameters and reverse labels',()=>{
  const items=[
    ['first',(a,b)=>a<b,[[1,2,true],[3,1,false]]],
    ['second',(u,v)=>v>u,[[2,3,true]]],
    ['third',(m,n)=>m>n,[[2,1,true]]],
    ['opposite',(a,b)=>a>=b,[[1,2,false]]],
    ['threshold',(a,b)=>a+b<3,[[2,1,false]]],
    ['other',(a,b)=>a+b<4,[[3,1,false]]],
    ['unused',(a,b)=>a===0,[[0,1,true]]]
  ];
  const forms=chapter('reasoning','negative','Tests adverses',
    items.map(([slug,kernel])=>[slug,'x:n y:n','output:b','Test ?',kernel,'Contraster','x Examiner']));
  const {flags,untested}=audit(forms,new Map(forms.map((f,i)=>[f.id,items[i][2]])));
  const has=(name,issue)=>flags.some(t=>t.a.endsWith(name)&&t.issue===issue);
  assert(has('second','unseparated'));
  assert(has('third','unseparated'));
  assert(has('opposite','possible complement'));
  assert(has('other','anonymized structure'));
  assert(untested.includes('reasoning.negative.unused y'));
});
