import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {glimpse,compare,predict,receive} from '../../src/gsa/knowledge/common/recurring-witness.mjs';
import {align} from '../../src/gsa/knowledge/common/witness-continuity.mjs';
import {measureRow,advanced,occurrences,scales,describe} from '../../src/gsa/knowledge/common/occurrence-collections.mjs';
import {derive,asset} from '../../scripts/unified/transmission/collection-teaching.mjs';
import {paired,contrast} from '../../scripts/unified/transmission/collections.mjs';
import {read} from '../../scripts/unified/harness.mjs';
function room(values={}){
  const cost=measure({...initialEffort(),...values},{direct:true});
  return {cost,g:generation(cost,'unit')};
}

const witness=(v=1,t=0)=>({core:'relation',scope:'active',traits:{value:v,order:t}});
function ask(previous,present,options={}){
  return align(previous,present,['value','order'],room().g,options);
}
test('a conjunction of changes can be required, while an unknown fact never licenses a change',()=>{
  const present=[witness(2,1)],previous=[witness()];
  assert.deepEqual(ask(previous,present).live,[['order','value']]);
  assert.equal(align(previous,present,['value'],room().g).lack,'no-shared-witness');
  assert.equal(ask(previous,[witness(2,null)]).lack,'unknown-attribute');
  assert.equal(ask(previous,[{...witness(),scope:'another'}]).lack,'no-shared-witness');
  assert.equal(ask(previous,[{...witness(),core:'another'}]).lack,'no-shared-witness');
  assert.equal(align(previous,present,[],room({edges:1}).g).lack,'capacity');
});

test('incomparable changes keep the conflict open and ties are not decided by record order',()=>{
  const a=witness(2),b=witness(1,1),c=witness(2,1);
  for(const rows of [[a,b,c],[c,b,a]]){
    const s=ask([witness()],rows),q=ask([witness()],rows,{full:true});
    assert.equal(s.lack,'competing-witnesses');
    assert.equal(s.retained.length,2);
    assert.equal(q.retained.length,3);
  }
  assert.equal(ask([witness(),witness()],[a]).index,0);
  assert.equal(ask([witness()],[a,a]).lack,'competing-witnesses');
  assert.equal(ask([witness()],[c,a]).index,1);
  assert.equal(ask([witness()],[c,a],{full:true}).lack,'competing-witnesses');
});

function scene({counter=0,overlay,transpose=false,extra=false,alias=false,change=false,repeat=false}={}){
  const rows=Array.from({length:40},()=>Array(54).fill(2));
  for(let k=0;k<4;k++)for(let y=1;y<=3;y++)for(let x=0;x<4;x++)
    rows[y][5*k+7+x]=k<counter?8:4;
  if(overlay!=null)rows[3][5*overlay+7]=1;
  function put(x,y,grid,unit,ink){
    for(const [j,row]of grid.entries())for(let i=0;i<row.length;i++){
      if(row[i]==='-')continue;
      for(let dy=0;dy<unit;dy++)for(let dx=0;dx<unit;dx++)rows[y+j*unit+dy][x+i*unit+dx]=ink;
    }
  }
  const source=['x-xx','x-x-','x-xx','x---'];
  const crossed=['xxxx','----','-xxx','-x-x'];
  put(8,14,change?crossed:source,change?2:1,change?3:9);
  if(extra)put(36,26,alias?source:['-x-x','xxxx','-x-x'],1,7);
  if(repeat)put(40,11,source,1,9);
  return scan(transpose?rows[0].map((_,i)=>rows.map(r=>r[i])):rows);
}
const offered={id:'q',ref:'test',law:{effect:'conform',missing:[0],test:'role'}};
function plan(x,flags={}){
  const {g,cost}=room(),proof={};
  const offer=compare(x,offered,{cost},()=>true,g,flags,proof);
  return {cost,proof,offer};
}
function boot(){
  const {g}=room();
  const x=glimpse(scene(),[6],g,{});
  assert.equal(x.list.length,1);
  const first=plan(x);
  assert.deepEqual(first.proof.link.selected,['mark','single','measure']);
  assert(predict(x,first.offer.steps[0],first.cost));
  return x;
}
test('a supported odd orientation, palette and scale change is reconstructed from disconnected members',()=>{
  for(const transpose of [false,true]){
    const {g}=room();
    const list=change=>{
      const s=scene({transpose,change});
      return describe(occurrences(s,scales(s,g),g),g);
    };
    const [p]=list(false),[q]=list(true);
    assert.equal(p.core,q.core);
    const m=align([p],[q],['size','orientation','colour'],g);
    assert.deepEqual(m.live,[['colour','orientation','size']]);
  }
});

