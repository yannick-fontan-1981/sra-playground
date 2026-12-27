import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Inferences} from '../../src/gsa/factors/inferences.mjs';
import {ContactStudy} from '../../src/gsa/factors/contact-study.mjs';
import {boardHypotheses,occupancy} from '../../src/gsa/factors/phase-board.mjs';
import {captureSearch,crossings,sign} from '../../src/gsa/factors/line-contact.mjs';
import {chart} from '../../src/gsa/factors/lattice-chart.mjs';
import {coordinates} from '../../src/gsa/factors/cartesian.mjs';

const addr=JSON.stringify;
const p=i=>addr([i,0]);
const field={cells:new Map(Array.from({length:7},(_,i)=>[p(i),{}]))};
const law={dirs:[[1,0],[-1,0]],rank:0,paired:new Map(),paint:null,goal:null};
const bodies=(...positions)=>new Map(positions.map(i=>[p(i),[11,0]]));
const simple=(start,m=field,h=law,left=12,available=[])=>captureSearch(m,h,start,new Set(available),left);

test('a single contact has a real price and a support gap blocks an extended ray',()=>{
  const a=bodies(0,1);
  const r=simple({bodies:a});
  assert.equal(r.cost,2);
  assert.equal(r.path[0].victim,p(1));
  assert.equal(simple({bodies:a},field,law,1).path,undefined);
  const focus=p(0);
  assert.equal(simple({bodies:a,focus},field,law,1,[p(2)]).cost,1);
  assert.equal(simple({bodies:a,focus},field,law,1,[]).path,undefined);
  const b=bodies(0,3,6);
  b.get(p(0))[1]=1;
  const targets=(s,h)=>[...crossings(s,h,b,p(0))].map(t=>t.click);
  assert.deepEqual(targets(field,law),[p(4),p(5)]);
  assert.deepEqual(targets(field,{...law,shortOnly:true}),[]);
  const cells=new Map(field.cells);
  cells.delete(p(2));
  assert.deepEqual(targets({cells},law),[]);
  assert.equal(a.size,2);
});
test('pairing is evaluated after removal and transformation acts at the final site',()=>{
  const paired=new Map([[p(2),p(1)],[p(1),p(2)]]);
  const start={bodies:bodies(0,1)};
  const h={...law,paired,paint:{k:p(1),ink:8},goal:8};
  const end=simple(start,field,h).path[0];
  assert.equal(end.click,p(2));
  assert.equal(end.end,p(1));
  assert.deepEqual(end.state.bodies.get(p(1)),[8,0]);
  paired.set(p(2),p(3));
  assert.equal([...crossings(field,h,bodies(0,1,3),p(0))].length,0);
});
test('a common contact plan transports to other square, oblique and sheared bases',()=>{
  for(const [u,v]of [[[6,0],[0,6]],[[4,-2],[4,2]],[[7,1],[-1,3]],[[1,4],[1,-4]]]){
    const positions=Array.from({length:12},(_,i)=>[i%4,Math.floor(i/4)]);
    const m=chart(positions.map(([i,j])=>u.map((x,k)=>x*i+v[k]*j)),[u,v]);
    const cells=new Map(positions.map(q=>[addr(q),m.project(q)]));
    const a=bodies(0,1);
    a.set(addr([2,1]),[11,0]);
    const r=simple({bodies:a},{cells},{...law,dirs:m.neighbours});
    assert.equal(r.cost,3);
    assert.deepEqual(r.path.map(t=>m.locate(cells.get(t.click))),[[2,0],[2,2]]);
  }
});
const images=read(evidence+'U198b-frames.json.gz').find(r=>r.code==='DAME').grids.map(g=>
  g.match(/.{64}/g).map(r=>[...r].map(x=>parseInt(x,16))));
test('primary evidence for a landing is independent from a lexical and temporal dictionary',()=>{
  const s=scan(images[0]);
  const trial=name=>{
    const a=new Inferences([],configuration(name));
    return a.probes.find(t=>t instanceof ContactStudy)?.propose(s,[6,7],15);
  };
  assert(!trial('factoredlattice'));
  assert(!trial('factoredcrossingwithoutcrossingplan'));
  assert(!trial('factoredcrossingwithoutphaseaxes'));
  const first=trial('factoredcrossing');
  assert(first);
  assert.deepEqual(first.proof,trial('factoredcrossingwithoutglyphslexicongridframeslatticebuild').proof);
  assert.equal(first.proof.phase,'selection');
  assert.equal(first.proof.before,first.proof.after);
  assert(first.proof.forecast.offered.length);
  assert(!first.terminal);
});
test('a missing predicted invitation triggers retraction before any displacement',()=>{
  const s=scan(images[0]),study=new ContactStudy();
  const t=study.propose(s,[6],12);
  assert(!study.effect(s,t));
  const report=study.observe(s,s,t.command,false,t);
  assert.deepEqual(report,{ok:false,identities:true,invitations:false});
  assert(!study.propose(s,[6],11));
  const b={left:10,canUndo:true,canReset:true,o:{frame_hash:'after'}};
  assert.equal(study.recovery(b,{hash:'opening'},{hash:'before'}).host,'undo');
  assert(!study.recovery(b,{hash:'opening'},{hash:'after'}));
});
test('a new orientation and palette preserve the observed identities across six openings',()=>{
  for(const swap of [false,true])for(const reverseX of [false,true])for(const reverseY of [false,true]){
    const v=coordinates({swap,reverseX,reverseY},64,64);
    for(const [j,rows]of images.entries()){
      const s=scan(v.raster(rows).map(row=>row.map(c=>23-c)));
      const [m]=boardHypotheses(s);
      const state=occupancy(s,m);
      assert.equal(sign(state.bodies),sign(m.bodies));
      assert.equal(state.bodies.size,[5,7,7,8,8,9][j]);
      const path=new ContactStudy().propose(s,[6],20);
      assert.equal(path.proof.remaining,[6,8,10,10,11,14][j]);
    }
  }
});
