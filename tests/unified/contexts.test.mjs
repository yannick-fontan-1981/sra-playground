import test from 'node:test';
import assert from 'node:assert/strict';
import {Alternatives,bindings,entailed,identify,information,phase} from '../../src/gsa/factors/contexts.mjs';
import {geometry,displace,inverse,partition,same} from '../../src/gsa/factors/permutation.mjs';
import {arrange} from '../../src/gsa/factors/allocation.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {experiment,compare} from '../../scripts/unified/context-study.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {studentPolicy} from '../../scripts/unified/teaching-removals.mjs';

function orders(a){
  if(a.length<=1)return [a];
  return a.flatMap((v,i)=>orders(a.filter((_,j)=>j!==i)).map(q=>[v,...q]));
}
const row=(before,p)=>({before,after:displace(before,p)});
const first=[1,2,3,0],second=[2,3,0,1],v=[3,7,5,2];
const line=geometry([[0,3],[2,3],[4,3],[6,3]]);

test('uncertainty counts distinct images, including repeated occupants',()=>{
  const all=orders([0,1,2,3]),inputs=Array.from({length:16},(_,k)=>v.map((_,i)=>(k>>i)&1));
  const histories=[[],[row([1,1,0,0],first)],[row([1,1,0,0],first),row([1,0,1,0],first)]];
  for(const h of histories)for(const b of inputs){
    const maps=all.filter(p=>h.every(t=>same(t.after,displace(t.before,p))));
    const n=new Set(maps.map(p=>displace(b,p).join())).size;
    assert(Math.abs(information(h,b)-Math.log(n))<1e-10);
    if(h.length)assert.equal(entailed(h,b),n===1);
  }
  assert.equal(information([{before:[0,0],after:[1,1]}],[0,0]),undefined);
  assert.equal(entailed([{before:[0,0],after:[1,1]}],[0,0]),false);
});

test('a shared displacement can follow an occupant instead of absolute sites',()=>{
  const a=new Alternatives(),turns=[[1,2,3,4],[2,1,3,4],[2,3,1,4],[2,3,4,1]];
  a.tick('test',turns[0],turns[1]);
  assert(!a.transform(line,'test',turns[1]));
  a.tick('test',turns[1],turns[2]);
  const forecast=a.transform(line,'test',turns[2]);
  assert.equal(forecast.result.role.value,1);
  assert.deepEqual(forecast.result.role.delta,[2,0]);
  assert.deepEqual(displace(turns[2],forecast.result.p),turns[3]);
  assert.equal(a.transform(line,'test',turns[3]),undefined);
  assert.equal(a.transform(line,'untried',turns[2]),undefined);
  const parallel=bindings(line.points,{before:[2,9,2,9],after:[9,2,9,2]});
  assert.equal(parallel.length,2);
  assert.equal(bindings(line.points,{before:[2,9,2,9],after:[9,2,2,9]}).length,0);
});

test('period requires contradiction, reuse and distinct ticks',()=>{
  const events=Array.from({length:8},(_,i)=>({name:'a',at:i,...row(v,i%2?second:first)}));
  assert(!phase(events.slice(0,3)));
  assert.equal(phase(events).period,2);
  assert(!phase(events.map(t=>({...t,at:t.at%2}))));
  assert(!phase(events.map(t=>({...t,...row(v,second)}))));
  const a=new Alternatives();
  for(const t of events)a.tick(t.name,t.before,t.after);
  const predict=()=>a.transform(line,'a',v)?.result.p;
  assert.deepEqual(predict(),first);
  a.tick('else',v,v,false);
  assert.equal(a.at,8);
  a.restore('undo');
  assert.equal(a.at,8);
  a.tick('a',v,displace(v,first));
  assert.deepEqual(predict(),second);
  a.restore('undo');
  assert.deepEqual(predict(),first);
  const n=a.samples.length;
  a.tick('a',v,displace(v,first));
  assert.equal(a.samples.length,n);
  a.restore('reset');
  assert.equal(a.at,0);
  assert.deepEqual(predict(),first);
  a.restore('undo',false);
  assert(!a.conditional);
  assert.equal(a.samples.length,0);
  assert(!predict());
});

test('equivalent or inverse interventions pool witnesses in the correct direction',()=>{
  const a=row(v,first),b=row([1,3,2,7],inverse(first)),c=row(v,second);
  const tables=[new Map([['a',[a]],['b',[b]],['c',[c]]])];
  const [pooled]=identify(tables);
  for(const [key,p]of [['a',first],['b',inverse(first)],['c',second]]){
    const rows=pooled.get(key);
    assert.equal(rows.length,key==='c'?1:2);
    for(const r of rows)assert.deepEqual(displace(r.before,p),r.after);
    assert(partition(rows));
  }
  assert.equal(tables[0].get('a').length,1);
});

test('a conditional plan can revisit a placement at another phase',()=>{
  const ops=[{p:[0,2,1],when:0},{p:[1,0,2],when:1}];
  const solve=(budget,p=2)=>arrange([[0]],ops,[[1]],budget,undefined,100,p);
  assert(!solve(1));
  assert(!solve(2,1));
  const result=solve(2);
  assert.deepEqual(result.path.map(t=>t.command.when),[0,1]);
  assert.deepEqual(result.path.map(t=>t.edge.state),[[[0]],[[1]]]);
});

test('a side observation is scored but cannot teach the following step',()=>{
  const scene=a=>scan([Array(9).fill(0),[0,a[0],0,a[1],0,a[2],0,a[3],0],Array(9).fill(0)]);
  const s=scene(v),after=scene(displace(v,first)),cmd={d:3};
  const a=experiment(s);
  assert(a.count>0);
  assert.deepEqual(a.ask(s,cmd),[]);
  a.observe(s,cmd,after);
  const q=a.ask(s,cmd);
  assert(q.length>0);
  const correct=a.reveal(q,after),erased=a.reveal(q,scene([3,3,3,5]));
  assert.equal(compare(correct).by[0].correct,q.length);
  assert.equal(compare(erased).by[0].correct,0);
  assert.equal(compare(a.reveal(q)).terminal,q.length);
  assert.deepEqual(a.ask(s,cmd),q);
});

test('contextual revision introduces no new demonstration or identity',async()=>{
  const pilot='factoredcontext',base='factoredcentres';
  assert(!configuration(base).conditionalEffects);
  assert(configuration(pilot).conditionalEffects);
  assert(!configuration(pilot+'withoutcontingencies').conditionalEffects);
  assert(configuration(pilot+'withoutcontexts').noContexts);
  assert(configuration(pilot+'withoutaliases').noAliases);
  assert(!configuration(pilot+'withoutinformation').informative);
  assert.equal(studentPolicy('factoredneutralallatcontext'),pilot);
  for(const code of ['LKEY','LP85','SS03']){
    assert.deepEqual(await trainingPacket(pilot,code),await trainingPacket(base,code));
    assert.deepEqual(await trainingPacket('factoredneutralallatcontext',code),
      await trainingPacket('factoredneutralallatcentres',code));
  }
});
