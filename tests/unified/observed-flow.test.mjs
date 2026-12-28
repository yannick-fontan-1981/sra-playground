import test from 'node:test';
import assert from 'node:assert/strict';
import {residuals} from '../../src/gsa/factors/material-flow.mjs';
import {conservation,structure,observeFlow} from '../../src/gsa/factors/observed-flow.mjs';
import {relocate} from '../../src/gsa/factors/relocation.mjs';

test('retain the order of the remaining distinct records even when their visible names coincide',()=>{
  const a=[{k:0},{k:3},{k:0},{k:0},{k:4}],b=[{k:0},{k:0},{k:2}];
  const {removed,added}=residuals(a,b,t=>t.k);
  assert.deepEqual(removed,[a[1],a[3],a[4]]);
  assert.equal(removed[1],a[3]);
  assert.equal(added[0],b[2]);
});
test('simultaneous withdrawals allow the same site to be the donor of a different delivery',()=>{
  const check=(before,edges,expected)=>{
    const after=relocate(before,edges,()=>({limit:20}));
    const r=conservation(before,after);
    assert.equal(structure(r),expected);
    assert.deepEqual(r.legs.map(t=>[t.from,t.to]).sort(),edges.slice().sort());
  };
  check([[0],[]],[[0,1]],'move');
  check([[0],[1]],[[0,1],[1,0]],'exchange');
  check([[0],[1],[2]],[[0,1],[1,2]],'chain');
  check([[0],[1],[2]],[[0,1],[1,2],[2,0]],'cycle');
  check([[0,1],[],[]],[[0,1],[0,2]],'split');
  check([[0],[1],[]],[[0,2],[1,2]],'merge');
  check([[0,1],[],[2]],[[0,1],[0,2],[2,1]],'network');
  check([[0],[1],[2],[3]],[[0,1],[2,3]],'disconnected');
});
test('absence of visible change or missing measurement does not establish rejection',()=>{
  assert.equal(structure(conservation([[1],[1]],[[1],[1]])),'silent');
  assert.equal(structure(conservation([[],[]],[[1],[]])),'unbalanced');
  assert.equal(structure(conservation([[1],[]],[[],[2]])),'unbalanced');
  assert.equal(structure(conservation([[1],[]],[undefined,[1]])),'unobserved');
  assert.equal(structure(conservation([[1],[]],[[1]])),'unobserved');
  assert.equal(structure(conservation([[1],[1],[],[]],[[],[],[1],[1]])),'ambiguous');
});
test('layers can differ by station, orientation, scale and label',()=>{
  for(const scale of [1,3,7])for(const axes of [0,1])for(const label of [0,11,1000]){
    const sites=[[5,7],[4,8],[27,30]].map(([x,y])=>axes?[y*scale,-x*scale]:[-x*scale,y*scale]);
    const render=rows=>({objects:rows.flatMap((r,i)=>r.concat(3000+i).map(k=>({p:sites[i],kind:k+label})))});
    const old=render([[4,4,6],[7],[8]]),next=render([[7],[6,4,4],[8]]);
    const {kind,flow}=observeFlow(old,next,sites);
    assert.equal(kind,'exchange');
    assert.equal(flow.legs[0].parts.find(t=>t.value===4+label).units,2);
    assert.equal(observeFlow(old,next,sites.concat([sites[0]])).kind,'unobserved');
    assert.equal(observeFlow(old,next,sites.concat([[0,0]])).kind,'unobserved');
    next.objects.at(-1).kind++;
    assert.equal(observeFlow(old,next,sites).kind,'unbalanced');
  }
});
test('the bounds of each transfer equal extrema over all feasible simultaneous routings',()=>{
  // Independently enumerate every bijection of 1..6 copies among
  // 1..3 origins and destinations. Compare extrema, not one solution.
  function* counts(total,max=3){
    if(!total){yield [];return}
    if(!max)return;
    for(let i=1;i<=total;i++)for(const rest of counts(total-i,max-1))yield [i,...rest];
  }
  const row=n=>Array(n).fill('a');
  let checked=0;
  for(let n=1;n<=6;n++)for(const a of counts(n))for(const b of counts(n)){
    const flow=conservation(a.map(row).concat(b.map(()=>[])),a.map(()=>[]).concat(b.map(row)));
    const arcs=flow.routes;
    const origin=a.flatMap((k,i)=>Array(k).fill(i)),available=b.slice();
    const low=arcs.map(()=>Infinity),high=arcs.map(()=>0),taken=arcs.map(()=>0);
    function visit(k){
      if(k===n){
        for(let i=0;i<arcs.length;i++){
          low[i]=Math.min(low[i],taken[i]);
          high[i]=Math.max(high[i],taken[i]);
        }
        return;
      }
      for(let i=0;i<arcs.length;i++){
        const {from,to}=arcs[i],j=to-a.length;
        if(from!==origin[k]||!available[j])continue;
        taken[i]++;available[j]--;visit(k+1);available[j]++;taken[i]--;
      }
    }
    visit(0);
    assert.equal(arcs.length,a.length*b.length);
    assert.deepEqual(arcs.map(t=>t.min),low);
    assert.deepEqual(arcs.map(t=>t.max),high);
    assert.equal(flow.determined,low.every((v,i)=>v===high[i]));
    checked++;
  }
  assert.equal(checked,447);
});

