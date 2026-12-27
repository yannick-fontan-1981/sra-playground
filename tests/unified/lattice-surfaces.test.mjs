import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {supports,examples} from '../../src/gsa/factors/lattice-surface.mjs';
import {infer,projection} from '../../src/gsa/factors/lattice-projection.mjs';
import {wireLattices} from '../../src/gsa/factors/lattice-wires.mjs';
import {phases} from '../../src/gsa/factors/lattice-phases.mjs';

const entries=read(evidence+'U198b-frames.json.gz');
const openings=code=>entries.find(r=>r.code===code).grids.map(grid=>
  grid.match(/.{64}/g).map(r=>[...r].map(x=>parseInt(x,16))));

test('the lattice lift is measured without a legend and is independent of colour names',()=>{
  for(const rows of openings('ISOS')){
    const [e]=examples(scan(rows));
    const blanked=rows.map((row,y)=>row.map((c,x)=>{
      const [l,t,r,b]=e.board;
      return x>=l&&x<=r&&y>=t&&y<=b?18-c:77;
    }));
    const s=scan(blanked);
    assert.equal([...examples(s)].length,0);
    const [z]=[...supports(s)].filter(o=>infer(o));
    assert.equal(z.anchors.length,16);
    assert.deepEqual(infer(z),infer(e));
    assert.deepEqual(infer(z),[[0,-6],[6,3],[-6,3]]);
    assert.equal(infer({...z,bases:[]}),undefined);
    const sides=z.sides.map(t=>({...t,cells:t.cells.concat([[500,-300]])}));
    assert.equal(infer({...z,sides}),undefined);
  }
});
test('depth disambiguates a screen coincidence on different projected bases',()=>{
  assert.equal(projection([[1,0],[0,1],[1,1]]),undefined);
  assert.equal(projection([[2,1],[4,2],[-6,-3]]),undefined);
  for(const axes of [[[0,4],[5,-2],[-5,-2]],[[4,5],[2,-4],[-6,-1]],[[4,0],[-2,8],[-2,-8]]]){
    const q=projection(axes);
    const p=[3,2,5],far=[4,3,6];
    assert.deepEqual(q.project(p),q.project(far));
    assert.deepEqual(q.cell(q.project(p),10),p);
    assert.deepEqual(q.cell(q.project(p),13),far);
    assert.equal(q.cell(q.project(p),11),undefined);
    assert.deepEqual(q.step(p,1),[3,3,5]);
  }
});
function mesh(a,b,u,v){
  const points=[];
  for(let j=0;j<=5*v;j++)for(let i=0;i<=5*u;i++){
    if(i%u===0||j%v===0)points.push([i*a[0]+j*b[0]+5,i*a[1]+j*b[1]-3]);
  }
  return points;
}
test('sampling on an edge and displacement between intersections are distinct lengths',()=>{
  for(const [a,b,u,v]of [[[2,-1],[2,1],2,2],[[1,0],[0,1],3,3],[[1,2],[-1,2],3,2]]){
    const points=mesh(a,b,u,v);
    const grids=wireLattices(points);
    const match=grids.find(t=>t.cells.length===25);
    assert(match);
    assert.equal(match.space.area,Math.abs(a[0]*b[1]-a[1]*b[0])*u*v);
    assert.equal(match.vertices.length,16);
  }
  assert.deepEqual(wireLattices(mesh([1,0],[0,1],1,1)),[]);
});
test('oblique edges, alternating floors and a contour projected from depth stay separate',()=>{
  for(const rows of openings('STCK')){
    const s=scan(rows);
    const [best]=[...s.kinds.values()].flatMap(g=>wireLattices(g.map(t=>t.p)))
      .sort((a,b)=>b.cells.length-a.cells.length);
    assert.deepEqual(best.space.basis.map(v=>v.join()).sort(),['4,-2','4,2']);
    assert.equal([...supports(s)].some(t=>infer(t)),false);
  }
  for(const rows of openings('DAME')){
    const s=scan(rows);
    assert([...phases(s)].some(p=>p.pitch===7));
    assert(![...s.kinds.values()].some(g=>wireLattices(g.map(t=>t.p)).length));
  }
});
