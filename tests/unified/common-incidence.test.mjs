import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {laws} from '../../scripts/unified/redistribution-draw.mjs';
import {display,execute,advance,ceiling,shortest} from '../../scripts/unified/redistribution-world.mjs';
import {rotate,projectChange} from '../../src/gsa/knowledge/common/redistribution.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {observeMatrix} from '../../src/gsa/knowledge/common/incidence.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';

// Development examples only. No invocation of the generator before seal.
const {createCommon,receipt}=await detached('incidence');
const w={start:[1,2,3,0],goal:[1,2,0,3],locks:[0,1],groups:[[0,2],[0,3],[1,2],[1,3]],limit:6};
const a={across:true,colors:[0,3,6,8,12]};
const b={across:false,reversed:true,along:15,base:7,pitch:9,radius:3,order:[2,0,3,1],colors:[9,0,3,2,15]};
const menu=[6],measure=(t,skin)=>({frame:display(t,skin).frame,menu,remaining:t.limit});
function run(t,law,skin,settings={},on=createCommon(settings)){
  let state=t.start;
  const log=[];
  for(let remaining=t.limit;remaining;remaining--){
    const {frame}=display(t,skin,state);
    const v=on.consider({frame,menu,remaining});
    if(!v)return {log,lack:on.trace().proof.lack};
    const {command}=v,forecast=on.commit({command});
    assert.deepEqual(forecast.forecasts,v.proof.forecasts);
    const {op,next,credit,blocked}=execute(t,skin,law,state,command);
    const r=on.receive(credit?{credit}:{credit,frame:display(t,skin,next).frame,menu});
    assert(r.cost.branches<=32&&Object.values(r.cost.left).every(z=>z>=0));
    const hit=forecast.forecasts[0].possibilities.find(q=>q.terms.join()===law.join());
    if(hit)assert.deepEqual(hit.values,next.map(i=>skin.colors[i]));
    log.push({op,blocked,removed:r.reads[0].eliminated,credit});
    if(credit){
      assert.equal(r.reads[0].status,'unmeasured');
      return {log,won:true};
    }
    state=next;
  }
  return {log,lack:'time'};
}

test('sealed extension uses no mobile planner, specimen, exemplar or historical plan',()=>{
  assert(Object.keys(receipt).some(t=>t.endsWith('/service.mjs')));
  assert(!Object.keys(receipt).some(t=>/occupation|mobile\.|inherited|pledges|redistribution-world|learner\./.test(t)));
  assert.deepEqual(receipt['gsa/knowledge/common/means.mjs'].parts,[[3,6]]);
  assert.throws(()=>createCommon({terms:{answer:true}}));
  assert.throws(()=>createCommon({terms:{domain:['point','point']}}));
  assert.throws(()=>createCommon().consider({...measure(w,a),law:'point'}));
});