test('only a previous reading can survive occlusion, never a new increment',()=>{
  const {g}=room();
  const ref=scales(scene(),g)[0];
  const a=measureRow(scene({counter:1}),ref,g),weak=[];
  const b=measureRow(scene({counter:2,overlay:0}),ref,g,a,weak);
  assert.equal(advanced(ref,a,b).index,1);
  assert.deepEqual(weak,[0]);
  assert.equal(measureRow(scene({counter:2,overlay:1}),ref,g,a),undefined);
  assert.equal(advanced(ref,a,measureRow(scene({counter:3}),ref,g)),false);
  assert.equal(advanced(ref,a,a),false);
  assert.equal(advanced(ref,a,measureRow(scene(),ref,g)),false);
});

test('a need for a measured distinction can switch the comparison provider',()=>{
  for(const change of [false,true]){
    const x=boot();
    const v=receive(x,scene({counter:1,extra:true,change}),room().cost,{});
    assert.equal(v.status,'confirmed');
    const {offer,proof}=plan(x);
    assert.deepEqual(proof.link.selected,['mark',change?'transform':'exemplar','consult','measure']);
    assert.equal(proof.realized.index,0);
    assert.deepEqual(plan(x,{directView:true}).offer.steps,offer.steps);
    assert.deepEqual(plan(x,{reverseView:true}).offer.steps,offer.steps);
    assert(!plan(x,{inheritedView:true}).offer);
    assert(!plan(x,{suppressView:true}).offer);
    assert(!plan(x,{skipReference:true}).offer);
    if(change)for(const k of ['fixedScale','fixedHue','fixedPose'])assert(!plan(x,{[k]:true}).offer);
  }
});
test('an unrelated change or a duplicate does not warrant selection',()=>{
  const x=boot();
  assert.equal(receive(x,scene({extra:true}),room().cost,{}).stop,'disproved-increment');
  assert.equal(x.past.length,0);
  const y=boot();
  receive(y,scene({counter:1,extra:true,alias:true}),room().cost,{});
  assert.equal(plan(y).proof.stop,'competing-witnesses');
});
test('teaching evidence and public choices are not imported by the declarative lesson',()=>{
  const {lessons,result}=derive(read(asset).sources);
  assert.deepEqual(lessons,paired.active.lessons);
  assert.deepEqual(contrast.neither,contrast.previous);
  assert.equal(lessons.length,47);
  assert.equal(result.cases.filter(q=>q.checked).length,54);
  assert.equal(result.cases.filter(q=>q.lastSelected===false).length,48);
  assert(!/MEMO|\x22scope\x22:\[|\x22episode\x22:|\x22course\x22:/.test(JSON.stringify(lessons)));
});

function indication(switchOrder=false){
  const {rows}=scene({counter:Number(switchOrder)});
  const patch=rows.slice(14,18).map(t=>t.slice(8,12));
  if(switchOrder){
    for(const [j,row]of patch.entries()){
      rows[j+25].splice(36,4,...row);
      rows[j+14].splice(8,4,...[...['xxxx','x--x','-x-x','x--x'][j]].map(c=>c==='x'?9:2));
    }
  }
  const dx=switchOrder?10:0;
  for(let i=0;i<8;i++){
    rows[12][6+dx+i]=rows[19][6+dx+i]=1;
    rows[12+i][6+dx]=rows[12+i][13+dx]=1;
  }
  if(dx)for(let i=0;i<4;i++){
    rows[i+14].splice(8+dx,4,...rows[i+14].slice(8,12));
    rows[i+14].fill(2,8,12);
  }
  return scan(rows);
}
test('changing the bearer of a frame does not transmit the content identity',()=>{
  for(const outerWitness of [true,false]){
    const flags={outerWitness,blindMark:true};
    const x=glimpse(indication(),[6],room().g,flags);
    assert.deepEqual(x.list[0].box,[8,14,11,17]);
    assert.deepEqual(x.list[0].attention,[6,12,13,19]);
    const prior=plan(x,flags);
    assert(prior.offer);
    const change=receive(x,indication(true),room().cost,flags);
    assert.equal(change.status,'confirmed');
    const {proof,offer}=plan(x,flags);
    assert.deepEqual(proof.opportunity.marked,[0]);
    assert.deepEqual(offer.steps,[{d:6,p:outerWitness?[19,15]:[37,26]}]);
    assert.deepEqual(proof.opportunity.witnesses[0].extent,outerWitness?[16,12,23,19]:[18,14,21,17]);
  }
});

test('a cue and its content remain distinct even when a shared decision hides the difference',()=>{
  const x=glimpse(indication(),[6],room().g,{});
  plan(x);
  receive(x,indication(true),room().cost,{});
  const {proof}=plan(x);
  assert.equal(proof.realized.index,0);
  assert.equal(proof.opportunity.match.index,1);
  assert.equal(proof.realized.guess,'unique-salience');
});
