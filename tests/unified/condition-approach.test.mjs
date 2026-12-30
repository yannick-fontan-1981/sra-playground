import test from 'node:test';
import assert from 'node:assert/strict';
import {answerCondition,approachCondition,frameCondition} from '../../src/gsa/factors/condition-approach.mjs';
import {CoupledOperations} from '../../src/gsa/factors/role-ensemble.mjs';
import {indexWorld,transition,wins} from '../../src/gsa/factors/processes.mjs';

function scene(actual=false){
  const count=7;
  const gates=actual?[{i:3,key:7,dir:4,open:true}]:[];
  return indexWorld({base:{turn:0,agents:[0],crates:[3],threats:[],mirrors:[],bridges:[]},
    w:count,h:1,tones:[2],count,sites:[3],water:Array(count).fill(0),wall:Array(count).fill(0),
    conditions:[{plates:[1],hue:7,linked:gates.slice()}],
    gates,reflectors:[],signal:8,floor:0,step:[0,0,0,-1,1].map((d,i)=>
      Array.from({length:count},(_,j)=>i<3||j+d<0||j+d>=count?-1:j+d))});
}
function player(seek){
  const x=new CoupledOperations(undefined,{seek,noProbe:true});
  x.start(scene());
  x.model.live[0]=x.model.live[0].slice(0,1);
  x.model.read=n=>n;
  return x;
}
const menu=[1,2,3,4];
function simulate(seek){
  const x=player(seek);
  const g=scene(true);
  g.conditions[0].op='all';g.gates[0].reversed=true;
  const rows=[];
  let state=g.base;
  for(let i=0;i<4;i++){
    const choice=x.propose({},menu,4-i);
    if(!choice)break;
    const c=choice.command,q=x.prepare(c,i);
    const next=transition(g,state,c.d,[{}])??state;
    const credit=wins(g,next);
    const tile={i:3,corner:8,center:i===0?7:0,ends:[7,7,0,7]};
    const observation={state:next,map:{cells:[,,,tile]},unclaimed:[tile]};
    const result=x.observe(state,observation,c,credit,choice);
    rows.push({op:c.d,q,result,credit,reason:choice.proof.investigation});
    if(credit)break;
    state=next;
  }
  return {rows,x};
}

test('With no plan, a conditional intervention can enable a new route through a blocked place',()=>{
  assert.equal(simulate().rows.length,0);
  const {rows,x}=simulate('receiver');
  assert.deepEqual(rows.map(t=>t.op),[4,4,4]);
  assert.equal(rows[0].reason,'condition');
  assert.equal(rows[0].q.condition.distinct,3);
  assert.equal(rows[0].result.ok,false);
  assert.deepEqual(rows[0].result.condition,{changed:[0],matching:1,depth:1,exposed:1,nominal:false});
  assert.equal(rows[1].reason,undefined);
  assert.equal(rows[2].credit,true);
  assert.equal(x.stats.openedGoal,1);
  assert.equal(x.stats.onPlan,1);
  assert.equal(x.stats.recovered,1);
  assert.equal(x.stats.propagated,0);
  assert.equal(x.stats.performed,2);
  assert.equal(x.stats.seeking,1);
  assert.equal(x.asked.size,0);
  const ordinary=simulate('change');
  assert.deepEqual(ordinary.rows.map(t=>t.op),rows.map(t=>t.op));
  assert.equal(ordinary.x.stats.recovered,0);
  assert.equal(ordinary.x.stats.imagined,0);
});
test('A missing return, a command mismatch or a mere preparation cannot certify a test',()=>{
  const x=player('receiver'),m=x.model;
  const q=m.forecast(m.state,4);
  const f=frameCondition(m,x.asked,'receiver',q,0);
  assert.equal(f.public.trials,0);
  assert(f.public.limited);
  assert.equal(answerCondition(f,undefined,x.asked),undefined);
  const blocked=answerCondition(f,{state:m.state},x.asked);
  assert.deepEqual(blocked.changed,[]);
  assert.equal(x.asked.size,0);
  const proposal=x.propose({},menu,4);
  x.prepare(proposal.command,0);
  const r=x.observe({},undefined,{d:3},false,proposal);
  assert.equal(r.ok,false);
  assert.equal(x.stats.mismatch,1);
  assert.equal(x.stats.performed,0);
  assert.equal(x.model,undefined);
});
test('The experiment reserves a real command, excludes already attempted roots and obeys search bounds',()=>{
  const x=player('receiver'),m=x.model;
  const options={menu,left:1,actions:()=>[4],budget:x.budget};
  assert.equal(approachCondition(m,x.asked,'change',options),undefined);
  options.left=2;
  const yes=approachCondition(m,x.asked,'change',options);
  assert.deepEqual(yes.plan.path,[4]);
  assert.equal(x.asked.size,0);
  assert.equal(approachCondition(m,x.asked,'change',{...options,avoid:new Set([4])}).plan,undefined);
  for(const k of ['walks','search','branches']){
    const budget={...options.budget,[k]:0};
    assert.equal(approachCondition(m,x.asked,'change',{...options,budget}),undefined);
  }
  const f=frameCondition(m,x.asked,'change',m.forecast(m.state,4),10);
  const step={state:{...m.state,agents:[1]}};
  assert.deepEqual(answerCondition(f,step,x.asked).changed,[0]);
  assert.equal(approachCondition(m,x.asked,'change',options),undefined);
});

import {read} from '../../scripts/unified/harness.mjs';
import {checkExposure,probeRecord} from '../../scripts/unified/condition-interventions.mjs';

test('Autonomous reconstruction, an unused forecast and a premature experiment are distinct controls',()=>{
  const group=read('docs/unified/evidence/U613d-isolated.json.gz');
  const {outcomes,total,passiveAgreement}=checkExposure(group);
  assert.equal(total,6353);
  assert.equal(passiveAgreement,true);
  assert.deepEqual(outcomes.map(x=>x.won),[23,24,24,25,24,16]);
  assert.deepEqual(outcomes.map(x=>x.finished),[0,1,1,1,1,1]);
  assert.equal(outcomes[3].lostLevels,0);
  assert.equal(outcomes[3].wonLevels,2);
  assert.equal(outcomes[3].paid,10);
  assert.equal(outcomes[3].recovered,5);
  assert.equal(outcomes[3].resumed,2);
  assert.equal(outcomes[3].finishes,2);
  assert.equal(outcomes[5].lostLevels,9);
  const [a,,b,c]=group.summaries;
  const extra=c.records.flatMap((row,i)=>{
    if(row.won===a.records[i].won)return [];
    const trials=probeRecord(row).filter(t=>t.won&&t.exposed&&t.purposeful);
    assert.equal(trials.length,1);
    assert(trials[0].recovered);
    return [[trials[0].depth,trials[0].after,row.won-b.records[i].won]];
  });
  assert.deepEqual(extra,[[2,71,0],[1,29,1]]);
  const row=c.records.find(t=>t.stats.recovered);
  row.stats.recovered++;
  assert.throws(()=>probeRecord(row));
});
