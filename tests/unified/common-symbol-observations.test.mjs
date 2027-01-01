import test from 'node:test';
import assert from 'node:assert/strict';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {publicStudy} from '../../scripts/unified/symbol-survey.mjs';

const form=c=>({patch:{a:1,b:1,tokens:[1]},colors:[c]});
const sentence=(emphasis=true)=>({
  relation:'expression',places:Array.from({length:10},(_,i)=>[i,0]),
  forms:[form(1),form(2)],words:Array.from({length:10},(_,i)=>({
    box:[i,0,i,0],kind:i===3&&emphasis?2:i===7||i===3?3:1,
    symbols:[i===3||i===7?null:i%2]
  })),lines:[[0,1,2,3],[4,5,6,7]],axes:[0,0],links:[],focus:null
});
function paired(word){
  const x=sentence();
  x.words.length=x.places.length=6;
  x.words[3].symbols=[1];
  return {...x,axes:[0],lines:[],focus:{word,affected:[0]},links:[[0,1],[2,3]]};
}
const input={frame:[Array(10).fill(1)],menu:[1,2,3,4,6],remaining:20};
function goals(x){
  const g=agenda(input,[x,x]);
  return g.requests.map(t=>resolve(g.book,t).law);
}

test('open gaps remain competing if the rim does not distinguish them',()=>{
  const t=sentence();
  // A unique rim only makes sense when the other holes share a rim with the rest.
  t.words[7].kind=1;
  assert.deepEqual(goals(t).map(g=>g.missing),[[3]]);
  assert.deepEqual(goals(sentence(false)).map(g=>g.missing),[[3],[7]]);
  assert.deepEqual(goals(t)[0].external,[8,9]);
});
test('moving attention to a premise changes the question without supplying an answer',()=>{
  const end=goals(paired(5)),law=goals(paired(0));
  assert.deepEqual(end[0].missing,[5]);
  assert.deepEqual(law[0].missing,[0,1,2,3]);
  assert.equal(law[0].fixed,true);
  assert.deepEqual(end[0].free,law[0].free);
  for(const t of [...end,...law])assert(!('command'in t||'target'in t));
});
test('geometry does not accept solutions, invalid addresses or foreign observations',()=>{
  for(const corrupt of [
    x=>x.command=1,x=>x.id='label',x=>x.words[0].answer=1,x=>x.words[1].symbols=[2],
    x=>x.forms[0].patch.tokens=[28],x=>x.places[3]=[1,0],x=>x.links.push([0,3]),
    x=>x.focus.affected.push(20)
  ]){
    const x=paired(1);corrupt(x);
    assert.throws(()=>packet([x]));
  }
});
test('no historical answer or pointing command in the detached measurement graph',async()=>{
  const {receipt,observeMarks}=await detached('symbol-observations');
  assert.deepEqual(receipt['gsa/factors/notation.mjs'].parts,[[4,59],[89]]);
  assert.deepEqual(receipt['gsa/factors/ribbons.mjs'].parts,[[2,3],[5,12]]);
  assert(!Object.keys(receipt).some(p=>/missing|reconstruction|equations|phrases|synthesis/.test(p)));
  const t={...input,frame:Array.from({length:12},()=>Array(12).fill(2))};
  assert.equal(publicStudy(t,observeMarks,initialEffort()).lack,'no-arrangement');
  assert.equal(publicStudy(t,observeMarks,{...initialEffort(),edges:0}).lack,'sensor-budget');
});