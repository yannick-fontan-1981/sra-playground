import test from 'node:test';
import assert from 'node:assert/strict';
import { produce,multiset,preimage,applyRule,covers } from '../../src/gsa/production.mjs';
import { readProduction,readStock } from '../../src/gsa/resource-display.mjs';
import { compilePlan,predictBalance,locate } from '../../src/gsa/workshop.mjs';
import { orientations } from '../../src/gsa/visual-axes.mjs';

const rule=(a,b,price=2*a.length+1)=>({from:[...a],to:[...b],price});
const stock=s=>multiset([...s]);
test('multiplicities and catalysts are accounted for before consuming an input',()=>{
  const r=rule('baa','abc');
  assert.deepEqual(preimage(stock('bccc'),r.from,r.to),stock('baacc'));
  assert(!applyRule(stock('ab'),r));
  assert.deepEqual(applyRule(stock('aab'),r),stock('abc'));
  assert(!produce(stock('ab'),stock('c'),[r],99));
  assert(!produce(stock('abc'),stock('d'),[rule('dx','d')],99));
  assert.deepEqual(produce(stock('ab'),stock('b'),[],0).route,[]);
});

test('a by-product can pay a second obligation only once',()=>{
  const rules=[rule('a','bc'),rule('cb','de'),rule('e','cc')];
  const solve=(options={},b=11)=>produce(stock('a'),stock('dcc'),rules,b,options);
  assert.deepEqual(solve().route,[0,1,2]);
  assert.equal(solve().cost,11);
  assert(!solve({oneProduct:true}));
  assert(!solve({noSplit:true}));
  assert(!solve({immediate:true}));
  assert(!solve({},10));
  assert(!solve({limit:0}));
});

// Independent forward search over a bounded finite set of production runs.
// Keep repeated tokens in arrays, including zero-cost terminal deliveries.
function forward(initial,target,rules,max){
  const pay=(xs,need)=>{
    const out=xs.slice();
    for(const t of need){
      const j=out.indexOf(t);
      if(j===-1)return;
      out.splice(j,1);
    }
    return out;
  };
  const queue=[[initial,0]],seen=new Set();
  while(queue.length){
    queue.sort((a,b)=>b[1]-a[1]);
    const [xs,n]=queue.pop(),key=xs.sort().join('');
    if(seen.has(key))continue;
    seen.add(key);
    if(pay(xs,target))return n;
    for(const {from,to,price}of rules){
      if(n+price>max)continue;
      const rest=pay(xs,from);
      if(rest)queue.push([rest.concat(to),n+price]);
    }
  }
}

test('backward search and independent forward search agree on bounded rewrite systems',()=>{
  const terms=['x','y','z','xy','xx','yy','xz','yz','xxz'];
  let v=327;
  const rand=n=>((v=(Math.imul(v,1664525)+1013904223)>>>0)>>>8)%n;
  const word=()=>terms[rand(terms.length)];
  for(let i=0;i<600;i++){
    const rules=Array.from({length:3+rand(4)},()=>rule(word(),word(),1+rand(5)));
    const start=word(),target=word(),max=2+rand(6);
    const solution=produce(stock(start),stock(target),rules,max);
    assert.equal(solution?.cost,forward([...start],[...target],rules,max));
    if(!solution)continue;
    let state=stock(start);
    for(const id of solution.route)state=applyRule(state,rules[id]);
    assert(covers(state,stock(target)));
  }
});

// A separate diagram with a rectangular frame, ink zero, a single
// machine, no superfluous counters, and an unrelated coordinate system.
function diagram(){
  const b=Array.from({length:35},()=>Array(51).fill(6));
  const box=(x,y,c,r=1,inside=c)=>{
    for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
      b[y+j][x+i]=Math.max(Math.abs(i),Math.abs(j))===r?c:inside;
    }
  };
  for(const [i,c]of [0,1,2].entries()){
    box(5,9+8*i,c,1,i===2?6:c);
    if(i!==2)b[9+8*i][10]=8;
  }
  for(const [y,u,v,w]of [[7,0,1,2],[17,2,1,0]]){
    box(18,y,u);
    box(22,y,v);
    b[y][25]=b[y][26]=b[y+1][26]=b[y-1][26]=7;
    box(29,y,w);
  }
  box(37,10,3,2,4);
  box(46,10,3,2,4);
  box(42,16,8,1,6);
  box(39,26,2,1,6);
  return b;
}

test('read quantities and project the same transaction through all eight changes of basis',()=>{
  for(const {local}of orientations(diagram())){
    const s=readProduction(local),view=readStock(local,s);
    const initial=view.state;
    assert.deepEqual(initial.stock,[[0,1],[1,1],[2,0]]);
    const plan=compilePlan(s,initial,7);
    assert.equal(compilePlan(s,initial,6),undefined);
    assert.deepEqual(plan.search.route,[0]);
    const take=locate(s,view,plan.actions[0]).data;
    assert.equal(local[take.y][take.x],0);
    assert.equal(locate(s,view,plan.actions[4]),undefined);
    assert(locate(s,{...view,lit:[7]},plan.actions[4]));
    assert.equal(predictBalance(s,initial,plan.actions[1]),undefined);
    let after=initial;
    for(const act of plan.actions)after=predictBalance(s,after,act);
    assert.deepEqual(after.stock,[[0,0],[1,0],[2,0]]);
    assert.deepEqual(after.given,[true]);
    assert.deepEqual(initial.given,[false]);
    assert.equal(compilePlan(s,after,7),undefined);
  }
});

test('ambiguous controls and a diagram missing its rule stack are insufficient',()=>{
  const b=diagram(),s=readProduction(b),v=readStock(b,s);
  const act={op:'operate',rule:0};
  assert.equal(locate({...s,switches:[...s.switches,...s.switches]},{...v,lit:[7,7]},act),undefined);
  b[7][25]=6;
  assert.equal(readProduction(b),undefined);
  assert.equal(readProduction([[0,0],[0,0]]),undefined);
});
