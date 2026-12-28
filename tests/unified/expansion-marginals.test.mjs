import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {solve,support,minimize} from '../../src/gsa/factors/balance.mjs';
import {rotations} from '../../src/gsa/factors/junctions.mjs';
import {operate,viaFocus,spin,distributionTest,focusPath,extension} from '../../src/gsa/factors/propagation.mjs';
import {prefixDomain,marginTotals,aggregate,marginalPlan,reachRules} from '../../src/gsa/factors/marginal-plan.mjs';

function rectangle(n,m){
  const cells=Array.from({length:n*m},(_,i)=>({i,p:[i%n,Math.floor(i/n)]}));
  for(const t of cells)t.bbox=t.p.concat(t.p);
  const coord=i=>cells[i].p;
  const neighbor=(i,d)=>{
    const [x,y]=coord(i).map((v,j)=>v+d[j]);
    if(x>=0&&y>=0&&x<n&&y<m)return y*n+x;
  };
  const sides=cells.map(c=>[[0,-1],[1,0],[0,1],[-1,0]].map(d=>neighbor(c.i,d)));
  return {n,m,coord,cells,sides,neighbor};
}
const ring=[[0,1,1,0],[0,0,1,1],[1,1,0,0],[1,0,0,1]];
function cycle(){
  const g=rectangle(2,2),ports=ring.map((p,i)=>i?p:spin(p,-1));
  const cfg={g,sides:g.sides,sense:1,root:0,tree:false};
  const s={ports,focus:3,show:{active:[0,1,2,3],complete:false}};
  return {cfg,s};
}
test('network changes have a separate rollback',()=>{
  assert.deepEqual(configuration('factoredmarginalswithoutcompoundlimits'),configuration('factoredvectors'));
});
test('W114 M · controls can share one cyclic effect while selecting different scopes',()=>{
  const {cfg,s}=cycle();
  cfg.channels={5:{group:{3:[0,3]}}};
  const a=operate(cfg,s,{d:6,p:[1,1]}),b=operate(cfg,s,{d:5});
  assert.deepEqual(a.ports[3],b.ports[3]);assert.notDeepEqual(a.ports[0],b.ports[0]);
  assert.equal(a.ports[1],b.ports[1]);
  let r=s;
  for(let i=0;i<4;i++)r=operate(cfg,r,{d:5});
  assert.deepEqual(r.ports,s.ports);
});
test('W114 P · charge the focus path and verify the same result on the alternate channel',()=>{
  const {cfg,s}=cycle(),menu=[1,2,3,4,5],steps=[{to:0,box:cfg.g.cells[0].bbox}];
  const direct=viaFocus(cfg,s,steps,[6],1),r=viaFocus(cfg,s,steps,menu,3);
  assert.deepEqual(r.goal.ports,direct.goal.ports);assert(r.goal.show.complete);
  assert.deepEqual(r.steps.map(t=>t.command.d),[1,3,5]);
  assert.equal(viaFocus(cfg,s,steps,menu,2),undefined);
  assert.equal(focusPath(cfg.g,3,0,[2,4,5]),undefined);
});
test('W115 M · one-sided reach need not imply reciprocal connectivity or a sealed edge',()=>{
  const {sides}=rectangle(3,1);
  const ports=[[0,1,0,0],[0,1,0,0],[0,0,0,1]];
  const read=mode=>distributionTest(sides,ports,{mode});
  assert.deepEqual(read('out').active,[0,1,2]);
  assert(!read('out').complete);assert(!read('out').sealed);
  assert.deepEqual(read('reciprocal').active,[0]);
  const several=distributionTest(sides,ports,{sources:[0,2],closed:false,connected:false});
  assert(several.complete);assert(!several.connected);
});
test('W115 P · removing an incidence and reconnecting a loop separates reach from closure',()=>{
  const {cfg,s}=cycle(),before=distributionTest(cfg.sides,s.ports);
  assert(before.connected&&before.covered&&!before.sealed);
  const after=distributionTest(cfg.sides,ring);
  assert(after.complete);assert.equal(after.cycles,1);
  assert(!distributionTest(cfg.sides,ring,{cycles:0}).complete);
});
test('W116 M · a temporary bridge may reach every site before terminal constraints hold',()=>{
  const {cfg,s}=cycle();
  cfg.spread={sources:[0],closed:true,cycles:1};
  const open=operate(cfg,s,{d:6,p:[0,0]});
  assert(open.show.complete);
  const alternate=operate(cfg,open,{d:6,p:[0,0]});
  assert.equal(alternate.show.active.length,4);
  assert(!alternate.show.complete);
});
test('W116 P · a legal reorientation can remove the provisional defect in a ring with no endpoint',()=>{
  const {cfg,s}=cycle(),net={sides:cfg.sides,ports:s.ports,bg:0,leaks:2};
  assert(!rotations(cfg.g,net,1));
  const plan=rotations(cfg.g,net,1,1,false,true);
  assert.equal(plan.steps.length,1);assert(plan.proof.optimal);
  const actual=operate(cfg,s,plan.steps[0].command);
  assert(actual.show.complete);assert.equal(actual.show.cycles,1);
});
test('W197 M · sparse terms are shared by all axes, including zero margins',()=>{
  const g=rectangle(3,2);
  const row=prefixDomain([0,3,4],i=>[[g.coord(i)[0],1],[3+g.coord(i)[1],1],[5,2]]);
  assert.deepEqual(aggregate([row[0]],6),[0,0,0,0,0,0]);
  assert.deepEqual(aggregate([row[3]],6),[2,1,0,1,2,6]);
  assert.deepEqual(aggregate([row[2]],6),[2,0,0,1,1,4]);
});
test('W197 P · conservation can disprove several simultaneous margins before placement',()=>{
  assert(!marginTotals([[0,2],[2,1]]).possible);
  assert(marginTotals([[0,[1,2]],[[0,1],1]]).possible);
  const paths=[[0,1],[2,3]],rows=paths.map(x=>prefixDomain(x,i=>[[i%2,1],[2+(i>>1),1]]));
  const p=marginalPlan(rows,[[2],[0],[1],[1]],2);
  assert.deepEqual(p.choice.map(x=>x.address),[0,2]);assert.equal(p.cost,2);
  assert(marginalPlan(rows,[[0],[2],[1],[1]],2).unsatisfied);
});
test('W198 M · an intermediate rank can remove the distal suffix in one action',()=>{
  const p=[8,4,7,5,1];
  const first=extension([p],[0],5),back=extension([p],first.next,4);
  assert.deepEqual(first.next,[4]);assert.deepEqual(back.next,[1]);
  const items=prefixDomain(p,k=>[[0,k]],{from:4});
  assert.equal(items[1].address,4);assert.equal(items[4].cost,0);
  assert.deepEqual(items[1].prefix,[8]);
});
test('W198 P · keep alternatives under missing evidence and discriminate a prefix by retraction',()=>{
  const path=[2,5,8],test=seen=>reachRules(path,[{at:8},{at:5,seen}]);
  assert.equal(test(undefined).length,3);
  assert.deepEqual(test([2]),['prefix']);
  assert.deepEqual(test([5,8]),['suffix','independent']);
});
const bit=(...axes)=>[{cost:0,terms:[]},{cost:1,terms:axes.map(k=>[k,1])}];
test('W199 M · individually satisfiable margins can be globally inconsistent',()=>{
  const d=[bit(0,1),bit(1,2),bit(0,2)],bounds=[[1],[1],[1]];
  for(let i=0;i<3;i++)assert(solve(d,bounds.map((v,j)=>i===j?v:[0,2])));
  const q=support(d,bounds);assert(q.unsatisfied);assert(!q.cut);
});
test('W199 P · remove only unsupported values, never the unresolved tail of a bounded search',()=>{
  const d=[bit(0,1),bit(1,2),bit(0,2)],bounds=[[1],[1],[0,1]];
  const q=support(d,bounds);
  assert.deepEqual(q.open.map(r=>r.map(t=>t.cost)),[[1],[0],[0]]);
  const early=support([bit(0),bit(0),bit(0)],[[1,2]],{limit:1});
  assert(early.cut);assert(early.open.every(row=>row.length===2));
});
test('W200 M · deliberate nonparticipation is a valid zero-cost option',()=>{
  const rows=[[0,1],[2,3]].map(path=>prefixDomain(path,()=>[[0,1]]));
  const p=marginalPlan(rows,[[2]],2);
  assert.equal(p.cost,1);assert.equal(p.proof.unused,1);
  assert.equal(marginalPlan(rows,[[2]],2,{all:true}).cost,2);
});
test('W200 P · price an optional assignment independently from search order',()=>{
  const d=[bit(0),bit(0),bit(0)];
  d.forEach(([off,on],i)=>{on.cost=1+i});
  const solve=xs=>minimize(xs,[[1]],{price:t=>t.cost});
  assert.equal(solve(d).cost,1);assert.equal(solve(d.reverse()).cost,1);
  assert(solve(d).optimal);
  const early=minimize(d,[[1]],{price:t=>t.cost,limit:1});
  assert(early.cut&&!early.optimal&&!early.unsatisfied);
});

