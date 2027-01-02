import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {locate,inspect,readIndex} from '../../src/gsa/knowledge/common/ordered-views.mjs';
import {profiles,request,seekService} from '../../src/gsa/knowledge/common/observation-services.mjs';
import {assemble} from '../../src/gsa/knowledge/common/obligation-profiles.mjs';
import * as use from '../../src/gsa/knowledge/common/addressed-comparison.mjs';
import {indexServices,seek} from '../../src/gsa/knowledge/common/service-properties.mjs';
import {derive,asset} from '../../scripts/unified/transmission/view-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/views.mjs';
import {read} from '../../scripts/unified/harness.mjs';
function room(values={}){
  const cost=measure({...initialEffort(),...values},{direct:true});
  return {cost,g:generation(cost,'unit')};
}

// A small artificial collection. Four addresses and a two-by-three
// example, without a source game image, palette or action.
function make({vertical=false,at=0,found=0,lost=false,partial=false}={}){
  const rows=Array.from({length:25},()=>Array(27).fill(8));
  const rect=(x,y,w,h,c)=>{
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)
      rows[y+j][x+i]=i*j===0||i===w-1||j===h-1?3:c;
  };
  rect(1,1,25,10,0);
  rect(2,12,21,5,2);
  for(let j=0;j<4;j++)rows[14][4+5*j]=j===at?9:6;
  rect(12,18,5,4,0);
  rows[19][13]=lost?4:1;
  rows[20][15]=2;
  const place=x=>{
    rows[4][x]=1;
    rows[5][x+2]=2;
  };
  rows[9][24]=2;
  if(found)place(3);
  if(found>1)place(16);
  if(partial){
    rows[7][4]=1;rows[8][7]=2;
  }
  return scan(vertical?rows[0].map((_,i)=>rows.map(r=>r[i])):rows);
}
const ask={id:'q',ref:'f',law:{test:'role',missing:[0],effect:'eligible'}};
const menu=[1,2,3,4,6];
function propose(flags={},scene={},values={},allow=()=>true){
  const s=make(scene),{cost,g}=room(values);
  const x=use.perceive(s,menu,g,flags),proof={};
  const offer=use.construct(x,ask,{cost,remaining:9},allow,g,flags,proof);
  return {x,s,g,cost,proof,offer};
}

test('a conjunction at two orientations, a duplicate and a changed cue',()=>{
  for(const vertical of [false,true]){
    const {g}=room();
    const s=make({vertical,at:2}),ref=locate(s,g);
    assert.equal(ref.d,Number(vertical));
    assert.equal(readIndex(s,ref,g),2);
    assert.equal(readIndex(make({vertical,lost:true}),ref,g),undefined);
    assert.equal(readIndex(make({vertical,at:-1}),ref,g),undefined);
    assert.equal(inspect(s,ref,g).locations.length,0);
    for(const found of [1,2])
      assert.equal(inspect(make({vertical,found}),ref,g).locations.length,found);
    const partial=make({vertical,partial:true});
    assert.equal(inspect(partial,ref,g).locations.length,0);
    assert.equal(inspect(partial,ref,g,{firstAtom:true}).locations.length,1);
    assert(!use.perceive(s,[1,2,3,4],g));
  }
});

test('an identification requirement retrieves a producer and can change its address provider',()=>{
  const first=propose(),step=propose({onlyAdjacent:true}),finish=propose({},{found:1});
  assert.deepEqual(first.proof.link.selected,['mark','exemplar','consult','measure']);
  assert.deepEqual(step.proof.link.selected,['adjacent','exemplar','consult','measure']);
  assert.deepEqual(finish.proof.link.selected,['mark','single','measure']);
  assert.deepEqual(finish.offer.steps,[{d:6,p:[4,4]}]);
  assert(!propose({},{found:2}).offer.terminal);
  assert.deepEqual(first.offer.steps,propose({reverseView:true}).offer.steps);
  for(const flags of [{},{onlyAdjacent:true}])
    assert.deepEqual(propose(flags).offer.steps,propose({...flags,directView:true}).offer.steps);
  for(const key of ['inheritedView','suppressView'])assert(!propose({[key]:true}).offer);
  assert(!propose({}, {}, {},k=>k!=='receptionWindow').offer);
});

