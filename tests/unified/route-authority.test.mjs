import test from 'node:test';
import assert from 'node:assert/strict';
import {RouteAuthority} from '../../src/gsa/factors/route-authority.mjs';
import {configuration,Reasoner} from '../../src/gsa/factors/agent.mjs';

const actor={p:[2,1],signature:'silhouette'};
function option({learned=true,repeat=2,distinct=true,retained=false}={}){
  const command={d:4};
  const offer={subject:'thing',command,expected:[3,1],suffix:2,stance:'2,1',proof:{learned,retained}};
  const path={site:{name:'thing'},commands:[4,1],support:1,rarity:.5,stance:'2,1',cost:2};
  const rival={site:{name:'else'},commands:[3,2],support:distinct?0:1,rarity:.5,stance:'3,1',cost:2};
  const study={grammar:{past:{actor}},surface:{samples:[{authority:true}],
    contexts:()=>[{rules:[{d:4,vector:[1,0],observed:true,direct:repeat}]}]},
    effect:n=>n.hit,pending:{all:{actor,questions:[path],routes:[path,rival]},proposal:offer}};
  return {command,study,trialInference:offer,utility:1};
}
const initial={relation:'response',command:{d:2},utility:3};
const go=(p,t,x=initial,tried=()=>false,actual=c=>c,frozen=false)=>
  p.decide(t.study,x,[t,x],[1,2,3,4],tried,actual,frozen);
test('a role learned after a real completion may displace a free probe once the input is known',()=>{
  const a=new RouteAuthority('demonstrated'),q=option();
  assert.equal(go(a,q).choice,q);
  a.observe(q.command,{objects:[],hit:true},false,false);
  assert.equal(a.counts.executed,1);assert.equal(a.counts.introduced,1);
  assert.equal(a.counts.earned,0);
  assert.equal(go(a,q).choice,q);
  a.observe(q.command,undefined,true,false);assert.equal(a.counts.earned,1);
});
test('a static resemblance, a conflicting direction and an unsupported control cannot redirect a choice',()=>{
  for(const opts of [{learned:false},{repeat:1},{distinct:false}]){
    const a=new RouteAuthority('demonstrated');
    assert.equal(go(a,option(opts)),undefined);
    assert.equal(a.counts.recognized,0);
  }
  const t=option(),a=new RouteAuthority('demonstrated');
  assert.ok(!go(a,t,{...initial,route:[2]}));
  assert.ok(!go(a,t,initial,()=>true));
  assert.ok(!go(a,t,initial,undefined,c=>({...c,d:3})));
  assert.ok(!go(a,t,initial,undefined,undefined,true));
  assert.ok(!go(a,t,{...initial,command:t.command}));
  assert.equal(a.counts.proposed,0);
  assert.equal(a.counts.aligned,1);
});
test('failure to advance removes the authority of a suggestion until a boundary',()=>{
  const t=option(),a=new RouteAuthority('demonstrated');
  assert.ok(go(a,t));
  a.observe(t.command,{objects:[actor],hit:false},false,false);
  assert.ok(!go(a,t));
  a.boundary();assert.ok(go(a,t));
  a.observe(initial.command,undefined,true,false);
  assert.equal(a.counts.earned,0);assert.equal(a.counts.alternate,1);
});
test('the permission can be withheld separately from proposing a route',()=>{
  const c=configuration('factoredearnedroutewithoutearnedroute');
  assert.ok(c.contactExperiments&&!c.earnedRoute);
  const r=new Reasoner([],{earnedRoute:true});
  r.boundary();assert.equal(r.stats.routeAuthority.executed,0);
  assert.ok(!go(r.authority,{study:{},command:{d:2}}));
});

test('eligibility applies before the common vote and keeps a rejected prediction observable',()=>{
  const a=new RouteAuthority('demonstrated');
  const q=option({learned:false}),prior=q.study.pending;
  const m={considered:0,unproven:0,invalidated:0,admitted:0,direct:0,continued:0};
  assert.equal(a.admit(q.study,[1,2,3,4],m),false);
  assert.equal(q.study.pending,prior);
  const valid=option({retained:true});
  assert.equal(a.admit(valid.study,[1,2,3,4],m),true);
  a.mistakes.add(valid.trialInference.subject);
  assert.equal(a.admit(valid.study,[1,2,3,4],m),false);
  assert.deepEqual(m,{considered:3,unproven:1,invalidated:1,admitted:1,direct:0,continued:1});
  const c=configuration('factoredroutepermissionwithoutroutepermission');
  assert.ok(c.earnedRoute&&!c.routePermission);
  const r=new Reasoner([],{inferences:true,contactExperiments:true,earnedRoute:true,routePermission:true});
  r.boundary();
  assert.ok(r.inferences.admitRoute(valid.study,[1,2,3,4]));
  assert.equal(r.stats.routePermission.admitted,1);
});
