import assert from 'node:assert/strict';
import test from 'node:test';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {scan,key,at} from '../../src/gsa/factors/scene.mjs';
import {coordinates} from '../../src/gsa/factors/cartesian.mjs';
import {wireLattices} from '../../src/gsa/factors/lattice-wires.mjs';
import {chart,wireBoards,wireChart,interleavedBoards} from '../../src/gsa/factors/lattice-chart.mjs';
import {compasses,footprints} from '../../src/gsa/factors/lattice-controls.mjs';

const examples=read(evidence+'U198b-frames.json.gz');
const open=code=>examples.find(t=>t.code===code).grids.map(g=>
  g.match(/.{64}/g).map(row=>[...row].map(q=>parseInt(q,16))));
function* views(){
  for(const swap of [true,false])for(const reverseX of [true,false])for(const reverseY of [true,false])
    yield coordinates({swap,reverseX,reverseY},64,64);
}

test('a ray on a partial lattice stops at a missing support in either direction',()=>{
  const p=[15,23],a=[5,-3],b=[4,7];
  const map=chart([p,at(p,a),at(p,a,3),at(p,b),at(p,b,-1)],[a,b]);
  assert.deepEqual(map.difference(at(p,b),at(p,a)),[1,-1]);
  assert.equal(map.difference(p,[15,22]),undefined);
  assert.deepEqual(map.ray([0,0],[1,0]),[[1,0]]);
  assert.deepEqual(map.ray([3,0],[-1,0]),[]);
  assert.deepEqual(map.ray([0,-1],[0,1]),[[0,0],[0,1]]);
  assert.deepEqual(map.ray([0,0],[0,0]),[]);
});
test('a disconnected mark cannot enlarge the support of an inferred wire board',()=>{
  const a=[3,-1],b=[3,1],points=[];
  for(let i=0;i<=10;i++)for(let j=0;j<=8;j++)
    if(i%2===0||j%2===0)points.push(at(at([1,18],a,i),b,j));
  const mesh=wireLattices(points)[0];
  const z=wireChart([...points,[1000,999]],mesh);
  assert.equal(z.field.length,20);
  assert.equal(z.observed,20);
  assert(z.field.every(t=>t.intact&&t.corners===4));
});
test('the support fixes four independent directions before a command is issued',()=>{
  const maps=open('STCK');
  for(const [i,rows]of maps.entries())for(const view of views()){
    const s=scan(view.raster(rows).map(row=>row.map(c=>23-c)));
    const [w]=[...wireBoards(s)].sort((a,b)=>b.observed-a.observed);
    assert.equal(w.field.length,[25,25,49,30,36,42][i]);
    assert(w.field.some(t=>!t.intact));
    const all=[...compasses(s,w)];
    assert.equal(all.length,1);
    const [u]=all;
    const f=footprints(s,w,u);
    assert.equal(f.filter(t=>t.ink===u.actor).length,1);
    assert.equal(f.length,[2,2,3,2,2,5][i]);
    assert.equal(u.labels.length,[5,6,5,5,6,6][i]);
    assert.deepEqual(new Set(u.labels.filter(t=>t.step).map(t=>key(t.step))),new Set(w.map.axes.map(key)));
    const damaged=s.rows.map(t=>t.slice());
    const [x,y]=at(u.labels[0].p,u.labels[0].step,.5);
    damaged[y][x]=w.ink;
    assert.equal([...compasses(scan(damaged),w)].length,0);
  }
});
test('phase charts expose two separate address systems and admit no cross-phase difference',()=>{
  for(const rows of open('DAME'))for(const view of views()){
    const richness=t=>t.phases.reduce((n,q)=>n+q.sites.size,0);
    const [q]=[...interleavedBoards(scan(view.raster(rows)))].sort((a,b)=>richness(b)-richness(a));
    assert([25,36].includes(richness(q)));
    const [a,b]=q.phases;
    for(const p of a.sites.values())assert.equal(b.locate(p),undefined);
    for(const p of b.sites.values())assert.equal(a.locate(p),undefined);
  }
});
