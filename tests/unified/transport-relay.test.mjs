import test from 'node:test';
import assert from 'node:assert/strict';
import {compile,evolve,project,complete,hit,pulses,signature} from '../../src/gsa/impulse-dynamics.mjs';
import {access,transfers} from '../../src/gsa/impulse-access.mjs';
import {planServices} from '../../src/gsa/impulse-goals.mjs';
import {experiment} from '../../src/gsa/impulse-experiments.mjs';

function field(parts,barrier=[],cycle=1){
  const w=15,h=9,tiles=new Uint8Array(w*h);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)tiles[x+y*w]=barrier.includes(x)?2:1;
  const m={w,h,delta:[0,-w,w,-1,1],tiles,parts:[],pumps:[],drivers:[],loads:[],
    s:{focus:0,p:[],time:0},cycle,reach:3,stroke:2,examined:0};
  for(const [kind,p,goal,extra] of parts){
    const idx=m.parts.length;
    m.parts.push({idx,kind,mask:[0],goals:[goal],...extra});
    m.s.p.push(p);
    m[kind].push(idx);
  }
  return compile(m);
}
test('project past a separator until every occupied point is clear',()=>{
  const m=field([['drivers',32,32],['loads',33,39,{mask:[0,1]}]],[6,7,8]);
  const z=evolve(m,m.s,4);
  assert.deepEqual(z.s.p,[32,39]);
  assert.equal(z.manual,'transmit');
  assert.equal(complete(m,z.s),true);
  assert.equal(project(m,m.s,1,4,12),42);
});
test('a control change leaves the source clocks untouched, even on a pulse boundary',()=>{
  const m=field([['drivers',31,32],['drivers',52,51],['pumps',50,null,{period:3,tick:2,d:4}]],[],3);
  const z=evolve(m,m.s,6);
  assert.deepEqual(pulses(m,z.s),[2]);
  assert.deepEqual(z.s.p,m.s.p);
  assert.equal(z.s.focus,1);
  assert.deepEqual(evolve(m,m.s,3).s.p,[31,53,50]);
  assert.notEqual(signature(m,m.s),signature(m,{...m.s,time:1}));
});
test('steps and impulses compose in physical order',()=>{
  const m=field([['drivers',53,48],['pumps',50,null,{period:2,tick:1,d:4}]],[],2);
  const z=evolve(m,m.s,3);
  assert.equal(z.manual,'stride');
  assert.equal(z.automatic[0].j,0);
  assert.equal(z.s.p[0],53);
  assert.equal(z.s.time,1);
});
test('empty silhouette corners and intersecting faces remain distinct',()=>{
  const m=field([['drivers',32,43],['loads',33,44,{mask:[1,15,16,17,31]}]]);
  assert.equal(hit(m,m.s,0,33),-1);
  assert.equal(hit(m,m.s,0,34),1);
  assert.equal(hit(m,m.s,0,48),1);
});
test('a second body in the line of fire suspends the extrapolation',()=>{
  const m=field([['drivers',32,44],['drivers',33,45],['loads',35,33]]);
  assert.equal(evolve(m,m.s,4),undefined);
});
test('an experiment can target another compartment before range is known',()=>{
  const m=field([['drivers',32,33],['drivers',34,39]],[6,7]);
  m.reach=undefined;
  assert.equal(experiment(m).op,4);
  m.s.p[0]++;
  assert.equal(experiment(m).why,'measure');
});
test('compute a relay and retain both final obligations',()=>{
  const m=field([['drivers',32,47],['drivers',34,41]],[6,7]);
  const a=m.parts[1];
  assert.equal(access(m,m.s,1,30).has(41),false);
  assert.equal(transfers(m,a,41).cost.get(a.zone[34]),1);
  const plan=planServices(m,18);
  assert.ok(plan.chain.some(e=>e.body===1&&e.source===0));
  const s=plan.actions.reduce((s,d)=>evolve(m,s,d).s,m.s);
  assert.ok(complete(m,s));
  assert.equal(planServices(m,1),undefined);
});
test('the last unit can carry a second body only if it has a clear landing',()=>{
  const m=field([['drivers',32,33],['loads',33,36],['drivers',36,37]]);
  const z=evolve(m,m.s,4);
  assert.equal(z.secondary,2);
  assert.deepEqual(z.s.p,[32,36,37]);
  m.parts[2].space[37]=0;
  assert.equal(evolve(m,m.s,4),undefined);
});
