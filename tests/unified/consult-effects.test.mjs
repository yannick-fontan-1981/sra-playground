import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {connections,contrast,compareEffects,preferAlternative} from '../../src/gsa/factors/consult-effects.mjs';
import {indexWorld} from '../../src/gsa/factors/processes.mjs';

test('A cross reading must preserve the pairs separated by the current experiment',()=>{
  assert.deepEqual(contrast(['a','a','b'],['x','z','y']),{extra:1,lost:0,retained:2});
  assert.deepEqual(contrast([0,0,1],[1,0,0]),{extra:1,lost:1,retained:1});
  assert.throws(()=>contrast([1],[]));
});
test('A return policy can depend on the effect, never on an unobservable index',()=>{
  const branch={signal:'station',start:'before',goal:'goal',next:'away'};
  const move=(i,d)=>({key:i+1===d?'goal':'other'});
  assert.equal(connections([branch,branch],[1,2],move).status,'open');
  const disjoint=connections([branch,{...branch,signal:'elsewhere'}],[1,2],move);
  assert.equal(disjoint.status,'connected');
  assert.deepEqual(disjoint.replies.map(x=>x.d),[1,2]);
  assert.equal(disjoint.extra,1);
  assert.equal(connections([branch],[1],()=>undefined).status,'limited');
  assert.equal(connections([branch],[1],()=>({key:'before'})).extra,2);
});
function example(){
  const count=8;
  const g=indexWorld({base:{turn:0,agents:[2],crates:[3],threats:[],mirrors:[],bridges:[]},
    w:count,h:1,tones:[1],count,sites:[7],water:Array(count).fill(0),wall:Array(count).fill(0),
    conditions:[],gates:[],reflectors:[],step:[0,0,0,-1,1].map((d,i)=>
      Array.from({length:count},(_,j)=>i<3||j+d<0||j+d>=count?-1:j+d))});
  const push={from:[1,0],to:[2,0],translation:true};
  return {ordinary:{command:{d:3},proof:{remaining:3}},candidate:{command:{d:4}},
    menu:[1,2,3,4],remaining:7,model:{g,state:g.base,live:[[{},push]]}};
}
test('Only alternative movements pay the extra simulations and the limit never warrants a choice',()=>{
  const x=example(),before=structuredClone(x.model.state);
  assert.deepEqual(compareEffects({...x,limit:2}),{status:'limited',cost:0});
  assert.equal(compareEffects({...x,candidate:x.ordinary}).cost,0);
  assert.equal(compareEffects({...x,candidate:undefined}).status,'no offer');
  const r=compareEffects(x);
  assert.equal(r.extra,1);
  assert.equal(r.status,'no verified return');
  assert(!preferAlternative(r));
  assert(preferAlternative(r,{unprotected:true}));
  assert.equal(compareEffects({...x,limit:4}).status,'limited');
  assert(!preferAlternative(compareEffects({...x,limit:4}),{unprotected:true}));
  assert.deepEqual(x.model.state,before);
  assert.throws(()=>compareEffects({...x,limit:33}));
});
test('Terminal agreement and substitutions remain separate from a discretionary contrast',()=>{
  const x=example();
  assert.equal(compareEffects({...x,ordinary:{...x.ordinary,terminal:true}}).status,'preserve completion');
  assert(preferAlternative(compareEffects({...x,ordinary:undefined}),{passive:true}));
  assert(!preferAlternative({status:'refining detour'},{passive:true}));
  assert(!preferAlternative({status:'short of time'},{unprotected:true}));
  assert(preferAlternative({status:'refining detour'}));
});

test('On the disclosed departures no disagreement refines the incumbent partition',()=>{
  const data=read('docs/unified/evidence/U631a-exchange.json.gz');
  const prior=read('docs/unified/evidence/U629a-pair.json.gz');
  assert.equal(data.checked,4278);
  assert.equal(data.knowledgeRelease,prior.knowledgeRelease);
  for(const r of data.records){
    const before=prior.records.find(t=>t.code===r.code).vacant;
    for(const k of Object.keys(data.total))assert.equal(r[k].hash,before.hash);
  }
  for(const t of Object.values(data.total)){
    assert.deepEqual([t.won,t.steps,t.disagreements,t.interventions,t.projections,t.peak],[30,1426,12,0,30,10]);
  }
  const q=data.records.flatMap(t=>t.joint.conflicts);
  assert.equal(q.filter(x=>x.comparison.status==='outside').length,1);
  assert.equal(q.filter(x=>x.comparison.laws===1).length,10);
  assert.equal(q.filter(x=>x.comparison.laws>1).length,1);
  assert.equal(q.filter(x=>x.intent==='complete'&&x.phase==='approach').length,6);
  assert.equal(q.filter(x=>x.distinct).length,3);
});
