import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {center,recover,sample} from '../../src/gsa/knowledge/common/interrupted-dividers.mjs';
import {realize,fits,strata,infer} from '../../src/gsa/knowledge/common/supported-patterns.mjs';
import {select,index,done,exposed} from '../../src/gsa/knowledge/common/competing-completions.mjs';
import {convention} from '../../src/gsa/knowledge/common/projected-sequences.mjs';
import {derive,asset} from '../../scripts/unified/transmission/pattern-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/patterns.mjs';
import {read} from '../../scripts/unified/harness.mjs';
function room(values={}){
  const cost=measure({...initialEffort(),...values},{direct:true});
  return {cost,g:generation(cost,'unit')};
}

const dim={n:5,m:4,flip:false,bar:2,ink:1};
const show=(members,fill=0)=>Array.from({length:20},(_,i)=>members.includes(i)?7:fill);
const examples=[show([11,16]),show([16,17])];
function diagram(orient=false){
  const image=Array.from({length:32},()=>Array(32).fill(0));
  const point=(u,v,c)=>{if(orient)image[u][v]=c;else image[v][u]=c};
  for(let y=0;y<15;y++)for(let x=0;x<19;x++){
    const a=Math.floor(y/4)*5+Math.floor(x/4);
    point(x+6,y+8,x%4===3?1:y%4===3?2:examples[0][a]);
  }
  return scan(image);
}
test('interrupted boundaries identify rectangular fields along either image axis',()=>{
  for(const rotated of [false,true]){
    const s=diagram(rotated),{g}=room(),fields=recover(s,g);
    assert.equal(fields.length,1);
    const [f]=fields;
    const [data]=sample(s,fields,g);
    assert.equal(f.n,rotated?4:5);
    assert.equal(f.m,rotated?5:4);
    for(const [i,c]of data.entries()){
      const [x,y]=center(f,i);
      assert.equal(c,s.rows[y][x]);
      const r=i%f.n,b=Math.floor(i/f.n);
      assert.equal(c,examples[0][rotated?5*r+b:i]);
    }
  }
  assert(!recover(diagram(),room({edges:3}).g));
});
test('a field without variation cannot teach the order or the increment',()=>{
  assert(!infer(dim,[examples[0]],room().g));
  assert(!infer(dim,[...examples,show([10,13])],room().g));
  assert(!infer(dim,[examples[0],examples[0]],room().g));
  assert(!fits(strata(dim,[0,1]),[show([6,11])],0));
  const x=realize(dim,examples,room().g);
  assert.equal(x.size,3);
  assert.deepEqual(x.template.order,[0,1]);
  assert.equal(x.goals.length,22);
  assert.equal(realize(dim,examples,room().g,null,{literalMotif:true}),undefined);
  assert.equal(realize(dim,[show([])],room().g),undefined);
  assert.equal(realize(dim,[show([])],room().g,x.template).fresh,false);
  assert(!realize({...dim,bar:8},[show([])],room().g,x.template));
});
test('the procedure belongs to a commitment. Restoration or a broken episode revokes it',()=>{
  const x=realize(dim,examples,room().g),cell=convention();
  cell.settle(x,room().cost);
  cell.boundary(false);
  assert(!cell.read());
  x.projection={finish:true};
  cell.settle(x,room().cost);
  cell.boundary(false);
  assert.deepEqual(cell.read(),x.template);
  assert(!('marks' in cell.read()));
  cell.settle(x,room().cost);
  cell.boundary(true);
  assert(!cell.read());
});
test('completion and denial on a non-geometric hypergraph, including a costly false analogy',()=>{
  const graph=index([[2,3],[0,1,4],[1,4,3]],5,room().g),parts=[[0,2],[3,1],[4]];
  const deny=[1,0,-1,0,0],win=[-1,0,1,0,0];
  assert.deepEqual(exposed(parts,deny),[3,4]);
  const guard=select(graph,parts,deny,room().cost,4);
  assert.equal(guard.site,3);
  assert(guard.defense);
  assert(!select(graph,parts,deny,room().cost,4,{solo:true}).defense);
  const capture=select(graph,parts,win,room().cost,4);
  assert(capture.ready);
  assert(done(graph.groups,win.with(capture.site,1),1));
  const both=index([[0,2],[1,3]],4,room().g),q=[[0,2],[1,3]];
  const r=select(both,q,[1,-1,0,0],room().cost,1);
  assert.equal(r.site,2);
  assert.deepEqual(r.block,[3]);
  assert(r.ready);
});
test('bounded opposed sequences debit one search, never invent a successor beyond the budget',()=>{
  const x=realize(dim,examples,room().g),s=x.marks[0].map(()=>0);
  const graph=index(x.goals,s.length,room().g);
  const {cost}=room({search:41,walks:3});
  const q=select(graph,x.parts,s,cost,4);
  const {spent}=cost.report();
  assert.equal(spent.walks,1);
  assert.equal(spent.search,q.stats.opened);
  assert.equal(spent.edges,q.stats.edges);
  assert(q.stats.limited&&q.first.includes(q.site));
  assert(!select(graph,x.parts,s,room({edges:2}).cost,4));
  assert(!select(graph,x.parts,s,room().cost,0));
  assert.deepEqual(s,Array(s.length).fill(0));
});

test('examiner provenance, new lessons and isolated room controls are separate',()=>{
  const data=read(asset);
  const {lessons,result}=derive(data.sources);
  assert.deepEqual(lessons,paired.active.lessons);
  assert.deepEqual(result,data.result);
  assert.deepEqual(contrast.neither.lessons,contrast.previous.lessons);
  assert.deepEqual(paired.active,paired.restart);
  assert.equal(paired.empty.lessons.length,0);
  assert(!JSON.stringify(lessons).includes('CONN'));
  assert.equal(lessons.length,contrast.previous.lessons.length+2);
});
