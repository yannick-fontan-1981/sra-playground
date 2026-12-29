import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Passage,proposal,answer,localCues} from '../../src/gsa/factors/passage.mjs';
import {Receptions,train,concepts,validatePrior,outcome} from '../../src/gsa/factors/receptions.mjs';
import {evaluate} from '../../scripts/unified/score-receptions.mjs';

function board(x,y,d=5,paints=[0,1,3],duplicate=false,other=false){
  const [floor,wall,tone]=paints;
  const rows=Array.from({length:d*7},(_,j)=>Array.from({length:d*7},(_,i)=>
    i<d||j<d||i>=6*d||j>=6*d?wall:floor));
  for(let j=0;j<d;j++)for(let i=0;i<d;i++){
    if(i===j||i+j===d-1){
      rows[y*d+j][x*d+i]=tone;
      if(duplicate)rows[d+j][d+i]=tone;
    }
  }
  if(other)rows[5*d][5*d]=tone;
  return scan(rows);
}
function moving(paints){
  const path=[board(1,3,5,paints),board(2,3,5,paints),board(3,3,5,paints)];
  const p=new Passage();
  p.observe(path[0],path[1],4);
  assert.equal(p.read(path[1]),undefined);
  p.observe(path[1],path[2],4);
  const current=p.read(path[2]);
  assert(current);return {p,current};
}
test('a mobile can be interrogated before a destination is named, without depending on a palette',()=>{
  const left=moving(),right=moving([8,6,4]);
  const options=({p,current})=>[1,2,3,4].map(d=>proposal(current,d,p));
  assert.deepEqual(options(left),options(right));
  const mark=(row,cue)=>!!(row.local&1<<localCues.indexOf(cue));
  const [,down,back,forward]=options(left);
  assert(mark(back,'retreat')&&!mark(forward,'retreat'));
  assert(mark(forward,'parallel')&&mark(down,'turn'));
  assert(mark(back,'substrate')&&!mark(forward,'onPath'));
  left.p.reset();
  assert.equal(left.p.read(board(3,3)),undefined);
});
test('an invisible consequence or an ambiguous occupant cannot certify displacement',()=>{
  const {current}=moving();
  assert.equal(answer(current,4,board(3,3)).kind,'stays');
  assert.equal(answer(current,4,board(4,3)).kind,'moves');
  assert.equal(answer(current,4,board(3,2)).kind,'elsewhere');
  assert.equal(answer(current,4,board(3,2,5,undefined,true)).kind,'absent');
  assert.equal(answer(current,4,board(4,3,5,undefined,false,true)).effects,1);
  assert.equal(answer(current,4,undefined).kind,'missing');
  assert.equal(answer(current,4,undefined,true).kind,'credit');
  assert.equal(outcome({kind:'credit'},'advance'),undefined);
  assert.equal(outcome({kind:'absent'},'remote'),undefined);
});
test('only the matching subset of a parent is refined on conflicting evidence',()=>{
  const env=new Receptions();
  const ask=local=>env.forecast({site:2,local},'advance');
  assert.equal(ask(0).combined,.5);
  for(const local of [1,3,5,2,6,8])env.observe({site:2,local,kind:local%2?'moves':'stays'});
  const q=ask(7);
  assert.equal(q.answer.by,'child');
  assert(q.combined>.5);
  assert.equal(ask(5).answer.by,'joint');
  assert(ask(4).combined<.5);
  env.reset();assert.equal(ask(4).combined,.5);
});
test('training needs independent positive and negative witnesses and exports only recognised predicates',()=>{
  const sample=concepts([{choices:[{site:4,local:1,kind:'moves'},{site:2,local:2,kind:'stays'}]}]);
  const single=train([sample]),both=validatePrior(train([sample,sample]));
  assert.equal(single.advance.site.test,undefined);
  assert(new Receptions(both).forecast({site:4,local:1},'advance').mean>.5);
  both.advance.site.key='invalid';assert.throws(()=>validatePrior(both));
});
test('only the realised command updates the next decision, an encounter cannot predict its own answer',()=>{
  const p={site:1,local:2,d:1},q={site:2,local:1,d:2};
  const choices=[{...p,kind:'moves'},{...q,kind:'stays'}];
  const first=evaluate([{origins:[{choices}]}]);
  assert.equal(first.learned.advance.hits,6);
  const repeated=evaluate([{origins:[{choices},{choices}]}]);
  assert.equal(repeated.learned.advance.hits,18);
  const cold=evaluate([{origins:[{choices}]},{origins:[{choices}]}]);
  assert.equal(cold.learned.advance.hits,12);
  assert.equal(repeated.learned.advance.right,1);
});
