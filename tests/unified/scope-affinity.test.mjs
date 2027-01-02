import {test} from 'node:test';
import assert from 'node:assert/strict';
import {derive,output} from '../../scripts/unified/transmission/relevance-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/relevance.mjs';
import {read} from '../../scripts/unified/harness.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {asset,examine} from '../../scripts/unified/relational/contact-stance.mjs';
import {forecastScope,blocked,interests,relevant} from '../../src/gsa/knowledge/common/scope-affinity.mjs';
import {RoleDynamics} from '../../src/gsa/factors/role-dynamics.mjs';
import {geometry,advance,key} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {capabilities} from '../../src/gsa/knowledge/common/capability-recall.mjs';
import {restore,alternatives} from '../../src/gsa/knowledge/common/intermittent-effect.mjs';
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
  for(const [i,k]of ticket.indices.entries()){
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

function teach(cost,{n=1,radius=1,o={},credit=true}={}){
  const memory=capabilities({},restore({...o,relevantScope:true}));
  for(let i=0;i<n;i++){
    const x=scene({visible:true,radius});
    memory.before(x,cost);
    const actual=exercise(x,memory,cost,{area:radius});
    assert.equal(actual.left,1);assert(actual.discovery);
    if(credit)memory.credit();else memory.boundary();
  }
  return memory;
}

function pinch(o={}){
  const x=scene({need:false,...o});
  x.m.g.wall[22]=x.m.g.wall[30]=1;
  return x;
}
test('a useful but unproved contribution can recover a missing feature from a single discriminating contact',()=>{
  for(const o of [{},{directRevival:true},{reverseRevival:true}]){
    session().call(cost=>{
      const memory=teach(cost,{o});
      const y=scene({need:false});memory.before(y,cost);
      assert(!y.recoveries);
      const x=pinch();
      memory.before(x,cost);
      const [a]=x.recoveries;
      assert(a.applied);
      assert(!a.demand.some(t=>t.shortfall));
      assert.equal(a.support,1);
      assert.deepEqual(a.reason.confined,[23]);
      assert.deepEqual(a.proof.selected,['restrict','temporary','missing-stance','reconsider']);
      assert(!Object.hasOwn(a.proof.request,'producer'));
      assert.equal(x.report.laws[0][0].area,1);
      assert.equal(x.m.live[0].length,6);
    });
  }
});
test('a repeat requirement and inherited or withheld profiles cannot reopen the missing scope',()=>{
  for(const o of [{requiresRepeat:true},{inheritedRevival:true},{withholdRevival:true}])
    session().call(cost=>{
      const memory=teach(cost,{o}),x=pinch();
      memory.before(x,cost);
      assert(!x.recoveries?.some(t=>t.applied));
      assert.equal(x.m.live[0].length,5);
    });
});
test('a closed input matters only with uncommitted equipment and a deficit of safe stances',()=>{
  const yes=()=>true;
  for(const edit of [x=>x.report.pool.gates[0].open=true,x=>x.report.pool.gates[0].reversed=true,
    x=>x.report.state.mirrors.push(3),x=>x.report.state.crates=[3],
    x=>x.report.pool.conditions[0].plates=[],x=>x.report.pool.conditions=[]]){
    const x=pinch();edit(x);assert.equal(interests(x,yes),undefined);
  }
  const x=pinch();
  assert(!interests(x,()=>false));
  const t=interests(x,yes);assert.deepEqual(t,{available:[23],unmet:[3]});
  assert(!blocked(x.m.g,x.m.state,t,()=>false));
  x.m.state.crates.push(11);
  assert(!relevant(x,0,{area:1},{assess:yes},{},1));
});
test('the contact bound distinguishes exposure to a hazard from inability to move it geometrically',()=>{
  const a=examine();
  assert.deepEqual(a,read(asset));
  assert.equal(a.size,1024);
  assert.equal(a.totals.geometricOnly,224);
  assert.equal(a.totals.blocked,800);
  const x=scene({need:false});x.report.state.crates=[];x.report.state.threats=[23];
  const t=interests(x,()=>true);
  assert.deepEqual(blocked(x.m.g,x.report.state,t,()=>true).unsafe,[23]);
  assert.equal(blocked(x.m.g,x.report.state,t,()=>true,true).pressure,false);
});
test('changing only the predicted radius leaves the observation and its competitors intact',()=>{
  for(const [o,value]of [[{},1],[{zeroScope:true},0],[{expandScope:true},2]])
    session().call(cost=>{
      const memory=teach(cost),x=pinch();memory.before(x,cost);
      const prior=structuredClone(x.m.live);
      assert.deepEqual(forecastScope(x,o,cost),[{actor:0,measured:1,projected:value}]);
      assert.equal(x.report.laws[0][0].area??0,value);
      assert.deepEqual(x.m.live,prior);
      assert.equal(exercise(x,memory,cost,{}).release.reason,'incompatible-effect');
    });
});
test('a published capability can be found in reverse from a supply constraint',()=>{
  session().call(cost=>{
    const memory=teach(cost),x=pinch();memory.before(x,cost);
    const [e]=x.recoveries;
    const {index}=indexServices(alternatives(),cost);
    const r=seek(index,{ability:'missing-stance',context:e.proof.context},cost);
    assert(r.supported.some(t=>t.consumer==='reconsider'));
  });
});
test('the new instruction is supplied, with no stored signs, commands or strength of effect',()=>{
  const {lessons,result}=derive();assert.deepEqual(result,read(output));
  assert.deepEqual(lessons,paired.active.lessons);
  assert.equal(lessons.length,63);assert.equal(contrast.previous.lessons.length,62);
  assert.equal(contrast.only.lessons.length,1);
  assert.equal(result.counts.length,7);
  assert(!/\d|"(?:position|coordinates|trajectory|plan|pivot|command|level|game)":/.test(JSON.stringify(lessons)));
  assert(lessons.every(t=>t.origin==='explicit'&&t.status==='hypothesis'));
  for(const [name,s]of Object.entries({...contrast,...paired})){
    assert(/^[a-z]+$/.test(name));assert.doesNotThrow(()=>admission(s));
  }
});
