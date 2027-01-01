import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {perceive,construct,reflect,anticipate} from '../../src/gsa/knowledge/common/reflected-influence.mjs';
import {aggregate,realize,totals} from '../../src/gsa/knowledge/common/signed-constraints.mjs';
import {permits} from '../../src/gsa/knowledge/common/lesson-contract.mjs';
import {accepted,contrast} from '../../scripts/unified/transmission/incidence.mjs';

const fresh=()=>measure(initialEffort(),{direct:true});
test('signed combination with cancellations returns a shortest admissible intervention',()=>{
  const signs=[-1,-1,1,1],w=[[1,0,-1],[1,-1,0],[-1,-1,1],[0,1,1]];
  const states=Array.from({length:2**signs.length},(_,v)=>signs.map((s,i)=>v&(1<<i)?-s:s));
  for(const a of [null,-2,-1,0,1,2])for(const b of [null,-1,0,1])for(const c of [-1,0,1])
    for(const rules of [['sum'],['direction'],['sum','direction']]){
      const t=[a,b,c];
      const matches=states.filter(x=>rules.every(r=>
        aggregate(totals(w,x),r).every((u,i)=>t[i]==null||t[i]===u)));
      const distance=x=>signs.filter((s,i)=>x[i]!==s).length;
      const answer=realize(w,signs,t,rules,4,fresh());
      assert.equal(answer.changes?.length??Infinity,Math.min(...matches.map(distance)));
      if(answer.best)assert(matches.some(x=>x.join()===answer.best.join()));
    }
});
test('limits distinguish absence of witness and absence of budget',()=>{
  const s=fresh();s.budget.search=0;
  assert(realize([[1]],[-1],[1],['sum'],1,s).stats.cuts);
  const miss=realize([[1]],[-1],[1],['sum'],0,fresh());
  assert(!miss.changes&&!miss.stats.cuts);
  assert.deepEqual(realize([[1]],[-1],[-1],['sum'],1,fresh()).changes,[]);
});
// A new two-node field and a perpendicular sketch, with different
// scales and an optional contradicted effect. No game or archive.
function picture(side,opposite=false,did=false,removeControl=false){
  const p=Array.from({length:60},()=>Array(50).fill(4));
  function rect(x,y,w,h,v){
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)p[j][i]=v;
  }
  const m=side*2+5,first=(did?1:-1)*(opposite?-1:1);
  rect(2,2,m*2+3,m+2,7);
  for(let i=0;i<2;i++){
    const f=i?-1:1,l=3+(m+1)*i,h=3,u=l+side+1+f*side,v=h+side+1;
    rect(l,h,m,m,2);
    rect(u-1,v-1,5,5,5);rect(u,v,3,3,2);
    rect(l+side+1+f*first*side,v,3,3,i?11:9);
  }
  const o=6;
  rect(30,15,o+2,o*2+3,7);
  for(let i=0;i<2;i++){
    const top=16+i*(o+1);
    rect(31,top,o,o,2);
    rect(33,top+2+(i?-1:1)*(did?1:-1),2,2,i?11:9);
  }
  if(!removeControl)p[16+o][31+((o-1)>>1)]=13;
  return scan(p);
}
const obligation={id:'free',ref:'anonymous',law:{effect:'conform',test:'difference',missing:[0,2]}};
function examine(scene,lessons=accepted){
  const cost=fresh(),g=generation(cost,'fields'),r=perceive(scene,[6],g);
  if(!r)return {};
  const reason={};
  const p=construct(r,obligation,{cost,remaining:1},permits(lessons),g,{},reason);
  return {r,p,reason,cost};
}
test('match a vertical cause to a horizontal effect and check the effective response',()=>{
  for(const s of [3,4]){
    const b=picture(s),{p,r,cost}=examine(b);
    assert.equal(p?.steps.length,1);
    const receipt=anticipate(r,b,p.steps[0],cost);
    assert.equal(reflect(r,b,picture(s,false,true),receipt,cost,{}).status,'confirmed');
    assert(!examine(b,contrast.global.lessons).p);
    assert(!examine(picture(s,true)).p);
    assert(!examine(picture(s,false,false,true)).p);
  }
});
test('a control that changes only the local sign contradicts the projected coupling',()=>{
  const b=picture(3),{p,r,cost}=examine(b);
  const receipt=anticipate(r,b,p.steps[0],cost);
  const response=reflect(r,b,picture(3,true,true),receipt,cost,{});
  assert.equal(response.status,'contradicted');
  assert(response.actual.direct);
});
