import assert from 'node:assert/strict';
import test from 'node:test';
import {distinguish,alternatives,comparisons} from '../../src/gsa/factors/counterparts.mjs';
import {controls,indexEffect} from '../../src/gsa/factors/index-actions.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {recall,Symbols} from '../../src/gsa/factors/symbols-in-use.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

test('a separating set can distinguish near copies but cannot resolve an alias',()=>{
  const reference=[1,2,3,4];
  const rivals=[[1,3,3,4],[0,2,3,4],[1,2,3,4],[0,2,3,1]].map((vector,id)=>({id,vector}));
  const a=distinguish(reference,rivals);
  assert.equal(a.unique,false);
  assert.deepEqual(a.aliases,[2]);
  assert.equal(a.nearest.distance,1);
  assert.deepEqual(a.test,[[0,1,2],[1,2,1]]);
  for(const {id,vector} of rivals)assert.equal(a.test.some(([i,v])=>vector[i]!==v),id!==2);
  assert.throws(()=>distinguish(reference,[{id:0,vector:[1,2]}]));
});
test('two occurrences can coincide under one equivalence and disagree under another',()=>{
  const x={identity:'2x1/4,5',form:'2x1/1,1',orbit:'1x2/1,1'};
  const y={identity:'1x2/9,8',form:'1x2/1,1',orbit:x.orbit};
  const z={identity:'1x1/4',form:'1x1/1',orbit:'1x1/1'};
  const previous={items:[x,z],chosen:z};
  const now=[y,x],beliefs=new Map([['identity/spared',{for:2,against:1}]]);
  const r=alternatives(now,x,recall(previous,now,beliefs).comparisons);
  assert.equal(r.ambiguous,true);
  assert.deepEqual(r.measurements.find(t=>t.view==='orbit').aliases,[0]);
  assert.deepEqual(r.measurements.find(t=>t.view==='identity').aliases,[]);
  assert.equal(r.modes.find(t=>t.key==='identity/spared').seen,2);
  const same=alternatives([z,y],z,recall(previous,[z,y],beliefs).comparisons);
  assert.equal(same.measurements[0].test[0][0],0);
});
test('bag, silhouette and foreground tests compete with the full sample',()=>{
  const model={box:[3,4,4,5],sample:[[0,1],[2,0]]};
  const displays=[[[0,2],[1,0]],[[1,0],[0,2]],[[3,1],[2,0]],model.sample];
  const r=comparisons(model,displays.map((display,i)=>({display,i,p:[0,i]})));
  assert.equal(r.examined,4);
  assert.equal(r.near[2].distance,1);
  assert.deepEqual(r.coordinates,[[3,3,4]]);
  assert.deepEqual([r.bag,r.shape,r.foreground],[2,1,1]);
  assert.equal(r.evidence.test.length,2);
});
test('the predominant ink of a crop need not be the background of the surrounding world',()=>{
  const model={box:[0,0,6,0],sample:[[3,3,2]]};
  const group=[[3,3,2,0,0,0,0],[3,2,3,0,0,0,0],[3,3,0,0,0,0,0]];
  const r=comparisons(model,group.map((a,i)=>({display:[a],i,p:[0,i]})));
  assert.equal(r.ground,0);
  assert.equal(r.both,1);
  assert.deepEqual(r.necessary,[{pixel:2,count:1,example:[2,0,0]}]);
  const tied=comparisons(model,[{display:[[3,3,2,2]],i:0,p:[0,0]}]);
  assert.equal(tied.ground,undefined);
  assert.equal(tied.shape,undefined);
  assert.equal(tied.coordinates.length,1);
});
function strip(transpose=false,missing=false){
  const frame=Array.from({length:19},()=>Array(35).fill(0));
  const paint=(x,y,p)=>p.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!==' ')frame[y+j][x+i]=+c}));
  paint(2,11,['3333333','3     3','3  5  3','3  55 3','3  5  3','3     3','3333333']);
  paint(12,12,['  7',' 77','777',' 77','  7']);
  if(!missing)paint(23,12,['7  ','77 ','777','77 ','7  ']);
  for(let i=0;i<3;i++)paint(10+6*i,8,['22','22']);
  const m={box:[1,1,15,6],exemplar:[19,1,21,4]};
  let marks=[[10,8],[16,8],[22,8]];
  const invert=([a,b,c,d])=>[b,a,d,c];
  if(transpose){
    m.box=invert(m.box);m.exemplar=invert(m.exemplar);marks=marks.map(p=>p.reverse());
  }
  const s=scan(transpose?frame[0].map((_,i)=>frame.map(r=>r[i])):frame);
  const row={marks,slots:new Map([[key(marks[0]),{hits:[[1,1,3,3]]}]])};
  return {m,row,panel:controls(s,m,marks)};
}
test('navigation can be clamped, circular, directly addressed or absent on both axes',()=>{
  for(const vertical of [true,false]){
    const {panel,m,row}=strip(vertical);
    const read=(p,i=0)=>indexEffect(m,row,panel,i,{d:6,p:vertical?[...p].reverse():p});
    assert.equal(panel.buttons.length,3);
    assert.equal(read([13,14]).bounded,true);
    assert.equal(read([25,14]).index,1);
    assert.deepEqual(read([5,14],1).series,[2,0,1]);
    assert.equal(read([23,9]).index,2);
    assert.equal(read([2,3]).event,'accept');
    assert.equal(read([4,4]).event,'refuse');
    assert.equal(read([1,1],2),undefined);
    assert.equal(read([0,0]).event,'empty');
    assert.equal(indexEffect(m,row,panel,1,{d:vertical?4:2}),undefined);
    assert.equal(strip(vertical,true).panel.buttons.length,0);
    row.slots.get(key(row.marks[0])).hits.push([5,2,7,3]);
    assert.equal(read([3,2]),undefined);
  }
});
test('a restoration request expires with the observation and cannot spend the final needed gesture',()=>{
  const instance=new Symbols();
  const b={canUndo:true,left:4,o:{observation_ref:7}};
  const candidate={ref:7,remaining:3,observed:2,at:3,past:[1,2,3]};
  instance.rewind=candidate;
  assert.equal(instance.recovery({...b,left:3},{}),undefined);
  assert.equal(instance.recovery(b,{}),undefined);
  instance.rewind=candidate;
  assert.equal(instance.recovery({...b,o:{observation_ref:8}},{}),undefined);
  instance.rewind=candidate;
  assert.deepEqual(instance.recovery(b,{}).restoreSight,candidate.past);
  assert.deepEqual(configuration('factoredrelativewithoutdiscriminants'),
    {...configuration('factoredrelative'),noDiscriminants:true});
});

test('removing the only cue adds all rival addresses without confusing ties or changing the support',()=>{
  const rivals=[[1,1,2],[1,1,3],[0,1,2],[2,1,0]].map((vector,id)=>({vector,id}));
  const check=()=>distinguish([1,1,0],rivals,{omit:{target:4,start:1}}).omissions;
  assert.deepEqual(check(),{start:1,baseline:[4],counts:[1,3],essential:[2],
    newMatches:[{feature:2,extra:[0,1]}]});
  rivals.push({id:5,vector:[1,1,0]});
  assert.deepEqual(check().essential,[]);
  assert.deepEqual(check().counts,[2,4]);
});
test('an irrelevant feature of a reference can become decisive elsewhere',()=>{
  const sample=[[1,3]],p=[1,1],model={box:[2,2,3,2],sample};
  const trials=extra=>comparisons(model,[{i:3,p,display:sample},{i:7,p,display:[extra]}],true).omissions;
  assert.deepEqual(trials([0,3]).essential,[0]);
  assert.deepEqual(trials([1,0]).essential,[1]);
  assert.deepEqual(trials([2,2]).essential,[]);
  assert.deepEqual(trials([0,3]).newMatches[0].extra[0],{slot:7,selector:p,window:[2,2,3,2]});
});
