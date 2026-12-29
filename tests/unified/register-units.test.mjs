import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {RegisterStudy} from '../../src/gsa/factors/register-study.mjs';
import {Inferences} from '../../src/gsa/factors/inferences.mjs';
import {registerReading,cards} from '../../src/gsa/factors/actor-registers.mjs';
import {initialState} from '../../src/gsa/factors/instructions.mjs';
import {key} from '../../src/gsa/factors/scene.mjs';
import {unitCounts,learnUnit,compareReadings,decodedEntries} from '../../src/gsa/factors/register-units.mjs';
import {display} from '../../scripts/unified/register-scales.mjs';
import {aggregateOnly} from '../../scripts/unified/graduate-test.mjs';

const deck=cs=>Array.from(cs,(c,i)=>({c,p:[i,0]}));
test('a visible suffix can disambiguate repeated occurrences without appealing to the intended action',()=>{
  const a=deck('ab'),b=deck('aab');
  const selected=compareReadings(a,b,undefined,['a','a','b']);
  assert.deepEqual(selected.entries,b);
  assert.equal(selected.proof.mode,'marks');
  assert.equal(compareReadings(a,b,undefined,['a','b']).proof.mode,'runs');
  const u=compareReadings(deck('a'),deck('aa'),undefined,['a','a']);
  assert(u.proof.unresolved&&u.proof.revised);
  assert(!compareReadings(a,b,undefined,undefined).proof.supported);
  const other=compareReadings(a,b,b,['a','b']);
  assert(other.proof.contradicted);assert.deepEqual(other.entries,a);
});

test('incompatible calibration is revised and disconnected fragments cannot make one occurrence',()=>{
  const units=new Map(),counter=unitCounts();
  const probe=n=>({before:display([],n,1),after:display([1],n,1),entered:1,one:true});
  assert(!learnUnit(units,{...probe(2),one:false},counter));
  assert.equal(learnUnit(units,probe(2),counter).size,2);
  assert(learnUnit(units,probe(2),counter).confirmed);
  assert(learnUnit(units,probe(3),counter).conflict);
  assert.equal(units.size,0);assert.equal(counter.contradicted,1);
  const split=display([1,1,1],1,1);split.scene.rows[1][0]=0;
  assert(!decodedEntries(split,new Map([[1,2]])));
});

function machine(){
  const positions=[[4,10],[10,10]];
  const board={ink:0,field:positions.map(p=>({p})),map:{locate:p=>p,basis:[[1,0],[0,1]]}};
  const source={out:[0,1],along:[1,0],actor:7,labels:[{c:1,p:[16,12]},{c:2,p:[17,12]}]};
  const field={source,board,positions,index:new Map(positions.map((p,i)=>[key(p),i])),
    symbols:new Map([[1,{}],[2,{}]]),register:{point:k=>[0,k],limit:12,ticks:Array.from({length:12},(_,i)=>i)},
    initial:{actors:[{site:0,ink:7},{site:1,ink:8}]},records:[[],[2]],pads:new Set([0]),
    risks:new Set(),capacity:4,tapeTests:true,units:new Map()};
  return field;
}
// Independent construction of two public displays. The strip consists
// of thick pixels per occurrence while the carried word has thin ones.
function frame(word,width=3){
  const rows=Array.from({length:14},()=>Array(19).fill(0));
  const paint=(x,values)=>values.forEach((c,k)=>{
    const y=10-k;
    for(const [a,b]of [[x,y],[x+1,y],[x-1,y],[x,y+1],[x,y-1]])rows[b][a]=c;
  });
  paint(4,[7,...word]);paint(10,[8,2]);
  rows[12][16]=1;rows[12][17]=2;
  word.forEach((c,k)=>{for(let j=0;j<width;j++)rows[11-width*k-j][0]=c});
  return {rows,h:rows.length,w:rows[0].length};
}

test('one publicly verified insertion calibrates a register, the next splits a connected repeat at the right address',()=>{
  const field=machine(),study=new RegisterStudy({tapeTests:true,unitChecks:true,unitCounts:unitCounts()});
  study.session={field,actions:[{add:1},{add:1},{remove:1}],best:{stages:[],orders:1}};
  study.current=initialState(field);
  const frames=[[],[1],[1,1],[1]].map(w=>frame(w)),menu=[5,6];
  assert.deepEqual(cards(frames[1],{...field,units:undefined}).map(t=>t.c),[1,1,1]);
  assert.equal(registerReading(frames[1],field).entries.length,1);
  for(let i=0;i<3;i++){
    const t=study.propose(frames[i],menu,10);
    assert(t);
    assert.deepEqual(t.command,{d:6,p:i===2?[0,7]:[16,12]});
    const change=study.observe(frames[i],frames[i+1],t.command,false,t);
    assert(change.ok);assert(change.register.verified);
    if(i<2)assert.equal(change.unit.lesson.size,3);
    if(i===1)assert.equal(change.unit.mode,'measured');
  }
  assert.equal(study.flags.unitCounts.acquired,1);
  assert.equal(study.flags.unitCounts.selected,3);
  assert.equal(study.flags.unitCounts.accepted,3);
  assert.equal(study.flags.unitCounts.compared,3);
  assert.equal(study.flags.unitCounts.recovered,3);
  assert.equal(study.flags.unitCounts.overturned,0);
  study.boundary();
  assert(!study.session);
  assert.equal(registerReading(frames[2],machine()).proof.mode,'runs');
});
test('the new candidate changes just the public unit option and exports anonymous counts only',()=>{
  const active=configuration('factoredunitchecks'),prior=configuration('factoredcoupledchecks');
  assert.deepEqual(active,{...prior,unitChecks:true});
  assert.deepEqual(configuration('factoredunitcheckswithoutunitchecks'),prior);
  const study=new Inferences([],active);
  const register=study.probes.find(t=>t instanceof RegisterStudy);
  assert(register.flags.unitChecks&&register.flags.tapeTests);
  assert.equal(register.flags.unitCounts,study.unitCounts);
  const x={learning:{unitChecks:{...unitCounts(),selected:1,identity:'do not export'}}};
  assert.deepEqual(aggregateOnly([x,x],2).unitChecks,{...unitCounts(),selected:2});
  assert.throws(()=>aggregateOnly([x],2));
});

test('a failed command drops the local unit and leaves the predicted edit uncredited',()=>{
  const field=machine(),counts=unitCounts();
  const study=new RegisterStudy({tapeTests:true,unitChecks:true,unitCounts:counts});
  study.session={field,actions:[{add:1},{add:1}],best:{stages:[],orders:1}};
  study.current=initialState(field);
  const a=frame([]),b=frame([1]),trial=study.propose(a,[5,6],6);
  assert(study.observe(a,b,trial.command,false,trial).ok);
  assert.equal(field.units.get(1),3);
  const repeated=study.propose(b,[5,6],5);
  assert(!study.observe(b,b,repeated.command,false,repeated).ok);
  assert.equal(field.units.size,0);assert.equal(counts.invalidated,1);
  assert.equal(counts.accepted,1);assert.equal(counts.witnessed,1);assert.equal(counts.failed,1);
  assert(study.paused);assert(!study.propose(b,[5,6],4));
});
