import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Syntax,predictVerb,syntax} from '../../src/gsa/factors/syntax.mjs';
import {assignments,consistent,match,separate} from '../../src/gsa/factors/bindings.mjs';
import {Sequences,supplies} from '../../src/gsa/factors/sequences.mjs';
import {checkInferences} from '../../src/gsa/factors/inferences.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {verify} from '../../scripts/unified/teach-syntax.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

test('The same interface can indicate a different closing role in another experience',()=>{
  const streams=[[6,6,6,5],[5,6,6,6]].map(sequence=>{
    const t=new Syntax();
    for(let i=0;i<4;i++)sequence.forEach((d,j)=>t.see([6,5],d,j===3));
    return syntax([[...t.rules.values()]]);
  });
  const vote=s=>predictVerb(s,[7,5,6],6,true)?.name;
  assert.equal(vote([]),undefined);
  assert.equal(vote(streams[0]),'activate');
  assert.equal(vote(streams[1]),'point');
  assert.equal(predictVerb(streams[0],[1,2,3,4,6],6,true),undefined);
  assert.throws(()=>checkInferences([{...streams[0][0],end:[-1,1,1]}]));
  assert.throws(()=>checkInferences([{...streams[0][0],trajectory:[]}]));
});
test('Every delivered model is learned with the entire recipient fold held out',async()=>{
  const bank=verify(read(evidence+'U139-syntax.json.gz'));
  assert.deepEqual(bank,read(evidence+'U139-inferences.json.gz'));
  for(const f of bank.folds){
    assert(!f.donors.some(c=>f.test.includes(c)));
    const t=checkInferences(f.models.inferences);
    const [packet]=await trainingPacket('factoredwords',f.test[0]);
    assert.deepEqual(packet.inferences.filter(x=>x.op==='syntax'),t);
  }
  const [q]=await trainingPacket('factoredwords','MIND');
  const [bare]=await trainingPacket('factoredneutralonlyinferencesatwords','MIND');
  assert.deepEqual(bare.inferences,[]);
  const verb=predictVerb(q.inferences,[7,6,5],6,true);
  assert.equal(verb.name,'activate');
  assert.equal(verb.observations,18);
  assert.equal(predictVerb(q.inferences,[6,5],6,false).name,'point');
});
test('One token cannot be allocated to two copies and a contradictory lock is decisive',()=>{
  assert.equal(assignments([2,3,9],2,false).length,6);
  assert.equal(assignments([2,3,9],2,true).length,9);
  const guess=[3,5,3],actual=[3,3,8];
  assert.deepEqual(match(actual,guess),[2,0,1]);
  assert.deepEqual(match([3,8,8],guess),[2,0,0]);
  const facts={guess,evidence:[15,1,9],locks:[3,null,null],absent:1};
  assert(consistent(actual,facts));
  assert(!consistent([3,8,8],facts));
  assert(!consistent(actual,{...facts,locks:[3,8,null]}));
  assert(!consistent(actual,{...facts,evidence:[15,1,15]}));
  const domain=[[3,3],[3,4],[3,5]];
  assert.deepEqual(separate(domain,[{guess:[3,4]}]).query,[3,5]);
  assert.deepEqual(separate([]).query,undefined);
});

function sheet({turned=false,offset=2,labels=[9,11,2],moved=0}={}){
  const v=Array.from({length:32},()=>Array(40).fill(0));
  function put(x,y,hue){
    for(let i=0;i<3;i++)for(let j=0;j<4;j++)v[y+i][x+j]=hue;
  }
  for(const [i,color] of labels.entries()){
    const x=offset+i*6;
    if(i>=moved)put(x,2,color);
    put(x,12,i<moved?color:3);
  }
  return scan(turned?v[0].map((_,i)=>v.map(r=>r[i])):v);
}
test('An observed transfer permits a second argument even without a learned conclusion',()=>{
  for(let spec of [{},{turned:true,offset:5,labels:[12,4,6,11]}]){
    const x=new Sequences([]),a=sheet(spec),b=sheet({...spec,moved:1});
    const [form]=supplies(a);
    x.observe(a,b,{d:6,p:form.source.row[0].p},false,false);
    const q=x.propose(b,[6,5],20);
    assert.equal(q.command.d,6);
    assert.deepEqual(q.command.p,form.source.row[1].p);
    assert(!x.effect(b));
    assert(!x.observe(b,b,q.command,false,true).ok);
    assert.equal(x.propose(b,[6,5],20),undefined);
    x.boundary();
    assert.equal(x.propose(a,[6,5],20),undefined);
  }
});
