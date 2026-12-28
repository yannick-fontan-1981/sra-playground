import assert from 'node:assert/strict';
import test from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {apply,infer,induceCases,caseExperiment} from '../../src/gsa/factors/cases.mjs';
import {duplication,grouping,jointLoss,multiplicity,witness} from '../../src/gsa/factors/grouping.mjs';
import {viewpoint,changeView,verifyRecall,verifyWindow,windowHits,compareMargins} from '../../src/gsa/factors/view-address.mjs';
import {Exemplar,outlier} from '../../src/gsa/factors/exemplars.mjs';
const words=(size,read)=>{
  const examples=[];
  for(let n=1;n<=size;n++)for(let k=0;k<2**n;k++){
    const items=Array.from({length:n},(_,j)=>k>>j&1);
    examples.push({fields:{items},label:read(items)});
  }
  return examples;
};
const rule=(group,mode,level,value)=>({labels:[0,1],groups:true,
  tests:[{left:{op:'multiplicity',field:'items',group,mode,level},test:'atLeast',value}]});
test('sample laws do not replace the previous edition',()=>{
  assert.deepEqual(configuration('factoredsampleswithoutsamples'),configuration('factoredjourneys'));
});
test('W009 M · an interval, a frequency and a recurrent class have different cardinalities',()=>{
  const xs=['k','k','b','b','b','k','k','z'];
  const p=grouping(xs);
  assert.deepEqual(p,{occurrences:[4,3,1],intervals:[2,3,2,1],returns:[2,1,1]});
  const count=group=>multiplicity(p,{group,mode:'atLeast',level:2});
  assert.deepEqual(Object.keys(p).map(count),[2,3,1]);
});
test('W009 P · equivalent thresholds survive until a repeated observation separates them',()=>{
  const laws=[2,3].map(n=>rule('occurrences','atLeast',n,1));
  for(const xs of ['ab','aaa','abbba']){
    const values=laws.map(q=>apply(q,{items:[...xs]}));
    assert.equal(values[0],values[1]);
  }
  const q=witness(laws,{items:[9,4]},apply);
  assert.equal(q.disagreement,true);assert.deepEqual(q.labels,[1,0]);
  assert.equal(q.change,'repeat');
});
test('W010 M · a repeated run can induce a label independent of the class vocabulary',()=>{
  const samples=words(6,items=>/(000|111)/.test(items.join('')));
  const model=induceCases(samples,{sampleLaws:true});
  assert(!induceCases(samples));
  const label=items=>infer(model,{items}).label;
  assert.equal(label(['a','b','b','a','b']),false);
  assert.equal(label(['a','b','b','b','a']),true);
  assert.equal(label([8,7,8,8]),false);
});
test('W010 P · compressing a sequence is rejected if a label depends on length of a run',()=>{
  const m=induceCases(words(6,x=>/(000|111)/.test(x.join(''))),{sampleLaws:true});
  const xs=[5,8,8,5],v=duplication(xs,1);
  assert.deepEqual(grouping(v).returns,grouping(xs).returns);
  const {probe}=caseExperiment(m,{items:v});
  assert.equal(probe.change,'compress');
  assert.notDeepEqual(probe.origin,probe.labels);
});
test('W011 M · a three-part majority is induced and aliases cannot silently vote twice',()=>{
  const rows=Array.from({length:8},(_,i)=>({label:[1,2,4].filter(k=>k&i).length>=2,
    fields:{a:[i&1],b:[i>>1&1],c:[i>>2&1]}}));
  const m=induceCases(rows,{sampleLaws:true});
  assert.equal(m.solutions[0].join,'count');
  for(const x of rows)assert.equal(infer(m,x.fields).label,x.label);
  assert(!infer(m,{a:[1],b:[0]}));
  const aliases=induceCases(rows.map(t=>({...t,fields:{...t.fields,z:t.fields.a}})),{sampleLaws:true});
  assert(!infer(aliases,{a:[1],z:[0],b:[0],c:[1]}));
});
test('W011 P · a joint loss distinguishes agreement, conjunction and a majority',()=>{
  const equality=jointLoss(xs=>new Set(xs).size===1,3);
  const required=jointLoss(xs=>xs.every(Boolean),3);
  const vote=jointLoss(xs=>xs.filter(Boolean).length>=2,3);
  assert(equality.separate&&required.separate&&!vote.separate);
  assert(equality.restored&&!required.restored&&!vote.restored);
  assert(jointLoss(()=>undefined,3).open);
});
const grid=(w=15,h=9)=>Array.from({length:h},()=>Array(w).fill(0));
const directory=n=>({marks:Array.from({length:n},(_,i)=>[i+2,7]),slots:new Map()});
test('W132 M · a spatial offset and a temporal index vary independently and commute',()=>{
  const row=directory(5),base=viewpoint(row,[0,0,2,2],1);
  const go=(s,a)=>changeView(s,row,a).next;
  const x=go(base,{pan:[1,-1]}),y=go(base,{delta:2});
  assert.equal(x.slot,1);assert.deepEqual(y.window,base.window);
  assert.deepEqual(go(x,{delta:2}),go(y,{pan:[1,-1]}));
  assert.deepEqual(go(base,{delta:-2,cycle:true}).slot,4);
});
test('W132 P · a restored view must have both the requested mark and the requested window',()=>{
  const row=directory(5),g=grid(),q=row.marks[2];
  row.slots.set(String(q),{i:16,display:[[1,5]]});
  const pose=viewpoint(row,[0,0,1,0],2,[2,3]);
  g[3].splice(2,2,1,5);g[7][2]=3;
  assert.equal(verifyRecall(g,row,pose,outlier),false);
  g[7][2]=0;g[7][4]=3;
  assert.equal(verifyRecall(g,row,pose,outlier),true);
  g[3][3]=null;
  assert.equal(verifyRecall(g,row,pose,outlier),undefined);
});
test('W133 M · a direct jump depends on the current directory size',()=>{
  const row=directory(5),base=viewpoint(row,[0,0,2,2],1);
  assert.equal(changeView(base,row,{select:4}).distance,3);
  assert(!changeView(base,directory(4),{select:4}));
  const other=directory(8);other.marks[4]=[12,7];
  assert.deepEqual(changeView(base,other,{select:4}).command.p,[12,7]);
});
test('W133 P · a live selector forecasts the display after a non-neighbouring jump',()=>{
  const row=directory(5),s=grid(),sample=[[7,2],[2,7]];
  const model={axes:[row.marks],sample,box:[0,1,5,4],exemplar:[9,1,10,2],support:5};
  const write=(x,g)=>sample.forEach((r,i)=>g[i+1].splice(x,2,...r));
  write(9,s);s[7][2]=3;
  const goal=structuredClone(s);goal[7][2]=0;goal[7][6]=3;write(1,goal);
  row.slots.set(String(row.marks[4]),{i:8,p:row.marks[4],hits:[[1,1,2,2]],display:goal.slice(1,5).map(r=>r.slice(0,6))});
  const f=new Exemplar(model,{sampleLaws:true});
  f.tested=true;f.maps=[row];
  const p=f.propose({rows:s},[6]);
  assert.equal(p.proof.jump.distance,4);
  assert(p.test({rows:goal}));
  goal[7][6]=0;goal[7][3]=3;
  assert(!p.test({rows:goal}));
});
test('W134 M · required emptiness, omitted content and an unmeasured value differ',()=>{
  const r=[[1,2,1,null,1,0]];
  const q=[0,2,4].map(x=>verifyWindow(r,[x,0],[[1,0]]).agrees);
  assert.deepEqual(q,[false,undefined,true]);
  assert(verifyWindow(r,[0,0],[[1,null]]).agrees);
  assert.equal(verifyWindow(r,[0,0],[[null,null]]).agrees,undefined);
});
test('W134 P · compare windows of identical foreground while withholding hidden competitors',()=>{
  const sample=[[3,0]],r=[[3,2,3,0,3,null]];
  const q=windowHits(r,[0,0,5,0],sample);
  assert.deepEqual(q.hits,[[2,0,3,0]]);assert.deepEqual(q.uncertain,[[4,0,5,0]]);
  assert(!windowHits(r,[0,0,5,0],sample,2).hits.length);
});
function doubles(){
  const rows=grid(20,9),source=[15,4,17,4],hits=[[2,4,4,4],[9,4,11,4]];
  for(const [x,y] of [source,...hits])rows[y].splice(x,3,4,4,8);
  rows[2].splice(15,3,7,0,0);
  rows[2].splice(2,3,7,0,0);
  return {rows,source,hits,bounds:[0,0,13,8]};
}
test('W135 M · two identical interiors are distinguished by a relation beyond the immediate border',()=>{
  const {rows,source,hits,bounds}=doubles();
  assert(!compareMargins(rows,source,hits,bounds,1).selected);
  const q=compareMargins(rows,source,hits,bounds,2);
  assert.equal(q.reasons[0].depth,2);assert.deepEqual(q.selected,hits[0]);
  rows[2][9]=null;
  assert(!compareMargins(rows,source,hits,bounds,2).selected);
});
test('W135 P · move only the surrounding detail, remove it, then change the competing match',()=>{
  const {rows,source,hits,bounds}=doubles();
  const task=new Exemplar({box:bounds,exemplar:source,sample:[[4,4,8]],axes:[],support:2},{sampleLaws:true});
  const offer=()=>task.propose({rows},[6])?.command.p;
  assert.deepEqual(offer(),[3,4]);
  rows[2][9]=7;
  assert(!compareMargins(rows,source,hits,bounds).selected);
  assert(!offer());
  rows[2][2]=0;
  assert.deepEqual(offer(),[10,4]);
  rows[2][15]=0;
  assert(!compareMargins(rows,source,hits,bounds).selected);
});
