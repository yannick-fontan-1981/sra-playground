import test from 'node:test';
import assert from 'node:assert/strict';
import {solve} from '../../src/gsa/factors/balance.mjs';
import {spin,measured,branches,rotations} from '../../src/gsa/factors/junctions.mjs';
import {effect} from '../../src/gsa/factors/courses.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

test('signed balances agree with enumeration, including duplicate terms and nonlocal refusals',()=>{
  const dom=Array.from({length:4},(_,i)=>[-1,0,1].map(v=>({v,
    terms:[[0,v],[0,v],[1,i%2?-v:v],[2,Math.abs(v)]]})));
  const trials=[];
  for(const a of dom[0])for(const b of dom[1])for(const c of dom[2])for(const d of dom[3])trials.push([a,b,c,d]);
  const accept=([a,b,c,d])=>a.v!==c.v||b.v===d.v;
  for(let x=-8;x<=8;x++)for(let y=-4;y<=4;y++)for(let cost=0;cost<=4;cost++){
    const check=t=>{
      const [a,b,c,d]=t.map(k=>k.v);
      return accept(t)&&2*(a+b+c+d)===x&&a-b+c-d===y&&t.filter(o=>o.v).length<=cost;
    };
    const r=solve(dom,[[x],[y],[0,cost]],{accept});
    assert.equal(!!r,trials.some(check));
    if(r)assert(check(r.choice));
  }
  assert.equal(solve(dom,[[2],[2],[1]],{limit:0,accept:()=>true})?.choice,undefined);
});
test('an unresolved branch, an empty domain and an inconsistent constant fail closed',()=>{
  const a=[{terms:[]},{terms:[]}];
  assert.equal(solve([a],[],{limit:1}),undefined);
  assert.equal(solve([[]],[]),undefined);
  assert.equal(solve([a],[[1]]),undefined);
});

const vector=[[0,-1],[1,0],[0,1],[-1,0]];
function rectangle(n,m){
  const coord=i=>[i%n,Math.floor(i/n)];
  const cells=Array.from({length:n*m},(_,i)=>({p:coord(i).map(k=>11+6*k)}));
  const sides=cells.map((_,i)=>vector.map(([u,v])=>{
    const [x,y]=coord(i);
    if(x+u>=0&&x+u<n&&y+v>=0&&y+v<m)return i+u+v*n;
  }));
  const g={coord,n,m,cells,box:[8,8,8+n*6,8+m*6],step:6};
  return {g,sides};
}
test('bidirectional agreement restores bent paths on rectangles of varying lengths',()=>{
  for(const n of [2,3,4,6,8])for(const sense of [-1,1]){
    const {g,sides}=rectangle(n,2);
    const path=[...Array(n).keys(),...Array(n).keys()].map((v,i)=>i<n?v:2*n-1-v);
    const ports=sides.map((s,i)=>spin(s.map(j=>+(j!=null&&Math.abs(path.indexOf(i)-path.indexOf(j))===1)),i+1));
    const net={ports,sides,leaks:1};
    assert(!rotations(g,net,0,sense));
    const p=rotations(g,net,10*n,sense);
    assert(p?.steps.length);
    for(const a of p.steps){
      assert.deepEqual(a.ports.before,ports[a.to]);
      ports[a.to]=spin(ports[a.to],sense);
      assert.deepEqual(a.ports.after,ports[a.to]);
    }
    for(const [i,s] of sides.entries())for(const [d,j] of s.entries()){
      assert.equal(ports[i][d],ports[j]?.[d^2]??0);
    }
  }
});
test('prefix choices account for sums on perpendicular margins and reject competing endpoints',()=>{
  const {g,sides}=rectangle(3,2);
  const ports=sides.map(side=>side.map((j,d)=>+(d%2&&j!=null)));
  const mass=[8,6,3,3,6,8],net={sides,ports,mass,leaks:0};
  const objects=[];
  for(const [axis,values] of [[0,[1,2,1]],[1,[2,2]]]){
    for(const [i,v] of values.entries())for(let j=0;j<v;j++){
      const p=[11+6*i,4-j*2];if(axis===1)p.reverse();
      objects.push({rectangular:true,kind:String(axis),p,scale:1,encloses:[]});
    }
  }
  const a=branches({objects},g,net,2);
  assert.deepEqual(a.steps.map(t=>t.to),[1,4]);
  assert(!branches({objects},g,net,1));
  assert(!branches({objects:objects.slice(1)},g,net,2));
  assert(!branches({objects},g,{...net,mass:mass.map(()=>1)},2));
});
test('a moving selection frame is insufficient evidence of rotation',()=>{
  const rows=Array.from({length:7},()=>Array(7).fill(2));
  for(let i=0;i<=3;i++)rows[3][i]=9;
  const s={w:7,h:7,rows};
  const n={...s,rows:rows.map((r,y)=>r.map((v,x)=>!x||!y||x===6||y===6?7:v))};
  const box=[0,0,6,6],step={box,ports:{bg:2,after:[1,0,0,0]}};
  assert.deepEqual(measured(n,box,2),[0,0,0,1]);
  assert.equal(effect(s,n,step),false);
  assert.equal(effect(s,{...n,rows:n.rows.map((r,i)=>r.map((_,j)=>n.rows[j][i]))},step),true);
  assert.equal(configuration('factoredbalance').balance,true);
  assert.equal(configuration('factoredjourney').balance,false);
});
test('the local port hypothesis and the earlier reciprocity relation remain independently testable',()=>{
  const a=configuration('factoredbalancewithoutportagreement');
  const b=configuration('factoredbalancewithoutreciprocity');
  assert(a.noPortAgreement&&!a.noReciprocity);
  assert(b.noReciprocity&&!b.noPortAgreement);
});
