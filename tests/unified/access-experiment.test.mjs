import test from 'node:test';
import assert from 'node:assert/strict';
import {AccessArbiter} from '../../src/gsa/factors/access-arbiter.mjs';
import {duty,futureFor,resolveAccess} from '../../src/gsa/factors/access-future.mjs';
import {sight} from '../../src/gsa/factors/access-facts.mjs';
import {projection} from '../../src/gsa/factors/role-dynamics.mjs';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {AccessWindows} from '../../src/gsa/knowledge/atlas/access-window.mjs';
import {read} from '../../scripts/unified/harness.mjs';

function example(menu=[4,6],tweaks={}){
  // Two participants. One is standing on a contact. Moving it to
  // the right closes a passage. The other could enter in two commands.
  const cells=Array.from({length:6},(_,i)=>({source:[i%3,Math.floor(i/3)],center:0}));
  const gate={i:1,reversed:false};
  const condition={op:'all',plates:[3],linked:[gate]};
  gate.condition=condition;
  const g={cells,barrier:[,gate],conditions:[condition],wall:[],water:[],tones:[1,2],sites:[2,5],
    floor:0,m:{cells,hit:([x,y])=>cells[x+3*y]},step:[,,,[-1,0,1,-1,3,4],[1,2,-1,4,5,-1]]};
  const s={turn:1,agents:[0,3],crates:[],mirrors:[],bridges:[],threats:[]};
  const m={g,state:s,version:1,live:[[{ }],[{ }]]};
  const forecast=op=>({op,source:identify(s),version:1,indices:[0],projections:[projection(g,s,op,{})]});
  const ordinary={command:{d:4},forecast:forecast(4)},command={d:6,p:[0,0]};
  const expected={forecast:forecast(-1)};
  const r=expected.forecast.projections[0].state;
  const states=[r,{...r,agents:[1,3]},{...r,agents:[2,3]}];
  const windows=new AccessWindows();
  const access=windows.before(m,0,command,expected,states,1);
  const x=access.items[0];
  const candidate={command,proof:{access,cost:{branches:1}}};
  const input={candidate,ordinary,menu,at:0,remaining:6};
  const base={offered:ordinary,model:m,budget:{branches:200}};
  const cost={branches:0,transitions:0};
  const project=()=>futureFor(base,x,input,cost,12);
  const view=new AccessArbiter({nominate:true,...tweaks});
  const compare=()=>view.before(input,addresses=>sight(m,g.m,addresses,ordinary),
    (x,q,c,l)=>futureFor(base,x,q,c,l));
  return {x,input,project,view,compare,base,cost,expected,windows};
}

test('A reachable passage with an irreplaceable contact changes a real choice and predicts the reply',()=>{
  const {compare,view,input,x,windows,expected,base}=example();
  const r=compare();
  assert.equal(r.rows[0].conclusion,'maintain');
  assert.equal(r.prefer,true);
  assert.equal(r.cost.transitions,3);
  const {command}=input.candidate;
  view.commit(command);
  windows.commit(command,expected,true);
  base.model.state=expected.forecast.projections[0].state;
  const reply=windows.after(base.model,{readable:true,map:base.model.g.m});
  assert.equal(reply.items[0].id,x.id);
  assert.equal(view.receive(reply,false)[0].verdict,'confirmed');
  assert.equal(base.model.state.turn,0);
  assert.equal(base.budget.branches,197);
});

test('A possible reopening, a completed goal, and an incomplete search each withhold intervention',()=>{
  const alternate=example([3,4,6]);
  assert.equal(alternate.project().repair,'possible');
  assert.equal(alternate.compare().prefer,false);
  const goal=example();
  goal.base.model.g.sites=[0,4];
  assert.equal(goal.compare().rows[0].conclusion,'independent completion');
  const cut=example();
  cut.base.budget.branches=1;
  const r=cut.compare();
  assert.equal(r.rows[0].future.repair,'limit');assert.equal(r.prefer,false);
  assert.equal(cut.base.budget.branches,0);
  const old=example();
  old.base.model.version++;
  assert.equal(old.project(),undefined);
});

test('The authority switch preserves the finding, reversal and lack of evidence never trigger it',()=>{
  for(const key of ['noFacts','noObligation']){
    const r=example(undefined,{[key]:true}).compare();
    assert(!r.nomination&&!r.prefer);
  }
  const held=example(undefined,{nominate:false}).compare();
  assert.equal(held.nomination,true);
  assert.equal(held.prefer,false);
  const {x,input,project}=example();
  const f=project(),decision=(patch={},future=f)=>resolveAccess({...x,...patch},input,future);
  assert.equal(duty({...x,visited:true},0),'await exit');
  assert.equal(duty({...x,origin:x.via},0),'await exit');
  assert.equal(duty(x,3),'expired');
  assert.equal(decision({entry:0}).reason,'late entry');
  assert.equal(decision({supports:[]}).proposed,false);
  assert.equal(decision({contradictions:['lost']}).proposed,false);
  assert.equal(decision({predictions:[{...x.predictions[0],coverage:'partial'}]}).proposed,false);
  assert.equal(decision({predictions:[{...x.predictions[0],position:x.beyond}]}).reason,'contrary forecast');
  assert.equal(decision({state:'establish',open:false}).reason,'establish');
  const replace={...f.candidate[0],holders:[{point:[0,1],role:-1,load:true}]};
  assert.equal(decision({},{...f,candidate:[replace]}).reason,'replace');
  const via={...x.predictions[0],position:x.via,progress:'via'};
  assert.equal(decision({entry:0,predictions:[via]},{...f,candidate:[via]}).reason,'enter');
  assert.equal(decision({},{...f,ordinary:[{...f.ordinary[0],progress:'beyond'}]}).proposed,false);
  assert.equal(decision({},{...f,ordinary:[f.ordinary[0],{...f.ordinary[0],open:true}]}).proposed,false);
});

test('Only a dated matching observation can support the conditional prediction',()=>{
  for(const [at,pos,credit,expected]of [[0,[0,0],true,'unmeasured'],[1,[0,0],false,'unmeasured'],
    [0,[2,0],false,'refuted'],[0,[0,0],false,'confirmed']]){
    const {compare,view,input,x}=example();
    compare();view.commit(input.candidate.command);
    const items=[{id:x.id,position:pos,open:true,status:'pending'}];
    assert.equal(view.receive({version:1,at,items},credit)[0].verdict,expected);
  }
});

test('Both archived comparisons distinguish conflicts and interventions on the same openings',()=>{
  for(const [tag,count,levels,moves]of [['C5a',12,40,1845],['C5b',25,14,605]]){
    const {arms,pairs}=read('docs/unified/evidence/'+tag+'-access.json.gz');
    assert.deepEqual(pairs[0].changes,[]);
    for(const arm of arms){
      assert.equal(arm.rows.length,10);
      assert.equal(arm.won,levels);
      assert.equal(arm.steps,moves);
      assert.equal(arm.rows.reduce((n,t)=>n+t.different,0),count);
      assert(arm.rows.every(t=>t.maxBranches<=32&&t.shifts===0&&t.decisions.length===t.replay));
    }
  }
});
