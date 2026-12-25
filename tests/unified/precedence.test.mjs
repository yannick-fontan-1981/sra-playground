import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {WorldGraph} from '../../src/gsa/world-schema.mjs';
import {judgements,predicates,Sequence,preparation,reconsidered,situation,validatePrecedence}
  from '../../src/gsa/factors/precedence.mjs';
import {eligible,placebo,consequence} from '../../scripts/unified/precedence-probes.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

const tree={yes:5,no:3,belief:.85};
const priors=()=>Object.fromEntries(judgements.map(k=>[k,tree]));
const act=(x,y)=>({d:6,p:[x,y]});
const screen=(x,colour=2,token=7)=>{
  const a=Array.from({length:16},()=>Array(16).fill(0));
  a[3][3]=colour;
  for(let y=6;y<9;y++)for(let u=x;u<x+3;u++)a[y][u]=token;
  return scan(a);
};
const label=(s,i,menu=['ACTION6'])=>({frame_hash:digest(s.rows),observation_ref:'o'+i,available_action_refs:menu});
function apply(order,a,b,c,step,win=false,menu){
  const plan={command:c,terms:[a.label(c.p)]};
  order.offer([plan]);
  const graph=new WorldGraph('r'+step,step);
  const questions=[];
  order.bind(graph,plan,(relation,t,value,rival,read)=>questions.push({relation,value,rival,read}));
  const observation=label(a,step,menu);
  const answer=order.observe({observation,c,plan,s:a,ref:observation.observation_ref},win?undefined:b,win,label(b,step+1));
  return {plan,questions,answer,graph};
}

test('one changed image cannot prove that B depended on A',()=>{
  const order=new Sequence(priors()),x=screen(8),y=screen(8,3),z=screen(8,3,5);
  apply(order,x,y,act(3,3),0);
  const r=apply(order,y,z,act(9,7),1,true);
  assert(r.graph.models.some(t=>t.schema==='enablesResponse'));
  assert(!r.questions.some(q=>q.relation==='enablesResponse'));
  assert.equal(order.rewards.size,0);
});

test('an omitted preparation, a visible effect and a success provide three distinct observations',()=>{
  for(const win of [false,true]){
    const order=new Sequence(priors()),x=screen(8),y=screen(8,3),z=screen(8,3,5);
    const a=act(3,3),b=act(9,7);
    apply(order,x,x,b,0);
    apply(order,x,y,a,1);
    const r=apply(order,y,z,b,2,win);
    assert(r.answer.enabled);
    const q=r.questions.find(t=>t.relation==='enablesResponse');
    assert(q.read(z));assert(!q.read(y));
    assert.equal(order.rewards.size,Number(win));
    order.boundary();
    const changed=screen(5),response=screen(5,4);
    apply(order,changed,response,a,3);
    const t=apply(order,response,changed,act(6,7),4);
    assert.equal(t.plan.sequence.accepted,win);
    assert(!t.plan.sequence.checked);
    assert.equal(!!t.plan.instrumental,win);
  }
});

test('menu mismatch, an active control or an interrupted sequence prevents a causal verdict',()=>{
  for(const mode of ['menu','changed','reset']){
    const order=new Sequence(priors()),x=screen(8),y=screen(8,3);
    const a=act(3,3),b=act(9,7);
    apply(order,x,mode==='changed'?y:x,b,0,false,mode==='menu'?['ACTION5','ACTION6']:undefined);
    apply(order,x,y,a,1);
    if(mode==='reset')order.restore();
    const {answer}=apply(order,y,x,b,2,true);
    assert.equal(answer?.enabled,undefined);
    assert.equal(order.rewards.size,0);
  }
});

test('a common displacement and position relation survive translation, rotation and a palette change',()=>{
  const samples=[];
  for(const offset of [0,1]){
    const start=screen(7+offset),finish=screen(9+offset);
    const turn=s=>scan(s.rows[0].map((_,j)=>s.rows.map(row=>(row[j]+3)%12).reverse()));
    const x=preparation(start,{d:4},finish,[1,2,3,4,5]);
    const y=preparation(turn(start),{d:2},turn(finish),[1,2,3,4,5]);
    samples.push(situation(x,{d:5}),situation(y,{d:5}));
    assert.equal(reconsidered(x,start),true);
    assert.equal(reconsidered(x,finish),false);
  }
  assert.equal(new Set(samples).size,1);
  assert.equal(new Set(predicates).size,predicates.length);
  assert.throws(()=>validatePrecedence({...priors(),title:'extra'}));
  assert.throws(()=>validatePrecedence({...priors(),choice:{...tree,order:[1,4]}}));
});

test('omission trials respect availability, boundaries and exact public status',()=>{
  const a={menu:[1,6],w:2,h:2,d:6,xy:[1,1]};
  assert(eligible(a,{d:1}));assert(!eligible(a,{d:5}));
  assert(!eligible({...a,credit:true},{d:6}));
  assert(!eligible(a,{d:'undo'}));assert(placebo(a,{...a}));
  assert(!placebo(a,{...a,xy:[0,0]}));
  const m={steps:[{level:1}]},obs={events:[a]};
  const view={frame:[[2,3],[2,2]],level:1,levelsCompleted:0,state:'GAME_OVER',availableActionIds:a.menu};
  const row={index:0,credit:false,frame:'2322',after:digest(view)};
  assert.equal(consequence(m,obs,row),'stopped');
  assert.throws(()=>consequence(m,obs,{...row,frame:'2222'}));
});
test('the transported conditional trees exclude the receiver and separate the chronological control',async()=>{
  const {read,evidence}=await import('../../scripts/unified/harness.mjs');
  const {trainingPacket}=await import('../../scripts/unified/panel.mjs');
  const {orderFor}=await import('../../scripts/unified/teach-precedence.mjs');
  const source=read(evidence+'U60-mentors.json.gz');
  const bank=read(evidence+'U28-bank.json.gz'),d=read(evidence+'U73-precedence.json.gz');
  assert.equal(digest(source),d.mentors);
  assert.equal(digest(bank.identities),d.partition);
  assert.equal(Object.keys(d.records).length,source.length);
  for(const {code,steps,hash,opening} of source){
    const r=d.records[code];
    assert.equal(hash,r.hash);
    const counts={};
    for(const {index,from,with:expected,type,without} of r.evidence){
      assert.equal(from,index?steps[index-1].after:opening);
      assert.equal(expected,steps[index+1].after);
      assert.match(without,/^[0-9a-f]{64}$/);
      counts[type]=(counts[type]??0)+1;
    }
    for(const [k,v] of Object.entries(counts))assert.equal(v,r.counts[k]);
  }
  for(const [i,f] of d.folds.entries()){
    const {train,test}=bank.cohorts[i];
    assert.deepEqual(f.test,test);
    assert.deepEqual(f.donors,train.filter(c=>c in d.records));
    assert.equal(digest(f.models),f.hash);
    assert.equal(digest(f.control),f.comparison);
    for(const c of test){
      assert(!f.donors.includes(c));
      assert.deepEqual(orderFor(c),f.models);
      assert.deepEqual(orderFor(c,true),f.control);
    }
    for(const k of judgements)if(k!=='choice')assert.deepEqual(f.models[k],f.control[k]);
    const packet=async p=>(await trainingPacket('factoredorder'+p,test[0]))[0];
    assert.deepEqual((await packet('')).precedence,f.models);
    assert.deepEqual((await packet('withoutcontrast')).precedence,f.control);
    assert(!('precedence' in await packet('withoutorder')));
  }
});
