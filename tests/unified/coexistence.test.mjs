import assert from 'node:assert/strict';
import test from 'node:test';
import {adaptive,recorder} from '../../scripts/unified/coexistence.mjs';
import {draw,cases,world} from '../../scripts/unified/order-world.mjs';
import {development,machine} from '../../scripts/unified/indicator-world.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {createPooledLearner,createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {createCoexistence,arms} from '../../src/gsa/knowledge/atlas/coexistence.mjs';

const shared=(arm,audit)=>new PublicLearner(createCoexistence(arm,adaptive,{audit}));
function placement(){
  const m=draw('demo')[1];
  return world(m,cases(m)[0]);
}

test('no new inputs for the intact reader and no per-reader refund',()=>{
  assert.throws(()=>createPooledLearner(adaptive));
  const u=machine(development()[0]).show();
  assert.throws(()=>createLearner(adaptive).consider({...u,selected:6}));
  assert.throws(()=>shared('candidate'));
  assert.throws(()=>createCoexistence('relay',{...adaptive,interpretFields:true}));
  for(const arm of arms){
    const c=shared(arm);
    c.consider(u);
    const left=c.reader.report().left;
    c.restore('undo');
    assert.deepEqual(c.reader.report().left,left);
    c.consider({...u,remaining:u.remaining-1});
    c.commit({d:6,p:[10,22]});
    assert.throws(()=>c.consider(u));
    c.receive({credit:true});
    assert.deepEqual(c.reader.report().left,initialEffort());
    assert.throws(()=>c.receive({credit:true}));
  }
});

test('mutual precedence is independent of consultation, every reader sees the actual operation',()=>{
  const snapshots=[];
  for(const arm of ['pool','reversed']){
    const s=machine(development()[0]),events=[];
    const c=shared(arm,(phase,d,r)=>events.push([phase,structuredClone(d),Object.keys(r)]));
    const x=c.consider(s.show());
    assert.equal(x.proof.winner,'route');
    const actual={d:6,p:[0,0]};
    assert.notDeepEqual(actual,x.command);
    c.commit(actual);
    c.receive(s.send(actual));
    const keys=['motion','field','placement','route'];
    assert.deepEqual(events.map(t=>t[2]),[keys,keys,keys]);
    const {details,paid,start,end}=events.at(-1)[1];
    assert.equal(paid,Object.values(details).reduce((a,t)=>a+t.paid,0));
    assert(paid<=32&&start.tests>end.tests);
    snapshots.push(events);
  }
  assert.deepEqual(...snapshots);
});

test('an actual control and its delayed check are charged together, even with a third-party act',()=>{
  for(const arm of ['placement','pool','reversed','relay']){
    const scene=placement(),r=recorder(arm),c=new PublicLearner(r.learner);
    const p=c.consider(scene.show());
    assert(p);
    c.commit(p.command);
    c.receive(scene.act(p.command));
    const second=c.consider(scene.show());
    if(second)c.commit(second.command);
    else c.commit({d:5});
    c.receive({credit:true});
    const {data,events}=r.report();
    assert.equal(data.won,1);assert.equal(data.actual,2);
    assert(data.peak<=32);assert(data.inProof.length>0);
    assert.deepEqual(events[1].start,events[0].left);
    assert.equal(events[0].winner,'placement');
    assert(events[0].branches>=2);
  }
});

test('the same opening cannot borrow a conclusion or a balance from a different run',()=>{
  const a=shared('pool'),b=shared('pool'),u=machine(development()[0]).show();
  const p=a.consider(u);
  p.proof.evidence.path.length=0;
  assert.deepEqual(b.reader.report().left,initialEffort());
  assert(b.consider(u).proof.evidence.path.length>0);
  a.commit(p.command);
  assert.throws(()=>a.commit(p.command));
  a.receive({credit:true});
  b.stop();
});
