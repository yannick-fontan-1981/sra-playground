import assert from 'node:assert/strict';
import test from 'node:test';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {validateLessons,permits} from '../../src/gsa/knowledge/common/extended-lessons.mjs';
import {relays,contrast} from '../../scripts/unified/transmission/relays.mjs';
import {traceFields,associate,readField,refine} from '../../src/gsa/knowledge/common/relay-fields.mjs';
import {induce} from '../../src/gsa/knowledge/common/conditional-rows.mjs';
import {propose} from '../../src/gsa/knowledge/common/conditional-fields.mjs';
import {prepareInheritance,perceive,anticipate,construct,reflect} from '../../src/gsa/knowledge/common/contextual-influence.mjs';
const charge=()=>measure(initialEffort());
const gen=()=>generation(charge(),'test');
const allow=permits(relays);

test('a course describes a conditional role, never a table or a binding',()=>{
  assert(Object.keys(contrast).every(t=>/^[a-z]+$/.test(t)));
  assert.equal(relays.length,15);
  assert(allow('coupling','realign')&&allow('dependence','exchangeable'));
  const bad=structuredClone(relays);
  bad.find(t=>t.proposition.kind==='coupling').ports=[[0,1]];
  assert.throws(()=>validateLessons(bad));
});

// A constructed controlled process, no recorded frame or knowledge.
function drawing(a=0,b=0,out=0,transpose=false){
  const rows=Array.from({length:21},()=>Array(21).fill(0));
  function box(x,y,w,h,c,inside){
    for(let u=0;u<w;u++)for(let v=0;v<h;v++)
      rows[y+v][x+u]=!u||!v||u===w-1||v===h-1?c:inside;
  }
  box(3,2,3,3,1,a?7:5);
  box(13,2,3,3,1,b?7:5);
  box(6,8,7,5,6,0);
  rows[10][9]=out?9:10;
  box(7,15,5,3,3,out?11:5);
  for(const [x,sign,c]of [[4,1,a?8:2],[14,-1,b?12:4]]){
    rows[5][x]=c;
    for(let u=0;u<=3;u++)rows[6][x+u*sign]=c;
    rows[7][x+3*sign]=c;
  }
  rows[13][9]=rows[14][9]=out?13:14;
  return scan(transpose?rows[0].map((_,j)=>rows.map(row=>row[j])):rows);
}
function start(){
  const l=traceFields(drawing(),[6],gen());
  assert(l&&associate(l,gen()));
  return l;
}
test('a transverse reading preserves the same directed incidence',()=>{
  for(const t of [false,true]){
    const scene=drawing(0,0,0,t);
    const l=traceFields(scene,[6],gen());
    assert(l&&associate(l,gen()));
    assert.deepEqual(l.parents,[[0,1],[2]]);
    assert.deepEqual(l.show[0].center,t?[16,9]:[9,16]);
  }
  assert(!traceFields(drawing(),[1,2],gen()));
});
test('one contradictory permutation retracts counting but keeps consistent rows',()=>{
  const l=start(),a=[];
  const add=(...u)=>{
    const z=readField(l,drawing(...u),gen());
    assert(refine(l,z,gen()));
    a.push(z);
    return induce(l,a,null,gen());
  };
  add(0,0,0);
  const x=add(1,0,1);
  assert(x.laws[0].symmetric);
  const y=add(0,1,0);
  assert(!y.laws[0].symmetric);
  assert.equal(y.laws[0].exact.get('10'),1);
  assert.equal(y.laws[0].exact.get('01'),0);
  const w=propose(l,y,[[0,0],[1,0],[0,1]],1,charge(),gen(),2);
  assert.deepEqual(w.forecast.outputs,[null]);
  assert(!add(1,0,0));
});
test('the first local counterexample can overrule recalled roles',()=>{
  const l=start(),first=readField(l,drawing(),gen());
  const x=induce(l,[first],null,gen());
  const other=readField(l,drawing(0,0,1),gen());
  const next=induce(l,[other],x.saved,gen());
  assert.equal(next.revoked,1);
  assert.equal(next.recalled,0);
  assert.equal(next.laws[0].exact.get('00'),1);
});
test('a relay can measure another choice prior to the receipt without nominating it',()=>{
  const s=drawing(),g=gen(),x=perceive(s,[6],g,null,{},allow);
  const ctx={cost:charge(),remaining:8},r={id:'q',law:{missing:[0],test:'observe'}};
  const a=construct(x,r,ctx,allow,g,{},{}),left=a.steps[0].p[0]!==4;
  const c={d:6,p:[left?4:14,3]};
  const p=anticipate(x,s,c,ctx.cost);
  assert(!p.owned&&!p.test&&!p.inquiry&&p.view.other);
  assert.deepEqual(p.view.expected.inputs,[+left,+!left]);
  const r1=reflect(x,s,drawing(+left,+!left,1),p,ctx.cost,{});
  assert.equal(r1.status,'confirmed');
  assert.equal(r1.actual.outputs[0],1);
  assert(!r1.revision.complete);
  assert(!anticipate(x,s,{d:6,p:[0,0]},ctx.cost));
});
test('no proof survives an unexplained boundary and no trace is stored',()=>{
  const x=perceive(drawing(),[6],gen(),null,{},allow),inherit=prepareInheritance();
  inherit.settle(x,charge());
  assert(!inherit.lookup(x.l));
  inherit.boundary(false);
  const prior=inherit.lookup(x.l);
  assert.equal(prior.size,1);
  assert.deepEqual([...prior.values()],[[{tuple:[0,0],result:0}]]);
  assert(!inherit.lookup({...x.l,off:123}));
  inherit.boundary(true);
  assert(!inherit.lookup(x.l));
});
test('account exhaustion cannot be converted into a free retry',()=>{
  const l=start(),r=readField(l,drawing(),gen());
  const v=induce(l,[r],null,gen()),c=charge();
  c.budget.walks=0;
  assert(!propose(l,v,[[0,0]],1,c,generation(c,'test'),6));
  assert.equal(c.budget.walks,0);
  c.budget.edges=1;
  assert(!traceFields(drawing(),[6],generation(c,'test')));
});
