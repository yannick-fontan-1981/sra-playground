import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,representation} from '../../src/gsa/factors/scene.mjs';
import {register,bindRegistration} from '../../src/gsa/factors/alignment.mjs';
import {outlook} from '../../src/gsa/factors/recurrence.mjs';
import {configuration,agent} from '../../src/gsa/factors/agent.mjs';
import {Dependencies} from '../../src/gsa/factors/dependencies.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {footprint,reviewRepair,repairControl,afterReturn,offerRepair} from '../../src/gsa/factors/restoration.mjs';

function dual(x,y,extra=0){
  const grid=Array.from({length:25},()=>Array(25).fill(0));
  grid[5][x]=grid[5][18]=3;
  grid[15][y]=grid[15][6+extra]=7;
  grid[19][4]=8;
  return scan(grid);
}
function concurrent(separate,combine=true){
  const next=dual(12,12,separate);
  const h=outlook(dual(11,13,separate),next,{d:6,p:[4,19]},[6]);
  const plans=[];
  register(next,h,plans,[6],10,{tried:new Map()}, {combine});
  return {plan:plans[0],next};
}
test('two independent aims can support the same command for exactly the same horizon',()=>{
  const {plan,next}=concurrent(0);
  assert.equal(plan.registration.n,6);
  assert.equal(plan.registration.others.length,1);
  assert(plan.utility>concurrent(0,false).plan.utility);
  assert.equal(concurrent(1).plan.registration.others,undefined);
  const claims=[];
  bindRegistration(plan,next,representation(next,'before',0),(...args)=>claims.push(args));
  assert.equal(claims.length,2);
  assert(claims.every(t=>t[4](dual(13,11))));
  const conflict=claims.map(t=>t[4](dual(13,12)));
  assert(conflict.includes(true)&&conflict.includes(false));
});
test('unobserved or forbidden roles cannot enter a proposed cause',()=>{
  const d=new Dependencies({yes:5,no:4,belief:.65},{});
  const s=dual(11,13);
  const source={d:6,p:[11,5]},other={d:6,p:[4,19]};
  const history=[{command:source,ref:'episode'}];
  assert.deepEqual(d.forecast(s,source,history,new Set()),[]);
  d.remember({relation:d.relation(s,source,other)},'confirmed');
  assert.deepEqual(d.forecast(s,source,[],new Set()),[]);
  const guess=d.forecast(s,source,history,new Set(['6@4,19']));
  assert(guess.length>0);
  assert(!guess.some(t=>[String(source.p),String(other.p)].includes(String(t.command.p))));
  assert(guess.every(t=>t.proposal.prior==='confirmed'&&t.effect==='episode'));
});
function scene(x,a,b){
  const rows=Array.from({length:19},()=>Array(19).fill(0));
  rows[4][x]=2;
  rows[4][8]=8;
  if(a)rows[11][4]=7;
  if(b)rows[12][10]=3;
  return scan(rows);
}
const b={d:4},a={d:5},c={d:2};
const make=(s,u,n,ref)=>footprint(transition(s,u,n,ref));
const get=(s,e,left)=>{
  const plans=[];
  offerRepair(e,s,[2,4,5],left,plans);
  return plans[0];
};
test('a prerequisite can itself be refused, prepared and causally checked without a new strategy',()=>{
  const s=scene(6,false,false),z=scene(6,false,true),y=scene(6,true,false);
  const e={interventions:[
    make(scene(5,false,false),c,scene(5,false,true),'source'),
    make(scene(5,false,true),a,scene(5,true,false),'intermediate'),
    make(scene(5,true,false),b,s,'demand')
  ]};
  const terms=[s.label([6,4]),s.label([8,4])];
  const refused=(u,ref,plan)=>reviewRepair(e,{plan,c:u,ref,snapshot:{hash:'state'},
    facts:[{relation:'placement',subject:'o'+terms[0].i,expect:[7,4]}]},
    transition(s,u,s,ref),false,[{matched:false}],{chains:true});
  assert.deepEqual(refused(b,'first',{terms,route:[4,4]}).best.command,a);
  const next=get(s,e,6);
  assert.deepEqual(next.route,[5,4,5,4]);
  assert.deepEqual(refused(a,'second',next).best.command,c);
  assert.equal(get(s,e,5),undefined);
  const back=repairControl(e,{canUndo:true,left:7,o:{observation_ref:'u'}});
  assert.equal(back.question.failed,'second');
  afterReturn(e,back,true);
  const full=get(s,e,6);
  assert.deepEqual(full.route,[2,5,4,2,5,4]);
  const apply=(ref,plan,old,n)=>reviewRepair(e,{plan,c:plan.command,ref,
    facts:[{relation:'registrationStep'}]},transition(old,plan.command,n,ref),false,[{matched:true}]);
  assert.equal(apply('c',full,s,z).restored,1);
  const middle=get(z,e,5);
  assert.equal(middle.repair.controlled,true);
  assert.equal(apply('a',middle,z,y).used,1);
  const goal=get(y,e,4);
  assert.equal(goal.repair.controlled,false);
  const last=scene(7,false,false);
  assert.equal(apply('b',goal,y,last).used,1);
  assert.deepEqual(get(last,e,3).route,[2,5,4]);
});
test('the transfer gate controls learned relations independently of local composition',async()=>{
  const name='factoredlinks';
  const [packet]=await trainingPacket(name,'CAVA');
  assert(packet.partners);
  const [ablate]=await trainingPacket(name+'withoutpartners','CAVA');
  const {partners,...rest}=packet;
  assert.deepEqual(ablate,rest);
  const r=agent(configuration(name),[packet]);
  r.boundary();
  assert(r.world.dependencies);
  assert.throws(()=>agent(configuration(name),[{...packet,partners:{...partners,recipe:'act'}}]));
  assert.equal(configuration(name+'withoutcombine').combine,false);
  assert.equal(configuration(name+'withoutflatten').flatNeed,true);
  assert.equal(configuration('factoredremedy').chains,false);
});
test('the comparison has exactly the requested withdrawals across names and combinations',async()=>{
  const {switches,withdrawals,withdrawalSuffix}=await import('../../src/gsa/factors/editions.mjs');
  assert.equal(switches.length,new Set(switches).size);
  for(const prefix of ['factoredlinks','counted-factoredlinks']){
    assert.deepEqual(withdrawals(prefix),[]);
    for(const [i,k] of switches.entries()){
      assert.deepEqual(withdrawals(prefix+'without'+k),[k]);
      for(const h of switches.slice(i+1)){
        const name=withdrawalSuffix([k,h]);
        assert.deepEqual(withdrawals(prefix+'without'+name),[k,h]);
        if(name!==k+h)assert.deepEqual([k,h,name],['revisionrole','comparison','revisionrolepluscomparison']);
      }
    }
    assert.deepEqual(withdrawals(prefix+'withoutrevisionrolecomparison'),['revision','rolecomparison']);
    assert.deepEqual(withdrawals(prefix+'withoutrevisionrolepluscomparison'),['revisionrole','comparison']);
    for(const s of ['inkplusink','comparisonplusrevisionrole','plusink','inkplus','inkplusundefined'])
      assert.throws(()=>withdrawals(prefix+'without'+s));
    assert.throws(()=>withdrawalSuffix(['revision','revision']));
    assert.throws(()=>withdrawals(prefix+'withoutinkink'));
    assert.throws(()=>withdrawals(prefix+'withoutstreakwithoutink'));
  }
  assert.equal(configuration('factoredlinkswithoutrevisionrole').noRevision,false);
  const [parent]=await trainingPacket('factoredremedy','VC33');
  const [removed]=await trainingPacket('factoredlinkswithoutpartners','VC33');
  assert.deepEqual(removed,parent);
  const [plain]=await trainingPacket('counted-factoredlinkswithoutlinkshape','VC33');
  assert.deepEqual(plain.layout,parent.layout);
  const [negative]=await trainingPacket('counted-factoredlinkswithoutinklinkshape','VC33');
  assert.notDeepEqual(plain.layout,negative.layout);
  assert.deepEqual(plain.partners,negative.partners);
});
