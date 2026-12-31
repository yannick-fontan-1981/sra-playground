import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arrivalMemory} from '../../src/gsa/knowledge/atlas/address-analogy.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {reviewAddress} from '../../src/gsa/factors/field-review.mjs';

const cost=options=>measure(initialEffort(),options);
const target={target:1,claims:[{}]},last={target:2,claims:[{}]};
const path={plan:[1,2],trace:{allowed:[1]}};
function view(from=[1,7],to=[3,7]){
  return {links:0,where:0,field:{points:[{p:from},{p:to},{p:[8,8]}],goals:[2],start:0}};
}
function train({observed={measured:true,displaced:true},effect=target,end=last,credit=true}={}){
  const m=arrivalMemory(),state=view();
  m.boundary();
  const q=m.propose(state,path,target,cost());
  assert.equal(q.scope,'cold');
  q.roles[0]='poison';
  state.links=1;
  m.settle(state,path,effect,observed,cost());
  const answer={credit};
  m.settle(state,{plan:[2]},end,answer,cost());
  if(answer.retainedRelation)answer.retainedRelation.roles.length=0;
  m.boundary();
  return m;
}

test('an arrival, then a predicted terminal contact preserve a testable relation only',()=>{
  for(const direct of [false,true]){
    const m=train(),meter=cost({direct}),v=view([30,3],[30,54]);
    const p=m.propose(v,path,target,meter);
    assert.equal(p.scope,'analogous');
    assert.deepEqual(p.source,{roles:['axial','undirected','no-orbit'],effect:'arrival',completion:'credited'});
    if(!direct)assert(meter.report().calls.some(x=>x.term==='mobilization.transfer.applicability'));
    const observation={measured:true,denied:[0,1]};
    m.settle(v,path,target,observation,meter);
    assert.equal(observation.application.status,'contradicted');
    assert(!m.propose(v,path,target,meter));
    m.boundary({host:'undo'});
    assert.equal(m.propose(v,path,target,meter).scope,'cold');
  }
});

test('a missing measurement, changed action or unexpected credit cannot license a later test',()=>{
  for(const absence of [{credit:false},{observed:{measured:false}},{effect:last},{end:target},
    {observed:{measured:true,denied:[0,1]}}]){
    const m=train(absence);
    assert.equal(m.propose(view(),path,target,cost()).scope,'cold');
  }
  const m=train();m.boundary({forget:true});
  assert.equal(m.propose(view(),path,target,cost()).scope,'cold');
  const u=arrivalMemory(),r={credit:true};
  u.propose(view(),path,target,cost());u.settle(view(),path,target,r,cost());
  assert.equal(r.application.status,'unmeasured');assert(!r.retainedRelation);
});

test('an incompatible role and an absent applicability proof yield no analogue',()=>{
  const turned=view([2,2],[8,5]);
  for(const direct of [false,true]){
    assert.equal(train().propose(turned,path,target,cost({direct})).scope,'conflict');
    const directional=view();directional.field.points[0].ray=[1,0];
    assert.equal(train().propose(directional,path,target,cost({direct})).scope,'conflict');
  }
  const absent=cost({withdraw:['mobilization.transfer.applicability']});
  assert.equal(train().propose(view(),path,target,absent).scope,'undetermined');
});

test('the arbiter can accept an experiment while protecting an actual commitment',()=>{
  const cmd=p=>({d:6,p}),p=[30,19],other=[40,50];
  const project={observed:0,choices:[p,other],site:0,goal:2,continuation:[1,2],forecast:{target:1,arrivals:[{}]},
    application:{scope:'analogous'},region:[28,17,32,21],origin:[3,7,7,11]};
  const request={candidate:{command:cmd(p),proof:{field:{project}}},plan:{relation:'responseTo'},
    incumbent:cmd(other),remaining:9,context:{},mode:'renewed'};
  assert.equal(reviewAddress(request).reason,'test-analogy');
  assert(!reviewAddress({...request,context:{busy:true}}).eligible);
  for(const mode of ['blocked','handover'])assert(!reviewAddress({...request,mode}).eligible);
  assert(reviewAddress({...request,mode:'handover',incumbent:cmd([3,20])}).eligible);
  for(const scope of ['cold','conflict','undetermined']){
    project.application.scope=scope;
    assert(!reviewAddress(request).eligible);
    assert(reviewAddress({...request,mode:'firsttest'}).eligible);
  }
});
