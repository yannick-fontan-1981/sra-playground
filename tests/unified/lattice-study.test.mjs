import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Inferences} from '../../src/gsa/factors/inferences.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {build,LatticeStudy,plan} from '../../src/gsa/factors/lattice-study.mjs';
import {compose} from '../../src/gsa/factors/lattice-growth.mjs';
import {projection,sample} from '../../src/gsa/factors/lattice-projection.mjs';
import {readings} from '../../src/gsa/factors/lattice-sampling.mjs';

const records=read(evidence+'U198b-frames.json.gz');
const images=records.find(t=>t.code==='ISOS').grids.map(grid=>
  grid.match(/.{64}/g).map(r=>[...r].map(x=>parseInt(x,16))));

test('a projected lattice has no lexical dependency',()=>{
  const s=scan(images[0]);
  const proposals=['factoredlattice','factoredlatticewithoutglyphslexicongridframes'].map(name=>{
    const options=configuration(name);
    const inference=new Inferences([],options);
    const study=inference.probes.find(t=>t instanceof LatticeStudy);
    assert(study);
    return study.propose(s,[6,7],8);
  });
  assert.deepEqual(proposals[0].proof,proposals[1].proof);
  assert.deepEqual(proposals[0].command,proposals[1].command);
  assert(!configuration('factoredlatticewithoutlatticebuild').lattice);
  assert(!configuration('factoredpolysemy').lattice);
  assert(!build(s,2,{sizes:[2]}));
  assert(!build(s,8,{sizes:[1]}));
  const doubled=scan(images[0].flatMap(row=>[0,1].map(()=>row.flatMap(x=>[x,x]))));
  const q=new LatticeStudy().propose(doubled,[6],8);
  assert.deepEqual(q.command.p.map(x=>Math.floor(x/2)),proposals[0].command.p);
});
test('a disproved placement proposes a bounded return and does not repeat',()=>{
  const before=scan(images[0]),study=new LatticeStudy();
  const q=study.propose(before,[6],12);
  assert.equal(study.effect(before,q),false);
  assert(!study.observe(before,before,q.command,false,q).ok);
  assert(!study.propose(before,[6],12));
  const b={left:4,canUndo:true,canReset:true,o:{frame_hash:'new'}};
  assert.equal(study.recovery(b,{hash:'start'},{hash:'old'}).host,'undo');
  assert.equal(study.recovery({...b,canUndo:false},{hash:'start'},{hash:'old'}).host,'reset');
  assert(!study.recovery(b,{hash:'start'},{hash:'new'}));
  study.boundary();study.restored();
  assert(!study.propose(before,[6],12));
});
test('screen coincidences can require different addresses, and budget truncation is explicit',()=>{
  const result=build(scan(images[4]),12,{sizes:[2]});
  assert(result);
  const {path,input,chart}=result;
  const j=path.findIndex((p,i)=>path.some((t,h)=>h<i&&t.origin.join()===p.origin.join()));
  assert(j>0);
  const earlier=path.find((t,i)=>i<j&&t.origin.join()===path[j].origin.join());
  assert.notDeepEqual(earlier.cell,path[j].cell);
  assert.notEqual(earlier.depth,path[j].depth);
  assert(!compose(input,chart,{unique:true}).solutions);
  assert.equal(compose(input,chart,{limit:1}).incomplete,true);
});
test('a different projected lattice supports a novel branch shape and a changed palette',()=>{
  // Two independent extensions of the same cell. Target sampling uses
  // three non-screen axes, a different size and arbitrary face labels.
  const axes=[[0,-4],[4,2],[-4,2]],colors=[21,42,81],space=projection(axes);
  const sides=axes.map((p,i)=>({mean:p.map(x=>x/2),cells:[p.map(x=>x/2)],p:p.map(x=>x/2),ink:colors[i]}));
  const target={a:8,b:5,tokens:[]};
  // Read the top diamond and the two lower half-faces analytically.
  const face=(x,y)=>{
    if(Math.abs(x)>4||Math.abs(y)>4-Math.abs(x)/2)return;
    return y<=-Math.abs(x)/2?21:x>0?42:81;
  };
  for(let y=1;y<10;y+=2)for(let x=1;x<16;x+=2){
    target.tokens.push(face(x-12,y-6)??face(x-4,y-6)??face(x-8,y-4));
  }
  const model={sides,anchors:[[30,20]],board:[0,0,60,50]};
  const input={target,sample:sample(axes),space,axes,colors,model};
  const [chart]=readings(input,[2]);
  const result=compose(input,chart);
  assert.equal(result.cost,3);
  const actions=plan(input,chart,result.solutions[0]);
  assert.equal(actions.length,3);
  assert.deepEqual(actions.slice(1).map(t=>t.from),[0,0]);
  assert.deepEqual(new Set(actions.slice(1).map(t=>t.ink)),new Set([42,81]));
});
