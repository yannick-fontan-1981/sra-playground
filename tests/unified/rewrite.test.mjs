import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {sheet,address,mask,outcome,attributes,update,validateRewrite,questions} from '../../src/gsa/factors/substrate.mjs';
import {Revision} from '../../src/gsa/factors/revision.mjs';
import {observe,rewriteFor} from '../../scripts/unified/teach-rewrite.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {digest,read,evidence} from '../../scripts/unified/harness.mjs';

const a={d:6,p:[6,6]},b={d:6,p:[16,6]};
function board(...tints){
  const rows=Array.from({length:26},()=>Array(26).fill(0));
  for(let y=5;y<21;y+=5)for(let x=5;x<21;x+=5)
    for(let j=y;j<=y+2;j++)for(let i=x;i<=x+2;i++)rows[j][i]=1;
  for(const [c,v] of tints)rows[c.p[1]][c.p[0]]=v;
  return scan(rows);
}
const x=board([a,2]),y=board([a,3],[b,4]),z=board([b,2]);
const root=belief=>({belief,yes:4,no:4});
const lessons=()=>Object.fromEntries(questions.map(k=>[k,root(.8)]));
const encode=s=>s.rows.flat().map(v=>v.toString(16)).join('');
const event=(s,c)=>({w:s.w,frame:encode(s),d:c.d,xy:c.p});
test('stable site, change introduced at a distance, locally new and copied appearances',()=>{
  const table=sheet(x),first=address(table,x,a);
  assert.deepEqual(outcome(first,y),{effect:true,insert:true,copy:false,remote:true});
  const before=address(table,x,b);
  update(table,x,a,y);
  const next=address(table,y,b);
  assert.equal(next.site,before.site);
  assert(attributes(next).alteredRemotely);
  assert(!attributes(address(table,y,a)).alteredRemotely);
  assert.equal(attributes(next).newlyChanged,true);
  assert.equal(outcome(next,z).insert,true);
  assert.equal(outcome(next,board([a,3],[b,3])).copy,true);
  assert.equal(address(table,y,{d:6,p:[0,0]}),undefined);
});
test('the predicates use relative sites, history and equality of occupants',()=>{
  const describe=(start,end,op,last)=>{
    const table=sheet(start);
    update(table,start,op,end);
    return mask(address(table,end,last));
  };
  const rotate=s=>scan(s.rows[0].map((_,x)=>s.rows.map(row=>(row[x]+5)%16).reverse()));
  const turn=c=>({d:6,p:[x.h-1-c.p[1],c.p[0]]});
  assert.equal(describe(x,y,a,b),describe(rotate(x),rotate(y),turn(a),turn(b)));
});
test('the omitted action changes the lesson but cannot change the predicates',()=>{
  const events=[event(x,a),event(y,b),{...event(z,a),credit:true}];
  const trial=(alt,credit=false)=>observe({events},[{index:0,status:'continue',frame:encode(alt),credit}]);
  const idle=trial(x),effective=trial(z);
  assert.equal(idle.results.preferred.length,1);
  assert.equal(effective.results.preferred.length,0);
  assert.equal(idle.counts.necessary,1);
  assert.deepEqual(idle.results.necessary[0].yes,effective.results.necessary[0].no);
  assert.equal(trial(x,true).results.necessary.length,0);
  events[1].credit=true;
  assert.equal(trial(x).results.necessary.length,0);
});
test('only eligible opportunities can change the decision, and restoration loses transient marks',()=>{
  const t=new Revision(lessons());
  function offer(scene,command){
    const plan={command,utility:1};
    t.offer(scene,[plan]);return plan;
  }
  const first=offer(x,a);
  assert.equal(first.utility,1);
  t.observe({s:x,c:a,plan:first},y);
  assert.equal(offer(y,a).utility,1);
  assert(offer(y,b).utility>1);
  t.restore();assert.equal(offer(y,b).utility,1);
  const neutral=new Revision({...lessons(),necessary:root(.5)});
  neutral.offer(x,[first]);neutral.observe({s:x,c:a,plan:first},y);
  const p={command:b,utility:1};neutral.offer(y,[p]);
  assert.equal(p.utility,1);
});
test('learned guards are anonymous, split by group and independently withdrawable',async()=>{
  const data=read(evidence+'U77-rewrite.json.gz'),bank=read(evidence+'U28-bank.json.gz');
  assert.equal(data.partition,digest(bank.identities));
  assert.equal(Object.keys(data.records).length,50);
  for(const [i,f] of data.folds.entries()){
    assert.deepEqual(f.test,bank.cohorts[i].test);
    assert.deepEqual(f.donors,bank.cohorts[i].train.filter(c=>c in data.records));
    assert.equal(f.hash,digest(f.models));assert.equal(f.comparison,digest(f.control));
    for(const c of f.test){
      assert(!f.donors.includes(c));assert.deepEqual(rewriteFor(c),f.models);
      assert.deepEqual(rewriteFor(c,true),f.control);
    }
  }
  const c=data.folds[0].test[0],get=async p=>(await trainingPacket('factoredrewrite'+p,c))[0];
  assert.deepEqual((await get('')).rewrite,rewriteFor(c));
  assert.deepEqual((await get('withoutchronology')).rewrite,rewriteFor(c,true));
  assert.deepEqual(await get('withoutrewrite'),(await trainingPacket('factoredreference',c))[0]);
  assert.throws(()=>validateRewrite({...lessons(),source:c}));
  assert.throws(()=>validateRewrite({...lessons(),insert:{...root(.7),position:[2,1]}}));
});
test('a changed majority no longer identifies individual newly enabled sites',()=>{
  const all=[];
  for(let i=6;i<22;i+=5)for(let j=6;j<22;j+=5)all.push([{d:6,p:[i,j]},7]);
  const global=board(...all);
  for(const disabled of [false,true]){
    const rev=new Revision(lessons(),{global:disabled});
    const before={command:a,utility:1},after={command:b,utility:1};
    rev.offer(x,[before]);rev.observe({s:x,c:a,plan:before},global);rev.offer(global,[after]);
    assert.equal(after.utility>1,disabled);
  }
});