test('support and minimum cost agree with enumeration under signed coupled constraints',()=>{
  for(let seed=1;seed<=90;seed++){
    const d=Array.from({length:4},(_,i)=>Array.from({length:3},(_,j)=>({
      cost:(seed*i+3*j+i)%7,terms:[[0,(seed+j*i+2*j)%4-2],[1,(seed+3*i+2*j)%5-2]]
    })));
    const limits=[[-1,1],[seed%4-2]];
    const feasible=d.reduce((rows,domain)=>rows.flatMap(a=>domain.map(b=>a.concat(b))),[[]]).filter(v=>{
      const [x,y]=aggregate(v,2);
      return x>=-1&&x<=1&&y===limits[1][0];
    });
    const a=minimize(d,limits,{price:t=>t.cost}),b=support(d,limits);
    assert(!a.cut&&!b.cut);
    assert.equal(a.unsatisfied,!feasible.length);
    assert.equal(b.unsatisfied,!feasible.length);
    if(!feasible.length)continue;
    assert.equal(a.cost,Math.min(...feasible.map(v=>v.reduce((n,t)=>n+t.cost,0))));
    for(const [i,row] of d.entries())assert.deepEqual(b.open[i],row.filter(t=>feasible.some(x=>x[i]===t)));
  }
});