test('order, aspect, colour renaming and placement of the sample do not specify a mode',()=>{
  for(const skin of [a,b]){
    const v=createCommon().consider(measure(w,skin));
    assert.equal(v.proof.requests.length,9);
    assert(v.proof.requests.every(r=>r.test==='intermediate-service'));
    assert.equal(v.proof.forecasts[0].possibilities.length,9);
    assert.equal(v.proof.attempts[0].distances.filter(x=>x!=null).length,5);
    const x=observeMatrix(scan(display(w,skin).frame),{assess:()=>true});
    assert.deepEqual(x.values,w.start.map(i=>skin.colors[i]));
    assert.deepEqual(x.alternatives[0],w.goal.map(i=>skin.colors[i]));
    x.incidence.failures=[];x.incidence.live=laws(w.locks);
    assert.equal(packet([x,x]).length,1);
    assert.throws(()=>packet([{...x,incidence:{...x.incidence,solution:1}}]));
  }
});
test('unobservable rule cannot determine the opening or exceed the public bound',()=>{
  assert.equal(ceiling({...w,limit:3},laws(w.locks)).compatible,3);
  assert.equal(ceiling({...w,limit:4},laws(w.locks)).compatible,5);
  for(const skin of [a,b])for(let limit=1;limit<=6;limit++){
    const v={...w,limit};
    const paths=laws(w.locks).map(law=>run(v,law,skin));
    assert.equal(new Set(paths.map(t=>t.log[0]?.op)).size,1);
    assert(paths.filter(t=>t.won).length<=ceiling(v,laws(w.locks)).compatible);
  }
});
test('a switch of carrier and a temporary vacancy are separate falsifiable events',()=>{
  const law=['continuous','personal'];
  assert.equal(advance(w,law,w.start,1),w.start);
  assert.deepEqual(advance(w,law,w.start,0),[3,2,1,0]);
  assert.equal(advance(w,law,w.start,2),w.start);
  assert.deepEqual(advance(w,['point','personal'],w.start,1),[0,2,3,1]);
  const survivor=run(w,['point','personal'],a);
  assert(survivor.won&&survivor.log.some(t=>t.blocked&&t.removed.length));
  assert(!survivor.log.some(t=>t.removed?.includes('point/personal')));
  assert.equal(run(w,law,a).lack,'no-witness');
});
test('independent forward transitions and the projected inverse agree on longer cycles too',()=>{
  const world={...w,groups:[[0,1,3],[0,2,3],[0,1,2,3]]};
  for(const skin of [a,b]){
    const {touch,frame}=display(world,skin);
    const x=observeMatrix(scan(frame),{assess:()=>true});
    x.incidence.live=laws(world.locks);
    for(const [i,group]of world.groups.entries()){
      assert.deepEqual(rotate(rotate(world.start,group),group,true),world.start);
      const paths=projectChange(x,{d:6,p:touch[i][0]},false);
      assert.deepEqual(paths,projectChange(x,{d:6,p:touch[i][0]},true));
      for(const p of paths)assert.deepEqual(p.values,advance(world,p.terms,world.start,i).map(k=>skin.colors[k]));
    }
  }
});
test('a third-party contact supplies only evidence on its actual effect',()=>{
  const on=createCommon(),publicView=measure(w,a),{touch}=display(w,a);
  const choice=on.consider(publicView);
  const command={d:6,p:touch[0][0]};
  assert.notDeepEqual(choice.command,command);
  const dispatch=on.commit({command});
  assert.equal(dispatch.aligned,false);
  assert.deepEqual(dispatch.forecasts[0].at,command.p);
  const review=on.receive({credit:false,frame:publicView.frame,menu});
  assert.equal(review.reads[0].eliminated.length,6);
  assert.equal(review.continued,false);
  assert(review.reads[0].survive.every(t=>t.startsWith('personal/')));
  const following=on.consider({...publicView,remaining:5});
  assert.equal(following.proof.requests.length,3);
  assert.throws(()=>on.commit({command:{d:1}}));
  on.boundary();
  assert.deepEqual(on.consider(publicView).command,choice.command);
});
test('rejection removes the law only with an active deduction, not on credit or a new drawing',()=>{
  const law=['point','personal'];
  for(const settings of [{withdraw:['reasoning.deduction.contrapose']},{terms:{fixed:true}}])
    assert(!run(w,law,b,settings).log.some(t=>t.removed?.length));
  const h=createCommon(),cmd=h.consider(measure(w,a)).command;
  h.commit({command:cmd});
  const r=h.receive({credit:false,frame:display(w,b).frame,menu});
  assert.equal(r.reads[0].status,'unmeasured');
  assert.equal(r.reads[0].stop,'changed-or-unreadable-reference');
});
test('no study roll, cold direct control and full accounting on the fixed example',()=>{
  for(const law of laws(w.locks)){
    const result=run(w,law,a);
    assert.deepEqual(result,run(w,law,a,{direct:true}));
    assert.deepEqual(result,run(w,law,a,{terms:{recompute:true}}));
    assert.deepEqual(result,run(w,law,a,{reverseOptions:true,reverseSensors:true,invert:true,repeat:true}));
    assert.equal(!!result.won,shortest(w,law)!=null);
  }
});

test('examiner checks each fork on pixels and private laws affect only the response',async()=>{
  const {audit}=await import('../../scripts/unified/redistribution-study.mjs');
  const {trial,arms}=await import('../../scripts/unified/redistribution-trial.mjs');
  const rules=laws(w.locks),skins=[a,b],group={world:w,skins,bound:ceiling(w,rules)};
  for(const params of Object.values(arms)){
    const rows=skins.map(skin=>rules.map(law=>trial(createCommon,params,w,skin,law)));
    audit(group,rows);
  }
  const real=trial(createCommon,{},w,a,rules[0]);
  const corrupted=Array.from({length:2},()=>rules.map(()=>real));
  assert.throws(()=>audit(group,corrupted));
});
