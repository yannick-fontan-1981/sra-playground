import {strict as assert} from 'node:assert';
import test from 'node:test';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {alignPopulation,enclose} from '../../../src/gsa/knowledge/atlas/relational-binding.mjs';

const book=compileAtlas(),ledger=()=>account(book,{limit:20});
const objects=positions=>positions.map(p=>({p,shape:'same'}));
const reserve=()=>({checks:2048});
test('Preserving an arrangement can outweigh proximity. A tie is kept as a tie',()=>{
  const a=objects([[2,1],[6,9],[7,3]]),b=objects([[17,3],[16,9],[12,1]]);
  const q=ledger();
  const z=alignPopulation(a,[...b,...objects([[3,1],[6,8]])],q,reserve());
  assert.deepEqual(z.shift,[10,0]);
  assert.deepEqual(q.records[0].used,['reasoning.constraints.inject']);
  const twin=alignPopulation(a,[...b,...objects([[12,6],[16,14],[17,8]])],ledger(),reserve());
  assert.equal(twin.lack,'ambiguous-population');
  assert.equal(alignPopulation(a,b,ledger(),{checks:1}),undefined);
});
test('The missing stroke is inferred under repetition and never written on the observation',()=>{
  const mask=[];
  for(let x=0;x<7;x++)for(let y=0;y<7;y++)
    if((!x||!y||x===6||y===6)&&(x!==3||y!==6))mask.push([x,y]);
  const f={mask,repeats:2},copy=structuredClone(mask);
  assert.deepEqual(enclose(f,ledger(),reserve()),[[3,6]]);
  assert.deepEqual(mask,copy);
  assert.equal(enclose({...f,repeats:1},ledger(),reserve()),undefined);
});
