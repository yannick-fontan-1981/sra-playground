import assert from 'node:assert/strict';
import test from 'node:test';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Inferences} from '../../src/gsa/factors/inferences.mjs';
import {coordinates} from '../../src/gsa/factors/cartesian.mjs';
import {instructionFields} from '../../src/gsa/factors/actor-registers.mjs';
import {initialState,tick,issue,readout,success,agreement} from '../../src/gsa/factors/instructions.mjs';
import {synthesize,stable,editWord} from '../../src/gsa/factors/programs.mjs';
import {Omission} from '../../src/gsa/factors/omission.mjs';
import {RegisterStudy} from '../../src/gsa/factors/register-study.mjs';

const rows=read(evidence+'U198b-frames.json.gz').find(t=>t.code==='STCK').grids.map(g=>
  g.match(/.{64}/g).map(r=>[...r].map(x=>parseInt(x,16))));

function line(points,records,n,{risks=[],pads=[points[0]],symbols=[17,3,12,4]}={}){
  const [a,b,c,d]=symbols,all=Array.from({length:n},(_,i)=>i);
  const index=k=>all.includes(k)?k:-1;
  return {
    initial:{actors:points.map((site,i)=>({site,ink:i+10}))},records,
    symbols:new Map([
      [a,{role:'step',to:all.map(k=>index(k+1))}],
      [b,{role:'shorten'}],
      [c,{role:'step',to:all.map(k=>index(k-1))}],
      [d,{role:'repel'}]
    ]),
    radial:all.map(i=>all.map(j=>Math.abs(i-j)===1?index(j+j-i):-2)),
    pads:new Set(pads),risks:new Set(risks),capacity:3,alphabet:symbols,
  };
}
test('edit instructions preserve the longest ordered prefix under deletion and append',()=>{
  const old=[7,3,7,5],goal=[7,7,8];
  const edits=editWord(old,goal);
  assert.deepEqual(edits,[{remove:3},{remove:1},{add:8}]);
  for(const t of edits)if(t.add!=null)old.push(t.add);else old.splice(t.remove,1);
  assert.deepEqual(old,goal);
  assert.deepEqual(editWord(old,goal),[]);
});
test('an earlier contact shortens the executed prefix before a reply can act',()=>{
  const f=line([1,2],[[3],[17,12]],4);
  const s=initialState(f),t=tick(f,s);
  assert.deepEqual(t.p,[1,3]);
  assert.deepEqual(t.h,[1,1]);
  assert.deepEqual(s,initialState(f));
  assert.deepEqual(readout(f,t).map(t=>t.word),[[3],[17]]);
  issue(f,t,0,17);
  issue(f,t,0,3);
  assert(success(t));
});
test('a push requires a place to land and a hole differs from a missing place',()=>{
  for(const [count,risks,end]of [[3,[],2],[4,[],3],[4,[3],-1]]){
    const f=line([1,2],[[4],[17]],count,{risks});
    const s=initialState(f);
    issue(f,s,0,4);
    assert.equal(s.p[1],end);
    assert.equal(success(s),end===-1);
  }
  const f=line([1,2,3],[[4],[17],[3]],5),q=initialState(f);
  issue(f,q,0,4);
  assert.deepEqual(q.p,[1,2,3]);
});
test('simultaneous choices of the same empty place make an assumed order unsafe',()=>{
  const f=line([0,2,4],[[12],[17],[12]],5);
  const s=initialState(f);
  assert.notDeepEqual(tick(f,s,[1,2]).p,tick(f,s,[2,1]).p);
  assert(!stable(f,[{word:[12],calls:1}]));
  assert(!stable(f,[{word:[12],calls:1}],1));
});
test('synthesis respects time, repeated execution, idle opponents and a bounded search',()=>{
  for(const symbols of [[17,3,12,4],[5,19,2,6],[85,32,4,96]]){
    const [a,b]=symbols;
    const f=line([0,5],[[],[a]],6,{symbols});
    f.capacity=2;
    const r=synthesize(f,7);
    assert(r.best);
    assert.equal(r.best.cost,6);
    assert.deepEqual(r.best.stages.map(t=>[t.word,t.calls]),[[[a,b],4]]);
    assert(!synthesize(f,5).best);
    assert(!synthesize(f,7,{maxCalls:1}).best);
    assert(synthesize(f,7,{limit:1}).cut);
    assert(!stable(f,[{word:[a,b],calls:1},{word:[a,b],calls:3}]));
  }
});
test('calibration is independent of the projected builder and of the lexical dictionary',()=>{
  const s=scan(rows[0]);
  const offer=name=>{
    const a=new Inferences([],configuration(name));
    return a.probes.find(t=>t instanceof RegisterStudy)?.propose(s,[5,6],8);
  };
  assert(!offer('factoredcrossing'));
  assert(!offer('factoredregisterswithoutregisterplan'));
  const first=offer('factoredregisters');
  assert(first);
  assert.deepEqual(first.proof,offer('factoredregisterswithoutglyphslexicongridframeslatticebuildcrossingplan').proof);
  assert.equal(first.proof.models,2);
  assert.equal(first.proof.memory,0);
  assert(!new RegisterStudy().propose(s,[6],8));
  assert(!new RegisterStudy().propose(s,[5,6],2));
  assert(!new RegisterStudy().propose(scan(rows[0].map(r=>r.map(()=>0))),[5,6],8));
});
test('a measured word and independently painted stack predict the next edit under symmetry',()=>{
  for(const swap of [true,false])for(const reverseX of [true,false])for(const reverseY of [true,false]){
    const m=coordinates({swap,reverseX,reverseY},64,64);
    const s=scan(m.raster(rows[0]).map(r=>r.map(c=>41-c)));
    const fields=instructionFields(s);
    assert.equal(fields.length,1);
    const [f]=fields;
    assert(agreement(f,initialState(f),s));
    const t=new RegisterStudy().propose(s,[5,6],8);
    assert.equal(t.proof.phase,'remove');
    assert.deepEqual(m.point(t.command.p),[5,50]);
    assert.equal(t.proof.remaining,3);
    assert(!agreement(t.field,t.next,s));
  }
});
test('only discriminated effects survive across boundaries and a mismatch stops editing',()=>{
  const study=new RegisterStudy(),s=scan(rows[0]);
  const first=study.propose(s,[5,6],8);
  const entry=[...first.field.symbols].find(([,t])=>t.form),[c,role]=entry;
  const win={...initialState(first.field),p:[1,-1],h:[2,0]};
  const tie={...first,terminal:true,next:win,tests:[{c,role:role.role,states:[win]}]};
  assert.deepEqual(study.observe(s,undefined,first.command,true,tie).learned,[]);
  assert.equal(study.memory.size,0);
  const unique={...tie,tests:[{c,role:role.role,states:[initialState(first.field)]}]};
  assert.equal(study.observe(s,undefined,first.command,true,unique).learned.length,1);
  study.boundary();
  const t=study.propose(s,[5,6],8);
  assert.equal(t.proof.models,1);
  assert.equal(t.proof.bindings[0].seen,1);
  assert(!study.observe(s,s,t.command,false,t).ok);
  assert.equal(study.memory.size,1);
  assert(!study.propose(s,[5,6],8));
  const b={left:6,canUndo:true,canReset:true,o:{frame_hash:'after'}};
  assert.equal(study.recovery(b,{hash:'start'},{hash:'before'}).host,'undo');
  assert.equal(study.recovery({...b,canUndo:false},{hash:'start'},{hash:'before'}).host,'reset');
  assert(!study.recovery(b,{hash:'start'},{hash:'after'}));
});
test('a paid omission stays available when the supporting observation is stale, over budget or absent',()=>{
  const a={facts:{responded:true,limited:true,localEffect:true},command:{d:6,p:[1,1]},ref:'start',
    where:[1,1],old:{w:7,h:8,label:()=>({bounded:true,rectangular:true,scale:1,area:5})}};
  const sequence={previous:a,trials:new Map(),priors:{enabled:{belief:.9}}};
  const b={o:{available_action_refs:['ACTION5','ACTION6'],state:'NOT_FINISHED'},left:12,canReset:true};
  const previous={ref:'start',hash:'x',menu:'ACTION5,ACTION6'};
  const trial=(continued,forecastCost=true)=>{
    const study=new Omission({forecastCost}),top={route:[5],inference:{},continued};
    const act=study.initiate(sequence,b,top,previous,previous,1);
    return [act?.host,top.inference.deferred?.remaining,study.tested.size];
  };
  const current={ref:'start',remaining:7};
  assert.deepEqual(trial(current),[undefined,7,0]);
  for(const value of [undefined,{ref:'stale',remaining:7},{ref:'start',remaining:13}])
    assert.deepEqual(trial(value),['reset',undefined,1]);
  assert.deepEqual(trial(current,false),['reset',undefined,1]);
});
