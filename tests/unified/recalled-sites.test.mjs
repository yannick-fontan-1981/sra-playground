import test from 'node:test';
import assert from 'node:assert/strict';
import {traceable,RecalledSites} from '../../src/gsa/factors/recalled-sites.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Passage} from '../../src/gsa/factors/passage.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

test('a remembered object needs an observed basis and a live independent indicator',()=>{
  const q={area:[0,0,2,2]},t={bbox:[5,5,7,7]};
  const proof={refs:['past'],places:[[6,6,2]]};
  assert.equal(traceable({},t,q),undefined);
  assert.equal(traceable({remembered:()=>proof},t,q),undefined);
  const visible=x=>({remembered:u=>u===t?x:undefined});
  assert.equal(traceable(visible({refs:[],places:[]}),t,q),undefined);
  assert.equal(traceable(visible({refs:[undefined],places:[]}),t,q),undefined);
  assert.deepEqual(traceable(visible(proof),t,q),{refs:['past'],parts:1});
});
function board(x){
  const d=5;
  return scan(Array.from({length:7*d},(_,j)=>Array.from({length:9*d},(_,i)=>
    i<d||j<d||i>=8*d||j>=6*d?1:Math.floor(i/d)===x&&Math.floor(j/d)===3&&
      (i%d===j%d||i%d+j%d===d-1)?4:0)));
}
test('a projected map cannot invent a substitute actor or mutate the measured stream',()=>{
  const r=new Passage(),s=board(3);
  r.observe(board(1),board(2),4);r.observe(board(2),s,4);
  const view=r.read(s),model=new RecalledSites(),real={tracks:new Map()};
  const project=x=>Object.assign(board(x),{remembered:()=>undefined});
  assert.equal(model.read(s,view,project(4),real),undefined);
  assert.equal(model.counts.registered,0);
  assert.equal(model.read(s,view,project(3),real).view.actor.p.join(','),'3,3');
  assert.equal(real.tracks.size,0);
  assert.equal(model.counts.registered,1);
  model.reset();
  assert.equal(model.history.step,0);
  assert.equal(model.counts.registered,1);
});
test('only an actual terminal contact without credit refutes that attempt',()=>{
  const x=new RecalledSites();
  const test={proof:{recalled:{refs:['measured']},destination:'5,2'},rememberedId:'relation',terminal:true};
  x.observe({...test,terminal:false},false,true,'4,2');
  x.observe(test,false,false,'4,2');
  assert.equal(x.attempted.size,0);
  x.observe(test,false,true,'5,2');
  assert.ok(x.attempted.has('relation'));
  x.reset();
  x.observe(test,true,false,'5,2');
  assert.equal(x.attempted.size,0);
  assert.equal(x.counts.denied,1);
  assert.equal(x.counts.approach,1);
  assert.equal(x.counts.disconfirmed,1);
  assert.equal(x.counts.credited,1);
});
test('the forecast and directly attested controls do not alter the pilot by default',()=>{
  assert.deepEqual(['choiceprior','questionedarrival','recalledarrival','attestedarrival','recalledvisits'].map(s=>{
    const c=configuration('factored'+s);
    return [c.hideArrival,c.recalledSites,c.directRecall].map(Number).join('');
  }),['000','100','110','111','010']);
});