import {bindStock,recognize,trackStock} from '../../src/gsa/factors/observed-stock.mjs';
const sites=[[8,7],[19,6],[20,30],[27,12]];
function scene(layout){
  const objects=layout.flatMap((v,i)=>{
    const p=sites[i],[x,y]=p;
    return (v??['free']).map(kind=>({p,kind,bbox:[x-1,y-1,x+1,y+1]}));
  });
  objects.push({p:sites[1],kind:layout[3]?'round':'long',bbox:[0,0,40,40]});
  return {objects};
}
test('a place marker can travel against the transported object without making it an exchange',()=>{
  const a=['x','dot'],b=['y'];
  const known=bindStock(scene([a,b,null,null]),sites,[[0],[1],[],[]]);
  const move=recognize(known,scene([null,b,null,a]),0,3);
  assert(move.forward&&!move.back);
  assert.equal(move.kind,'move');
  const swap=recognize(known,scene([b,a,null,null]),0,1);
  assert(swap.forward&&swap.back);
  assert.equal(swap.kind,'exchange');
  assert.equal(recognize(known,scene([b,a,null,null]),0,2).forward,false);
  assert.equal(recognize(known,scene([null,null,b,a]),0,3).kind,'disconnected');
  assert.equal(recognize(known,scene([null,b,null,['x']]),0,3).kind,'unobserved');
  assert.equal(trackStock(known.sensor,scene([a,b,b,null])),undefined);
  assert.equal(trackStock(known.sensor,scene([a,null,null,null])),undefined);
});
test('equal visible residents are not evidence that a substitution was made',()=>{
  const held=scene([['a'],['a'],null,null]);
  const known=bindStock(held,sites,[[0],[1],[],[]]);
  const result=recognize(known,held,0,1);
  assert(!result.forward&&!result.back);
  assert.equal(result.kind,'silent');
  assert.equal(bindStock(held,sites,[[],[0],[1],[]]),undefined);
});

import {Commitments} from '../../src/gsa/factors/commitments.mjs';
import {Stock} from '../../src/gsa/factors/residual-stock.mjs';
function arrangement(layout,withStock=true){
  const empty='free';
  const a=layout.map((t,i)=>t?i:null);
  const contract={initial:a,goals:[2,3],empty,points:sites.map(p=>p.join(',')),kinds:layout.slice(0,2).map(t=>t[0])};
  const places=a.map(t=>t==null?[]:[t]);
  const spec={items:[{tone:1,mass:4,where:[2]},{tone:2,mass:4,where:[3]}],capacity:[0,0,1,1],
    sites:sites.map(p=>({p,box:[...p,...p]}))};
  const c=new Commitments({trackContents:true},{});
  c.current={observed:0,spec,places,focus:0,stock:withStock?new Stock(contract):undefined,
    census:bindStock(scene(layout),sites,places)};
  return c;
}
test('the census can confirm a transport not attributed by the pixel detector and reject a false positive',()=>{
  const a=['x'],b=['y'];
  const p={plan:{allocation:{phase:'apply',from:0,to:2,object:0}}};
  const c=arrangement([a,b,null,null],false);
  assert(c.observe(p,scene([null,b,a,null]),false,{packets:[]}).confirmed);
  assert.deepEqual(c.current.places,[[],[1],[0],[]]);
  const d=arrangement([a,b,null,null],false);
  const r=d.observe(p,scene([null,b,null,a]),false,{packets:[{tone:1,count:4,to:sites[2]}]});
  assert.equal(r.confirmed,false);
  assert.equal(r.witness.kind,'move');
  assert.equal(d.current,undefined);
});
test('a second reasoning process must also show both legs of a substitution',()=>{
  const c=arrangement([['x'],['y'],null,null]);
  const p={plan:{},c:{p:sites[1]}};
  const r=c.observe(p,scene([['y'],['x'],null,null]),false);
  assert.equal(r.participated,false);
  assert.equal(r.witness.kind,'exchange');
  assert.equal(c.current.stock.swaps,true);
  assert.deepEqual(c.current.places,[[1],[0],[],[]]);
  const d=arrangement([['x'],['x'],null,null]);
  const h=d.current.stock;
  assert.equal(d.observe(p,scene([['x'],['x'],null,null]),false),undefined);
  assert.equal(h.events.length,0);
  assert(!h.swaps);
});
