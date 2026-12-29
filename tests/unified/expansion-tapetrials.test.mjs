import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {cards} from '../../src/gsa/factors/actor-registers.mjs';
import {initialState,tick,stamp} from '../../src/gsa/factors/instructions.mjs';
import {executionTests} from '../../src/gsa/factors/execution-study.mjs';
import {registerViews,editOnly,reorient,verifyBasis,occurrences,duration,pauses,timingControl,rejected,
  resumeFrom,phaseState,activationSeries,hiddenLengths,reentry} from '../../src/gsa/factors/tape-trials.mjs';
import {responseWindow,turnDetours,damage,reviseTail,supportChain,approach,receiving,varyGround,
  temporaryBlock,deferredRisk,roundTrip,repeatIfUseful,settlement,mandatory} from '../../src/gsa/factors/reaction-trials.mjs';
const all=(n,f)=>Array.from({length:n},(_,k)=>f(k));
const A='advance',B='back',D='reduce',R='shift';
function belt(p,records,n=7,risks=[]){
  const positions=all(n,i=>[i,0]),step=i=>i>=0&&i<n?i:-1;
  const symbols=new Map([[A,{role:'step',d:[1,0],to:all(n,i=>step(i+1))}],
    [B,{role:'step',d:[-1,0],to:all(n,i=>step(i-1))}],[D,{role:'shorten'}],[R,{role:'repel'}]]);
  const board={field:positions.map(([x])=>({p:[1+x*3,2]}))};
  return {initial:{actors:p.map(site=>({site}))},records,symbols,positions,board,
    pads:new Set([p[0]]),source:{along:[1,0],out:[0,1]},
    radial:all(n,i=>all(n,j=>Math.abs(i-j)===1?step(j+j-i):-2)),
    alphabet:[A,B,D,R],risks:new Set(risks),capacity:6};
}
function log(f){
  const events=[];tick(f,initialState(f),undefined,e=>events.push(e));return events;
}
const machine=belt([0,5],[[A,A],[B]]);
const s=initialState(machine);
test('W180 M · distinguish a panel, a local read and an independent clock witness',()=>{
  const t=registerViews(machine,s,[{c:A},{c:B}]);
  assert.deepEqual(t.body,[A,A]);assert.deepEqual(t.panel,[A,B]);assert.deepEqual(t.clock,[0,5,1]);
});
test('W180 P · reject a spurious shared edit if a third participant has already moved',()=>{
  const a=registerViews(machine,s,[{c:A},{c:A}]);
  const b={...a,panel:[A,D,A],body:[A,D,A]};
  assert(editOnly(a,b,1,false));assert(editOnly(b,a,1,true));
  assert(!editOnly(a,{...b,clock:[0,4,1]},1,false));assert(!editOnly(a,{...b,body:[A,A,D]},1,false));
});
test('W181 M · intrinsic commands retain their addresses under an oblique embedding',()=>{
  const f=reorient(machine,[[1,0],[1,1]]);
  assert.deepEqual(f.positions[2],[2,2]);assert.equal(f.symbols.get(A).to[2],3);
  assert(!reorient(machine,[[1,1],[1,1]]));
});
test('W181 P · replay after turning and shearing the network, reject a corrupt neighbour',()=>{
  const basis=[[0,1],[-1,1]];
  assert(verifyBasis(machine,s,basis).agrees);
  const broken=belt([0,5],[[A,A],[B]]);
  broken.symbols.get(A).to[0]=3;
  assert(!verifyBasis(broken,s,basis).agrees);
});
test('W182 M · two adjacent copies can have two slots even when no blank separates them',()=>{
  assert.deepEqual(occurrences([A,A,B,A]).map(t=>t.count),[2,1,1]);
  const read=rows=>cards({rows:rows.map(t=>[t])},{...machine,tapeTests:true,
    register:{limit:5,ticks:[1,3],point:y=>[0,y]}}).map(t=>t.c);
  assert.deepEqual(read([0,A,A,A,0]),read([0,A,0,A,0]));
  assert.deepEqual(read([0,A,0,0,0]),[A]);
});
test('W182 P · extended exposure and repeated execution make different event predictions',()=>{
  const t=duration(machine,s);
  assert.equal(t.all.used,2);assert.equal(t.merged.used,1);assert.notEqual(t.all.end,t.merged.end);
  assert.deepEqual(t.all.changes,[0,1]);
});
const premature=belt([0,2],[[D,A],[B,B]]);
test('W183 M · a materially silent instruction still occurs before the approach',()=>{
  assert.deepEqual(pauses(log(premature)),[0]);
});
test('W183 P · deletion saves a slot while a permutation changes the effect',()=>{
  const q=timingControl(premature,initialState(premature),0);
  assert.deepEqual(q.original.physical,q.without.physical);assert.equal(q.without.used,1);
  assert.equal(q.original.reserved-q.without.reserved,1);
  assert.notDeepEqual(q.swapped.physical,q.original.physical);
});
test('W184 M · an edge, an occupied destination and a missing support differ',()=>{
  assert.equal(rejected(machine,s,0,B),'edge');
  assert.equal(rejected(machine,{...s,p:[0,1]},0,A),'occupied');
  const f=belt([0,4],[[A],[B]]);f.symbols.get(A).to[0]=-1;
  assert.equal(rejected(f,initialState(f),0,A),'missing');
});
test('W184 P · resume at the actual position and the next rank after an unsuccessful command',()=>{
  const f=belt([1,2],[[A,B],[D]]);
  const q=resumeFrom(f,log(f)[0].after,0,1);assert.deepEqual(q.p,[0,2]);
  assert.deepEqual(resumeFrom(f,{...initialState(f),p:[3,4]},0,1).p,[2,4]);
});
test('W185 M · position is insufficient when the visible reserve or phase changes',()=>{
  assert.notEqual(phaseState(s,0),phaseState(s,1));
  assert.notEqual(phaseState(s,0),phaseState({...s,h:[1,1]},0));
  assert.notEqual(phaseState(s,0),phaseState({...s,word:[B,A]},0));
});
test('W185 P · an unresolved phase prevents an unwarranted cycle verdict',()=>{
  const f=belt([0,6],[[B],[A]]);
  assert.equal(activationSeries(f,initialState(f)).repeated,0);
  assert(activationSeries(f,initialState(f),[undefined],3).cut);
  const q=activationSeries(machine,s);assert.notEqual(q.history[0].to,q.history[1].to);
});
test('W186 M · retain several extents when the register runs beyond the upper border',()=>{
  assert.deepEqual(hiddenLengths([4,1],[0,1],10,10,1,4),[1,2,3,4]);
  assert.deepEqual(hiddenLengths([4,6],[0,1],10,10,1,4),[1]);
});
test('W186 P · the support displacement differs from that of the apparent centre upon return',()=>{
  const [q]=reentry([4,1],[4,3],[0,1],10,10,[3]);
  assert.deepEqual(q.anchorShift,[0,2]);assert.deepEqual(q.visibleShift,[0,1]);assert.equal(q.now,3);
});
const window=belt([0,1,3],[[A],[D],[A]],5);
test('W187 M · the same executions can leave different states when their order is swapped',()=>{
  const q=initialState(window);
  const a=responseWindow(window,q,[1,2]),b=responseWindow(window,q,[2,1]);
  assert.notEqual(a.end,b.end);assert(a.contacts.length&&b.contacts.length);
});
test('W187 P · testing a longer preparation can restore a common surviving outcome',()=>{
  const [change]=turnDetours(window,initialState(window));
  assert(change.repairs.length);assert(!change.first.alive);
  const altered={...initialState(window),word:[A,change.repairs[0]],h:[2,1,1]};
  const x=responseWindow(window,altered,[1,2]),y=responseWindow(window,altered,[2,1]);
  assert(x.alive&&y.alive);assert.equal(x.end,y.end);
});
test('W188 M · damage cannot make an already issued command unexecuted',()=>{
  const q=damage({...s,h:[4,1]},0,3,2);
  assert.equal(q.before,2);assert.equal(q.after,3);assert.equal(q.editable,0);
});
test('W188 P · revision is limited to the surviving unissued part',()=>{
  const q=damage({...s,h:[4,1]},0,2,1);
  assert.deepEqual(reviseTail([B,A,D,A],q,[R]),{past:[B,A],future:[R],remaining:3});
  assert(!reviseTail([B,A,D,A],q,[D,A]));
});
const slide=belt([0,1],[[R,A,R],[A]],5,[3]);
test('W189 M · recover different contact poses backwards from successive displacements',()=>{
  const chain=supportChain(slide,log(slide));
  assert.deepEqual(chain.map(t=>t.support),[1,0]);assert.equal(chain[0].landing,3);
});
test('W189 P · a displaced support is useless when another body occupies its approach',()=>{
  const [last]=supportChain(slide,log(slide));
  assert.deepEqual(approach(slide,last).reachable,[1]);assert.deepEqual(approach(slide,last,[1,2]).reachable,[]);
});
test('W190 M · the receiver of a push can lose integrity on arrival',()=>{
  const e=log(slide)[2];
  const [answer]=receiving(slide,e.before,0,R);
  assert(!answer.present);assert.equal(answer.integrity,0);assert.equal(answer.landing,3);
});
test('W190 P · change only the landing surface, keeping actor and operation fixed',()=>{
  const t=varyGround(slide,log(slide)[2].before,0,R,3);
  assert.equal(t.neutral[0].p,3);assert.equal(t.distinct[0].p,-1);
  assert.equal(t.neutral[0].integrity,1);assert.equal(t.distinct[0].integrity,0);
});
const hazard=belt([2,1],[[B],[A]],7,[3]);
test('W191 M · record the temporary occupation on the autonomous reply',()=>{
  const [t]=temporaryBlock(hazard,log(hazard));assert.equal(t.holder,0);assert.equal(t.k,2);
});
test('W191 P · same program under a different occupation yields a loss only on the next activation',()=>{
  const [q]=temporaryBlock(hazard,log(hazard));
  const r=deferredRisk(hazard,q,5);
  assert.equal(r.blocked.at,1);assert.equal(r.free.at,2);
  assert.equal(r.blocked.later,1);assert.equal(r.free.later,-1);
});
const circuit=belt([1,2],[[D],[B,B,B]]);
test('W192 M · a closed spatial excursion can decrease another quantity despite unchanged positions',()=>{
  const prior=initialState(circuit),after=tick(circuit,prior);
  assert.deepEqual(prior.p,after.p);assert.equal(roundTrip(prior,after).gain,1);
});
test('W192 P · price the return under reaction, stop on exhaustion, damage or absence of progress',()=>{
  const q=repeatIfUseful(circuit,initialState(circuit));assert.equal(q.history.length,3);assert(q.credit);
  const bad=belt([1,2],[[D,D],[D,D,D,D]]);
  assert.equal(repeatIfUseful(bad,initialState(bad)).blocked.safe,false);
  const nil=belt([0,6],[[B],[A]]);
  assert.equal(repeatIfUseful(nil,initialState(nil)).blocked.gain,0);
});
const unsafe=belt([1,2],[[D,A],[B]],5,[2]);
test('W193 M · the first satisfying state need not survive the mandatory suffix',()=>{
  const r=settlement(log(unsafe));
  assert.deepEqual(r,{first:0,later:1,credit:false});
});
test('W193 P · contrast the first hypothetical stop with actual full execution',()=>{
  const t=mandatory(unsafe,initialState(unsafe),1);assert(t.overturned);assert.equal(t.executed,2);
  const safe={...unsafe,risks:new Set()};assert(!mandatory(safe,initialState(safe),1).overturned);
});
test('the executable register study compares the full mandatory trace and local displacements',()=>{
  const scene={rows:all(8,()=>all(25,()=>0)),h:8,w:25};
  const proof=executionTests(slide,initialState(slide),scene);
  assert(proof.basis.agrees);assert.equal(proof.contacts.length,2);
  assert(proof.closure.all.credit);assert.equal(stamp(initialState(slide)),'0,1/3,1');
  assert.deepEqual(configuration('factoredtapetrialswithouttapetrials'),configuration('factoredmobilitytrials'));
});