test('a new partner and the reverse link are both reachable without an example pair',()=>{
  const {proof}=propose(),{cost,g}=room();
  const rows=profiles({expanded:true}).filter(t=>t.id!=='mark');
  const added={...rows.find(t=>t.id==='adjacent'),id:'label',assumptions:['referential']};
  const index=indexServices([...rows,added],cost).index;
  const context={...proof.link.context,referential:'established','step-available':'contradicted'};
  assert.deepEqual(assemble(index,request,{...proof.link.context,referential:'unknown'},cost,g).selected,
    ['adjacent','exemplar','consult','measure']);
  assert.deepEqual(assemble(index,request,context,cost,g).selected,['label','exemplar','consult','measure']);
  assert(seek(index,{ability:added.id,context},cost).supported.some(t=>t.consumer==='consult'));
  assert(!assemble(index,request,{...context,referential:'unknown'},cost,g).supported);
  assert(!assemble(index,request,{...context,'persistent-reference':'contradicted'},cost,g).supported);
});

test('absence and contradiction are distinct and the reference must persist',()=>{
  const {x,s,cost,offer}=propose(),first=offer.steps[0];
  assert.equal(use.anticipate(x,s,{d:5},cost),undefined);
  assert(use.anticipate(x,s,first,cost).test);
  const i=x.projection.visible.address;
  const ok=use.reflect(x,s,make({at:i}),null,cost);
  assert.equal(ok.status,'confirmed');
  assert.equal(x.receipts,1);
  assert(!use.reanchor(x,make({at:i,lost:true}),menu,cost).continuing);
  const no=propose();
  assert.equal(use.reflect(no.x,no.s,no.s,null,no.cost).status,'contradicted');
  assert(no.x.blocked.has(i));
  const unknown=propose();
  assert.equal(use.reflect(unknown.x,unknown.s,make({at:-1}),null,unknown.cost).status,'unmeasured');
  assert.equal(unknown.x.receipts,0);
  const hidden=propose({unmarkedOrder:true});
  assert.equal(use.reflect(hidden.x,hidden.s,make({at:i}),null,hidden.cost).status,'unmeasured');
  assert.equal(hidden.x.receipts,0);
});

test('coverage and strict budgets constrain the collection of evidence',()=>{
  const seen=new Map(),blocked=new Set([1]);
  const order=[];
  for(let j=0;j<4;j++){
    const i=use.nextAddress(5,0,seen,blocked);
    assert(!seen.has(i)&&!blocked.has(i));
    seen.set(i,{});order.push(i);
  }
  assert.equal(order[0],3);
  assert.equal(use.nextAddress(5,0,seen,blocked),undefined);
  assert(!propose({}, {}, {probes:0}).offer);
  assert(!propose({}, {}, {investigations:0}).offer);
  assert(propose({}, {found:1}, {probes:0,investigations:0}).offer.terminal);
  const {cost,g}=room();
  const link=seekService({open:true,choice:true,named:true,ordered:true,unseen:true,
    'coincident-scale':true,'persistent-reference':null},cost,g);
  assert(!link.supported);
});

test('an example and a sequence are proposed from teacher evidence without transmitting the tour',()=>{
  const {result,lessons}=derive(read(asset).sources);
  assert.equal(result.cases.length,18);
  assert.equal(result.cases.filter(t=>t.checked).length,12);
  assert.equal(result.withdrawal.lost,6);
  assert.equal(lessons.length,46);
  assert.deepEqual(lessons,paired.active.lessons);
  assert.deepEqual(contrast.previous,contrast.neither);
  assert(!/REWI|\x22coordinates\x22:|\x22route\x22:|\x22mode\x22:|\x22slot\x22:/.test(JSON.stringify(lessons)));
});
