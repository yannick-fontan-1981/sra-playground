import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {links,compare,homologous,validateAnalogy} from '../../src/gsa/factors/similarity.mjs';
import {contrast,choice,distribution,evaluate,summary,analogyFor} from '../../scripts/unified/teach-analogy.mjs';
import {mentors} from '../../scripts/unified/distill-records.mjs';
import {read,digest,evidence,sum} from '../../scripts/unified/harness.mjs';

const image=[
  '000000000000','003300000000','003000000000','000000000000','000000000060',
  '000000000000','000000003000','000000003300','000000000000','000000000000'
].map(r=>[...r].map(Number));
const active=(mask,k)=>!!(mask&(1<<links.indexOf(k)));
test('pair predicates are symmetric under exchange, transposition, reflection and a palette change',()=>{
  const s=scan(image),a=s.label([2,1]),b=s.label([8,6]),x=s.label([10,4]);
  assert.equal(homologous(a),homologous(b));
  assert(active(compare(a,b),'turn'));
  assert(!active(compare(a,b),'sameKind'));
  const turn=scan(image[0].map((_,i)=>image.map(row=>7-row[i]).reverse()));
  const moved=t=>turn.label([image.length-1-t.point[1],t.point[0]]);
  assert.equal(links.length,new Set(links).size);
  for(const [l,r] of [[a,b],[b,x],[a,x]]){
    assert.equal(compare(l,r),compare(r,l));
    assert.equal(compare(l,r),compare(moved(l),moved(r)));
  }
});
test('the first response is context only and cannot be its own alternative',()=>{
  const data={masks:[[1,2,3],[4,5],[6],[]],active:[false,true,false,true]};
  assert.deepEqual(contrast(data,1),{yes:[5],no:[1,4]});
  assert.deepEqual(contrast(data,3),{yes:[5],no:[3,6]});
  assert.equal(contrast({...data,active:[false,true,false,false]},1),undefined);
  assert.equal(contrast({active:[true,true],masks:[]},0),undefined);
});
test('after a selection, the predicted next site excludes the unchanged actuator',()=>{
  const scene=scan(image);
  const r=choice(scene,scene,[2,1],[10,4]);
  assert.equal(r.stable,true);
  assert.equal(r.link.yes.length,1);
  assert.equal(r.link.no.length,1);
  assert.equal(choice(scene,scene,[2,1],[3,1]),undefined);
});
test('duplicating a scene response cannot multiply its training weight and ties share rank',()=>{
  const a={yes:[1],no:[2,2,2]},b={yes:[3],no:[4]};
  const lhs=distribution([[a,a],[b]]),rhs=distribution([[a],[b]]);
  assert.deepEqual(lhs.map(t=>t.mask),rhs.map(t=>t.mask));
  for(const [j,t] of lhs.entries())for(const k of ['pos','neg'])assert(Math.abs(t[k]-rhs[j][k])<1e-12);
  const s=evaluate([[a],[b]],{belief:.5});
  assert.equal(s.auc,.5);
  assert.equal(s.top,s.chance);
  assert.equal(s.chance,.375);
});
test('the saved opening alternatives and successor labels belong to the fifty verified sources',()=>{
  const bank=read(evidence+'U28-bank.json.gz'),data=read(evidence+'U83-analogy.json.gz');
  assert.equal(data.mentors,digest(mentors));
  assert.equal(data.partition,digest(bank.identities));
  assert.equal(Object.keys(data.records).length,mentors.length);
  for(const m of mentors){
    const r=data.records[m.code];
    assert.equal(r.hash,m.hash);
    assert.equal(r.scenes.length,m.levels);
    for(const {i,from,references,active} of r.scenes){
      assert.equal(from,i?m.steps[i-1].after:m.opening);
      if(i)assert.equal(m.steps[i].level,m.steps[i-1].level+1);
      assert.equal(active?.length??0,references.filter(([c])=>c.d===6).length);
      if(active)assert.match(active,/^[01]+$/);
      for(const [,z,method] of references){
        assert.match(z,/^[a-f0-9]{64}$/);
        assert(['reset','prefix','undo'].includes(method));
      }
    }
    const count=sum(r.scenes,t=>t.references.length);
    assert.equal(r.costs.paid,count+r.costs.attempted+r.costs.repeated+m.steps.length);
    for(const {i} of r.sequence){
      assert.equal(m.steps[i-1].level,m.steps[i].level);
      assert.equal(m.steps[i-1].action,6);assert.equal(m.steps[i].action,6);
      assert.notDeepEqual(m.steps[i].point,m.steps[i-1].point);
    }
  }
  for(const [i,f] of data.folds.entries()){
    const {train,test}=bank.cohorts[i];
    assert.deepEqual(f.test,test);
    assert.deepEqual(f.donors,train.filter(c=>c in data.records));
    assert.equal(digest(f.models),f.hash);
    for(const c of test){
      assert(!f.donors.includes(c));
      assert.deepEqual(analogyFor(c),f.models);
    }
    assert.throws(()=>validateAnalogy({...f.models,coord:[1,1]}));
  }
  const stats=summary(data);
  assert.equal(stats.live.worlds,37);
  assert.equal(stats.follow.tests,sum(Object.values(data.records),t=>t.sequence.length));
  assert.equal(stats.follow.tests,stats.unconditional.tests);
  assert.equal(stats.live.tests,stats.live_sameKind.tests);
  assert.equal(stats.live.chance,stats.live_sameKind.chance);
});
test('after a scene change, local indices and adjacency do not denote identity',async()=>{
  const {between,layoutFor}=await import('../../scripts/unified/analogy-transfer.mjs');
  const s=scan(image),sample={s,active:'110'};
  const pair=between(sample,sample);
  assert.equal(pair.live.length,2);
  for(const q of pair.live)for(const mask of q.yes.concat(q.no)){
    for(const term of ['adjacent','contacts','sameSupport','contained'])assert(!active(mask,term));
  }
  assert.deepEqual(between(undefined,sample),{live:[],idle:[]});
  const prev=read(evidence+'U83-analogy.json.gz');
  const current=read(evidence+'U83-transfer.json.gz');
  assert.equal(current.parent,digest(prev));
  for(const [code,r] of Object.entries(current.records)){
    const x=prev.records[code];
    assert.equal(r.hash,x.hash);
    for(const t of r.pairs){
      const i=x.scenes.findIndex(q=>q.i===t.from);
      assert(i>=0&&x.scenes[i+1].i===t.to);
      assert(x.scenes[i].active&&x.scenes[i+1].active);
    }
  }
  for(const [i,f] of current.folds.entries()){
    for(const k of ['donors','test'])assert.deepEqual(f[k],prev.folds[i][k]);
    for(const c of f.test)assert.deepEqual(layoutFor(c),f.models.live);
  }
});
