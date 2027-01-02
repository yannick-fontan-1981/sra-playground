import {test} from 'node:test';
import assert from 'node:assert/strict';
import {derive,output} from '../../scripts/unified/transmission/revival-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/revival.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {asset,compare} from '../../scripts/unified/relational/concurrent-demand.mjs';
import {RoleDynamics} from '../../src/gsa/factors/role-dynamics.mjs';
import {geometry,advance,key} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {capabilities} from '../../src/gsa/knowledge/common/capability-recall.mjs';
import {restore,profiles} from '../../src/gsa/knowledge/common/intermittent-effect.mjs';
import {requirements} from '../../src/gsa/knowledge/common/concurrent-demand.mjs';
import {session} from '../../src/gsa/knowledge/common/service-session.mjs';

function scene({size=7,radius=1,visible=false,actor=0,need=true,signs=[3,5]}={}){
  const state={turn:visible?actor:1-actor,agents:actor?[0,2*size+2]:[2*size+2,0],
    crates:[(2+radius)*size+2],threats:[],bridges:[],mirrors:[]};
  const report={places:Array(size*size),state,marks:[{site:1},{site:5}],
    pool:{w:size,water:[],walls:[],gates:[{i:need?5:4,reversed:false}],
      conditions:[{gates:[need?5:4],plates:[3],op:'all'}],reflectors:[],disproved:[]}};
  const g={...geometry(report),base:state,tones:signs,...visible&&{range:radius}};
  const m=new RoleDynamics(g,{separate:true});
  report.laws=m.live.map(a=>a.slice());
  return {m,report};
}

// Exercise the actual transition, discriminating measurement and episode
// boundary. Neither the learner nor the memory receives a label or a plan.
function exercise(x,memory,cost,actual,actor=0){
  const m=x.m;
  if(m.state.turn!==actor)m.state=advance(m.g,m.state,-1-actor,[]);
  const ticket=m.forecast(m.state,4);
  const laws=[];
  laws[actor]=actual;
  const observation=advance(m.g,m.state,4,laws);
  const from=m.state,ways=[];
  for(const k of ticket.indices){
    const state=ticket.projections[k].state;
    let row=ways.find(t=>key(t.state)===key(state));
    if(!row){row={state,models:[]};ways.push(row)}
    row.models.push(k);
  }
  const result=m.compare(ticket,{state:observation});
  x.report.laws=m.live.map(a=>a.slice());
  const measured={...result,actual:observation,status:result.explained?'confirmed':'contradicted'};
  memory.after(x,{ticket,view:{from,ways}},measured,cost);
  return measured;
}

function teach(cost,{n=2,radius=1,o={},credit=true}={}){
  const memory=capabilities({},restore(o));
  for(let i=0;i<n;i++){
    const x=scene({visible:true,radius});
    memory.before(x,cost);
    const actual=exercise(x,memory,cost,{area:radius});
    assert.equal(actual.left,1);assert(actual.discovery);
    if(credit)memory.credit();else memory.boundary();
  }
  return memory;
}
test('the current goal requires a simultaneous effect after accounting for overlap and spare agents',()=>{
  assert.deepEqual(compare(),read(asset));
  const r=scene().report;
  assert.equal(requirements(r,()=>true)[0].required,1);
  assert.equal(requirements(r,()=>false),undefined);
  for(const change of [y=>y.pool.gates[0].layered=true,y=>y.pool.gates[0].submerged=true,
    y=>delete y.pool.gates[0].reversed,y=>y.state.agents.push(9),
    y=>y.marks[0].role='unknown',y=>y.pool.conditions[0].op='unknown',
    y=>y.marks[0].site=y.marks[1].site]){
    const t=structuredClone(r);change(t);
    assert.deepEqual(requirements(t,()=>true),[]);
  }
});
test('the same within-episode effect is retrieved under reordered signs only when an uncovered need exists',()=>{
  for(const radius of [1,2,3])for(const o of [{},{directRevival:true},{reverseRevival:true}]){
    session().call(cost=>{
      const memory=teach(cost,{radius,o});
      const y=scene({need:false,radius});
      memory.before(y,cost);
      assert(!y.recoveries);
      const x=scene({size:9,actor:1,signs:[5,3],radius});
      memory.before(x,cost);
      assert.equal(x.report.laws[1].length,1);
      assert.equal(x.report.laws[1][0].area,radius);
      assert.equal(x.m.live[1].length,6);
      const [a]=x.recoveries;
      assert.equal(a.support,2);
      assert.deepEqual(a.proof.selected,['restrict','temporary','extend']);
      assert(!Object.hasOwn(a.proof.request,'producer'));
      const measured=exercise(x,memory,cost,{area:radius},1);
      assert.equal(measured.left,1);
      assert(!measured.release);
    });
  }
});
test('a changed effect revokes the analogy without losing the other live models',()=>{
  session().call(cost=>{
    const memory=teach(cost),x=scene();
    memory.before(x,cost);
    assert.equal(x.report.laws[0][0].area,1);
    const t=exercise(x,memory,cost,{});
    assert.equal(t.release.reason,'incompatible-effect');
    assert.equal(t.left,5);
    assert.equal(x.report.laws[0].length,5);
    memory.credit();
    const y=scene();memory.before(y,cost);
    assert(!y.recoveries);
    assert.equal(y.report.laws[0].length,5);
  });
});
test('a new observer, disputed correspondence, different parameter or uncredited observations prohibit transfer',()=>{
  for(const config of [{signs:[3,3]},{signs:[3,6]},{visible:true,radius:2},
    {n:0},{n:1},{credit:false},{o:{withholdRevival:true}},{o:{inheritedRevival:true}}]){
    session().call(cost=>{
      const m=teach(cost,config),x=scene(config);
      m.before(x,cost);
      assert(!x.recoveries?.some(q=>q.applied));
      assert(!x.report.laws.some(t=>t.some(l=>l.area===1)));
    });
  }
});
test('profiles can be searched from both a request and a candidate provider',()=>{
  session().call(cost=>{
    const m=teach(cost),x=scene();m.before(x,cost);
    const [e]=x.recoveries;
    const {index}=indexServices(profiles(),cost);
    for(const ability of ['restrict','temporary']){
      const r=seek(index,{ability,context:e.proof.context},cost);
      assert(r.supported.some(t=>t.consumer==='extend'));
    }
  });
});
test('the new instruction is supplied, with no stored signs, commands or strength of effect',()=>{
  const {lessons,result}=derive();assert.deepEqual(result,read(output));
  assert.deepEqual(lessons,paired.active.lessons);
  assert.equal(lessons.length,62);assert.equal(contrast.previous.lessons.length,61);
  assert.equal(contrast.only.lessons.length,1);
  assert.equal(result.contrasts.length,4);
  assert(!/\d|"(?:position|coordinates|trajectory|plan|pivot|command|level|game)":/.test(JSON.stringify(lessons)));
  assert(lessons.every(t=>t.origin==='explicit'&&t.status==='hypothesis'));
  for(const [name,s]of Object.entries({...contrast,...paired})){
    assert(/^[a-z]+$/.test(name));assert.doesNotThrow(()=>admission(s));
  }
});
