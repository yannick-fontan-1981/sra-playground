// Diagnostic only. Compute all access changes before projecting onto a
// particular pair of beneficiaries. Keep simulations separate from trials.
import assert from 'node:assert/strict';
import {evidence,digest,read,save} from './harness.mjs';
import {archive} from './widening-combinations.mjs';
import {conditionalRelation,commonOutputs,changes,holds} from '../../src/gsa/factors/conditional-relation.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';

const byNumber=(a,b)=>a-b;
const combinations=n=>Array.from({length:2**n},(_,j)=>Array.from({length:n},(_,k)=>k).filter(k=>j>>k&1));
function relation(model,marks){
  const {vertices,next}=model,edges=[...next].flatMap(([a,row])=>[...row].map(b=>[a,b]));
  const gates=new Map(marks.map((x,i)=>[x,[i]]));
  assert.equal(gates.size,marks.length);
  const table=conditionalRelation(vertices,edges,gates);
  assert(table.complete);
  return {table,marks,edges};
}
function count(model,frame){
  const {table}=frame;
  const permit=terms=>holds(terms);
  const cells=model.initial.map(v=>table.rows.get(v));
  const common=commonOutputs(cells);
  return {sizes:cells.map(r=>[...r.values()].filter(permit).length),
    common:[...common.ways.values()].filter(permit).length,needs:common.needs};
}
function difference(model,a,b){
  const stable=model.vertices.filter(x=>!a.marks.includes(x)&&!b.marks.includes(x));
  const {opened,lost}=changes(a.table,b.table,stable);
  assert((opened.length%2===0)&&(lost.length%2===0));
  return {stable:stable.length,opened:opened.length/2,lost:lost.length/2};
}
function reach(model,start,stay){
  const visited=new Map([[start,0]]);
  for(const [v,d] of visited)for(const w of model.next.get(v))
    if(!stay.includes(w)&&!visited.has(w))visited.set(w,d+1);
  return visited;
}
function parts(model,frame){
  const other=new Set(model.vertices.filter(x=>!frame.marks.includes(x)));
  const sizes=[];
  for(const x of other){
    const region=reach(model,x,frame.marks);
    sizes.push(region.size);
    for(const y of region.keys())assert(other.delete(y));
  }
  return sizes.sort(byNumber);
}
export function verify(model,frame){
  let checks=0;
  for(const allowed of combinations(frame.marks.length)){
    const blocked=frame.marks.filter((_,i)=>!allowed.includes(i));
    for(const [a,row] of frame.table.rows){
      const predicted=[...row.keys()].filter(x=>holds(row.get(x),allowed)).sort(byNumber);
      const direct=derive('reach',[a],{edges:frame.edges,blocked});
      assert.deepEqual(predicted,direct);
      checks++;
    }
  }
  return checks;
}
function options(model,frame,index){
  // Retain just distances. No plan, command sequence or route.
  const fixed=frame.marks.filter((_,i)=>i!==index).concat(model.initial);
  const trials=[];
  for(const [x,distance] of reach(model,frame.marks[index],fixed)){
    if(!distance)continue;
    const other=relation(model,frame.marks.with(index,x));
    const delta=difference(model,frame,other);
    trials.push({distance,...delta,...count(model,other)});
  }
  const useful=trials.filter(t=>t.opened&&!t.lost);
  const sizes=count(model,frame).sizes;
  return {other:trials.length,improvements:useful.length,
    min:useful.length?Math.min(...useful.map(t=>t.distance)):null,
    invisible:useful.filter(t=>t.sizes.every((v,i)=>v===sizes[i])).length,
    largest:Math.max(0,...useful.map(t=>t.opened)),
    widerOnly:trials.filter(t=>t.opened&&t.lost).length};
}
export function measure(data){
  const {model,p,graph,known,sources}=data,{vertices,next}=model;
  assert([...next].every(([x,edges])=>[...edges].every(y=>next.get(y).has(x))));
  const undirected=[...next.values()].reduce((n,s)=>n+s.size,0)/2;
  const frames=graph.steps.map(t=>relation(model,t.occupied));
  let verified=0;
  const steps=frames.map((frame,i)=>{
    const t=count(model,frame);
    assert.deepEqual(t.sizes,graph.steps[i].sizes);
    assert.deepEqual(t.common,graph.steps[i].common);
    verified+=verify(model,frame);
    return {i,remaining:graph.steps[i].remaining,parts:parts(model,frame),...t,
      ...(i?difference(model,frames[i-1],frame):{})};
  });
  const blocks=p.blocks.map(({begin,end},i)=>{
    const before=frames[begin-p.base],after=frames[end-p.base];
    return {i,fromStart:options(model,frames[0],i),before:options(model,before,i),
      observed:{moves:end-begin-1,...difference(model,before,after)}};
  });
  const combinations=known.map(({method,ref,marks})=>({method,ref,...count(model,relation(model,marks))}));
  return {sources,vertices:vertices.length,undirected,verified,steps,blocks,combinations};
}
if(import.meta.main){
  const results=measure(archive());
  const file=evidence+'U253d-structure.json.gz';
  const proof=digest(results);
  if(process.argv[2]==='--write')save(file,{results,proof});
  else assert.equal(process.argv[2],'--check');
  assert.deepEqual(read(file),{results,proof});
  console.log(proof,results.vertices,results.undirected,results.verified);
  for(const {i,sizes,common,needs,opened,lost,parts,remaining} of results.steps)
    console.log(i,sizes.join('/'),common,JSON.stringify(needs),opened,lost,parts.join('/'),remaining);
  for(const row of results.blocks)console.log(JSON.stringify(row));
}
