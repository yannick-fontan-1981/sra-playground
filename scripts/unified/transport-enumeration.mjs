// Constructed symbolic worlds. Enumerate the physical solutions and a
// deliberately weaker relation separately, before scoring exclusions.
import assert from 'node:assert/strict';
import {indices} from '../../src/gsa/factors/collections.mjs';
import {reserveRoute} from '../../src/gsa/factors/reserved-route.mjs';
import {reservePrefixes} from '../../src/gsa/factors/reserved-prefixes.mjs';
import {incidenceCapacity} from '../../src/gsa/incidence-capacity.ts';
import {digest} from './harness.mjs';

const order=xs=>[...xs].sort((a,b)=>a-b);
function permutations(rows,visit,prior=[]){
  if(prior.length===rows.length){visit(prior);return}
  for(const k of rows[prior.length])if(!prior.includes(k))permutations(rows,visit,[...prior,k]);
}
function walks(rows,start,goal,visit,prior=[start]){
  const last=prior.at(-1);
  if(last===goal){
    if(prior.length===rows.length)visit(prior);
    return;
  }
  for(const k of rows[last])if(!prior.includes(k))walks(rows,start,goal,visit,[...prior,k]);
}
export function routeCase({size:n,draw,shuffle,index}){
  const points=shuffle(indices(n)),start=points[0],goal=points.at(-1),open=new Set(points.slice(1));
  const sources=points.slice(0,-1);
  const edges=indices(n).map(()=>[]);
  const link=(a,b)=>{if(!edges[a].includes(b)&&a!==b)edges[a].push(b)};
  const category=index%4;
  if(category===0){
    // A feasible injection with an isolated cycle and no complete walk.
    link(start,goal);
    const body=points.slice(1,-1);
    body.forEach((a,i)=>link(a,body[(i+1)%body.length]));
  }else{
    for(const i of points)for(const j of points)if(draw(10)<4)link(i,j);
    if(category===1)for(const [i,a] of sources.entries())link(a,points[i+1]);
    if(category===2)edges[sources[draw(sources.length)]]=[];
  }
  const input={edges,start,goal};
  const actual=reserveRoute(edges.map(row=>row.map(to=>({to}))),start,goal,open);
  assert(actual);
  const solutions=[],supports=sources.map(()=>new Set());
  let assignments=0;
  const rows=sources.map(t=>edges[t].filter(j=>open.has(j)));
  permutations(rows,p=>{
    assignments++;
    p.forEach((v,k)=>supports[k].add(v));
  });
  walks(edges,start,goal,p=>solutions.push(p));
  assert.equal(!!actual.impossible,assignments===0);
  function cut(proof){
    const {needs,offers,from,to}=proof;
    assert(needs.length>offers.length);
    assert.equal(new Set(needs).size,needs.length);
    assert(needs.every(i=>i!==from&&sources.includes(i)));
    if(from!=null)assert(edges[from].includes(to)&&open.has(to));
    const available=new Set(needs.flatMap(v=>edges[v].filter(t=>t!==to&&open.has(t))));
    assert.deepEqual(order(available),order(offers));
  }
  if(actual.impossible)cut(actual.impossible);
  if(actual.example)cut(actual.example);
  if(!actual.impossible){
    for(const [i,source] of sources.entries())
      assert.deepEqual(order(actual.supported[source].map(t=>t.to)),order(supports[i]));
  }
  const used=new Set();
  for(const p of solutions)for(let i=0;i+1<n;i++){
    assert(actual.supported[p[i]].some(t=>t.to===p[i+1]));
    used.add(p[i]+'/'+p[i+1]);
  }
  const relaxed=supports.reduce((v,t)=>v+t.size,0);
  return {input,forecast:digest(actual),paths:solutions.length,assignments,refused:actual.refused??0,
    rejected:!!actual.impossible,unresolved:!!assignments&&!solutions.length,extra:relaxed-used.size,
    cut:actual.impossible??actual.example??null};
}

function product(rows,visit,previous=[]){
  if(rows.length===previous.length){visit(previous);return}
  for(const item of rows[previous.length])product(rows,visit,previous.concat(item));
}
export function prefixCase({size:n,draw,shuffle,index}){
  const cells=indices(n),m=2+draw(Math.min(n-1,3));
  const coords=cells.map(()=>[draw(m),draw(m)]);
  const paths=[];
  const next=shuffle(cells);
  while(next.length)paths.push(next.splice(0,Math.min(next.length,1+draw(3))));
  const domains=paths.map(path=>indices(path.length+1)
    .filter(k=>!k||k===path.length||draw(4))
    .map(end=>({end,prefix:path.slice(0,end)})));
  function margins(list){
    const totals=[Array(m).fill(0),Array(m).fill(0)];
    for(const i of list)for(const a of [0,1])totals[a][coords[i][a]]++;
    return totals;
  }
  const desired=index%4===0?cells.filter(()=>draw(2)):
    domains.flatMap(row=>row[draw(row.length)].prefix);
  const [x,y]=margins(desired);
  if(index%4===2)x[draw(m)]++;
  if(index%4===3){
    const k=y.findIndex(t=>t>0);
    if(k>=0){y[k]--;y[(k+1)%m]++}
  }
  const input={coords,domains,x,y};
  const assignment=incidenceCapacity(coords,x,y);
  const result=reservePrefixes(domains,i=>coords[i],x,y);
  assert(assignment&&result);
  const same=active=>{
    const [a,b]=margins(active);
    return a.every((v,i)=>v===x[i])&&b.every((v,i)=>v===y[i]);
  };
  const sets=[];
  for(let mask=0;mask<2**n;mask++){
    const active=cells.filter(i=>mask&(1<<i));
    if(same(active))sets.push(active);
  }
  assert.equal(assignment.possible,sets.length>0);
  if(sets.length){
    assert.deepEqual(assignment.active,cells.filter(t=>sets.every(s=>s.includes(t))));
    assert.deepEqual(assignment.inactive,cells.filter(t=>sets.every(s=>!s.includes(t))));
  }
  const exact=[];
  product(domains,rows=>{
    if(same(rows.flatMap(t=>t.prefix)))exact.push(rows.map(t=>t.end));
  });
  if(result.impossible)assert.equal(exact.length,0);
  const priority=result.proof?.priority;
  if(priority){
    const {k,site,expect,rivals,separates}=priority;
    assert.equal(result.open[k].length,1);
    const path=paths[k],i=path.indexOf(site);
    assert(i>=0);
    assert.deepEqual(expect,path.slice(0,i+1));
    assert.deepEqual(rivals,{local:[site],suffix:path.slice(i),whole:path});
    assert.deepEqual(separates,Object.keys(rivals).filter(key=>digest(rivals[key])!==digest(expect)));
  }
  for(const witness of exact){
    assert(witness.every((v,i)=>result.open[i].some(t=>v===t.end)));
    if(priority)assert.equal(witness[priority.k],priority.expect.length);
  }
  const kept=result.open?.reduce((k,row)=>k+row.length,0)??0;
  const possible=paths.reduce((k,_,i)=>k+new Set(exact.map(t=>t[i])).size,0);
  return {input,forecast:digest([assignment,result]),assignments:sets.length,solutions:exact.length,
    rejected:!!result.impossible,unresolved:!result.impossible&&!exact.length,
    lostOrder:!!sets.length&&!exact.length,extra:kept-possible,priority:!!priority,
    removed:result.proof?.rounds.reduce((t,r)=>t+r.removed,0)??0};
}
