import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Encounters,response,situations,fields} from '../../src/gsa/factors/encounters.mjs';
import {effects,summarise,learn,validate,projections,readEffect} from '../../src/gsa/factors/encounter-effects.mjs';
import {transfer} from '../../scripts/unified/encounter-transfer.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';

function field(p,paint=k=>k){
  return scan(Array.from({length:9},(_,y)=>Array.from({length:11},(_,x)=>
    paint(y===4&&x===p?2:y===4&&x===5?4:0))));
}
const measures=q=>Object.keys(fields).map(k=>q[k]);
const click={d:6,p:[5,4]};
test('the same participant binds to a point or a projected approach without copying the command',()=>{
  const s=field(3),n=field(4),e=new Encounters();
  assert.equal(e.propose(s,{d:4}),undefined);
  assert.equal(e.propose(s,{d:5}),undefined);
  assert.equal(e.propose(s,{d:7}),undefined);
  e.learn(s,n,{d:4});
  const a=e.propose(n,click),b=e.propose(n,{d:4}),c=e.propose(n,{d:5});
  assert.deepEqual([a.input,b.input,c.input],['address','approach','activate']);
  assert.deepEqual(a.p,b.p);assert.deepEqual(measures(a),measures(b));
  assert.deepEqual(c.p,[4,4]);assert.notDeepEqual(measures(a),measures(c));
  const f=new Encounters(),m=field(4,k=>9-k);
  f.learn(field(3,k=>9-k),m,{d:4});
  assert.deepEqual(measures(f.propose(m,click)),measures(b));
  assert.deepEqual(measures(f.propose(m,{d:5})),measures(c));
  assert.equal(e.memory.size,0);e.reset();assert.equal(e.propose(n,{d:4}),undefined);
});
test('distinguish local, internal and remote consequences and forget the site on a boundary',()=>{
  const e=new Encounters(),s=field(3),q=e.propose(s,click),n=field(4);
  assert.deepEqual(response(s,q,n.rows),{local:false,inside:false,remote:true});
  assert.deepEqual(response(s,q),{});assert.deepEqual(response(s,q,[[1]]),{});
  assert.equal(readEffect({credit:true},'local'),undefined);
  const other=structuredClone(s.rows);other[4][5]=6;
  const answer=response(s,q,other);
  assert.deepEqual(answer,{local:true,inside:true,remote:false});
  e.learn(s,scan(other),click,q,answer);
  const has=(r,k)=>!!(r.context&(1<<situations.indexOf(k)));
  assert.equal(has(q,'tested'),false);assert.equal(has(e.propose(s,click),'modified'),true);
  e.learn(s,undefined,click,q,answer);
  assert.equal(has(e.propose(s,click),'tested'),false);
  assert.equal(e.last,undefined);
});
test('induction requires independent sources and does not accept fields identifying a game',()=>{
  const group=[{local:1,credit:true},{local:0,credit:false}];
  const seed=summarise([group,group]);
  const one=learn([seed]),two=learn([seed,seed]);
  assert.equal(projections(one,group[0],'credit').local,.5);
  assert(projections(two,group[0],'credit').local>.5);
  assert(projections(two,group[1],'credit').local<.5);
  assert.equal(projections(two,group[0],'credit').site,.5);
  assert.deepEqual(Object.keys(two),effects);
  assert.throws(()=>validate({...two,id:0}));
  const hidden=structuredClone(two);hidden.credit.local.test='game';
  assert.throws(()=>validate(hidden));
  const bad=structuredClone(two);bad.credit.site.id=0;
  assert.throws(()=>validate(bad));
});
test('the recorded exchange is reproducible and every evaluated group is held out across all channels',()=>{
  const packet=read(evidence+'U400a-encounters.json.gz');
  const bank=read(evidence+'U28-bank.json.gz').cohorts;
  for(const row of packet.rows)for(const episode of row.episodes)for(const group of episode){
    assert(group.filter(r=>r.real).length<=1);
    for(const q of group){
      assert.deepEqual(Object.keys(q),['input','site','local','context','real','credit','defeat','novel','observed']);
      if(q.credit||q.defeat)assert.deepEqual(q.observed,{});
    }
  }
  const {report,lessons}=transfer(packet,bank);
  assert.equal(digest(report),digest(read(evidence+'U400b-transfer.json')));
  assert.equal(digest(lessons),digest(read(evidence+'U400b-rules.json.gz')));
  assert.equal(new Set(report.results.map(t=>t.code)).size,packet.rows.length);
  for(const f of lessons.folds){
    assert(f.donors.every(k=>!f.test.includes(k)));assert.equal(f.hash,digest(validate(f.models)));
  }
});