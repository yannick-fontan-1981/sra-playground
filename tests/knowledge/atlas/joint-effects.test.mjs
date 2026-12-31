import assert from 'node:assert/strict';
import test from 'node:test';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {reasoning} from '../../../src/gsa/knowledge/atlas/function-relations.mjs';
import {jointProvision,compositeReading,readComposite} from '../../../src/gsa/knowledge/atlas/joint-effects.mjs';
import {readMeasurement} from '../../../src/gsa/knowledge/atlas/project-relevance.mjs';

const book=compileAtlas();
const q=()=>reasoning(account(book));
const direct=()=>reasoning(directAccount({limit:32}));
const families=[[[0,0,0]],[[1,0,0],[0,1,0],[0,0,1]]];
const bounds=()=>({tests:128});
const contrasts=[{i:0,j:1}];

test('The same cover can satisfy several duties in the same slot and refuse an unavailable substitute',()=>{
  const req=(slot,providers)=>({slot,providers});
  const both=[req(3,[1,2]),req(3,[2,3])];
  assert.deepEqual(jointProvision(q(),both,'spatial'),[2]);
  assert.deepEqual(jointProvision(direct(),both,'temporal'),[2]);
  assert.equal(jointProvision(q(),[...both,req(4,[2])],'collision'),undefined);
  assert.equal(jointProvision(q(),[...both,req(3,[])],'not offered'),undefined);
  const plain=reasoning(account(book),{detach:['samePlacement']});
  assert.equal(jointProvision(plain,both,'withdrawal'),undefined);
  assert.equal(plain.events[0].status,'unretrieved');
});

test('An ambiguous position, trail and advance jointly distinguish two causes of the same action',()=>{
  const a=compositeReading(q(),families,contrasts,bounds());
  assert.deepEqual(a,compositeReading(direct(),families,contrasts,bounds()));
  assert.deepEqual(a.chosen,[0,1,2]);
  assert.equal(a.missing,2);
  for(const k of a.chosen){
    const r=compositeReading(q(),families,contrasts,bounds(),{exclude:[k]});
    assert(!r.chosen);
  }
  assert(!compositeReading(q(),families,contrasts,bounds(),{single:true}).chosen);
  const control=reasoning(account(book,{withdraw:['reasoning.constraints.hitting']}));
  assert(!compositeReading(control,families,contrasts,bounds()).chosen);
  assert.equal(control.events[0].status,'declined');
});

test('Keep the correlation within a realization instead of assuming all cross-products',()=>{
  const r=compositeReading(q(),[[[0,0],[1,1]],[[0,1],[1,0]]],contrasts,bounds());
  assert.deepEqual(r.chosen,[0,1]);
  assert.deepEqual(readMeasurement(r.readings,'[0,0]'),[0]);
  assert.deepEqual(readMeasurement(r.readings,'[1,0]'),[1]);
  assert.equal(readMeasurement(r.readings,'[3,0]'),undefined);
  assert.equal(compositeReading(q(),[[[1,1]],[[1,1]]],contrasts,bounds()).status,'indistinguishable');
  assert.equal(compositeReading(q(),[[[1,1]],[[0,1]]],contrasts,bounds()).status,'already distinguished');
  assert.equal(compositeReading(q(),families,contrasts,{tests:1}).status,'limited');
});

test('A missing reading does not give negative evidence, independent of symbol or position',()=>{
  for(const mark of [1,5,8,11])for(const at of [1,7,13]){
    const fields=[{kind:'position'},{kind:'trace',at,mark}];
    const image=[];
    assert.equal(readComposite(fields,3,image),undefined);
    image[at]={center:mark};
    assert.equal(readComposite(fields,3,image),'[3,true]');
    image[at].center=mark+2;
    assert.equal(readComposite(fields,3,image),'[3,false]');
    assert.equal(readComposite(fields,undefined,image),undefined);
    assert.equal(readComposite([{kind:'unknown'}],3,image),undefined);
  }
});
