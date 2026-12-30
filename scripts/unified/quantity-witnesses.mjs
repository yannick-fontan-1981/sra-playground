// Examine why a crude quantity control worked; the two known simple
// responses are allowed, U493 credit is used only by the examiner.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,digest,save,sum,evidence} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {consequenceSize,equivalences} from '../../src/gsa/factors/consequence-size.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {describeChange} from '../../src/gsa/factors/consequence-questions.mjs';

const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
export function profile(x,a,b,c,d,classes,anonymous){
  const simple=[a,b].map(n=>describeChange(x,{d:0},n));
  const left=consequenceSize(x,a,c,d,simple[0],classes);
  const right=consequenceSize(x,b,d,c,simple[1],classes);
  const scores=Object.fromEntries(Object.keys(left).map(k=>[k,Math.sign(left[k]-right[k])]));
  const contains=(u,v)=>v.every(k=>u.includes(k))&&u.length>v.length;
  if(anonymous)assert.deepEqual(simple.map(t=>t.join('/')).sort(),anonymous.map(t=>t.join('/')).sort());
  return {scores,subset:contains(...simple)||contains(...simple.toReversed()),
    equal:simple[0].length===simple[1].length};
}
function record(data,identities,dir,path){
  const fixture=read(evidence+'U514b-fixtures.json');
  const audit=read(evidence+'U530b-contrasts.json.gz');
  assert.equal(digest(audit.records),audit.summary.proof);
  const records=[],equivalent=[];
  for(const excluded of new Set(exclusions(identities).sets.values())){
    const train=data.filter(w=>!excluded.has(w.code)),test=data.filter(w=>excluded.has(w.code));
    const classes=equivalences(train.flatMap(w=>w.items.flatMap(t=>t.effects.slice(0,2))));
    equivalent.push({test:test.map(w=>w.code),donors:train.map(w=>w.code),classes});
    for(const {code,items}of test){
      const link=fixture.links.find(w=>w.code===code);
      const state=read(join(dir,code+'.json.gz')),events=read(join(path,code+'.json.gz'));
      assert.equal(digest(state.frames),link.proof);assert.equal(link.source,events.hash);
      assert.equal(events.digest,digest(events.examples));
      const checked=audit.records.find(w=>w.code===code);
      const rows=items.map(({i,effects})=>{
        const [x,a,b]=state.frames.find(t=>t.i===i).views.slice(0,3).map(t=>scan(t));
        const r=profile(x,a,b,cmd(events.examples[i]),cmd(events.examples[i+1]),classes,effects.slice(0,2));
        const {failure,active,channel}=checked.rows.find(t=>t.i===i);
        return {i,...r,failure,active,channel};
      });
      records.push({code,rows});
    }
  }
  return {records,equivalent};
}
function compare(a){
  const n=a.length;
  if(!n)return {n};
  const score=s=>(1+s)*.5,by=[...Map.groupBy(a,t=>t.code).values()];
  const methods={};
  for(const k of Object.keys(a[0].scores)){
    const p=t=>score(t.scores[k]),control=t=>score(t.scores.quantity);
    const delta=by.map(w=>sum(w,t=>p(t)-.5)),change=by.map(w=>sum(w,t=>p(t)-control(t)));
    methods[k]={correct:sum(a,p),tied:sum(a,t=>+(t.scores[k]===0)),afterActive:sum(a,t=>score(t.scores.active||t.scores[k])),
      better:delta.filter(t=>t>0).length,worse:delta.filter(t=>t<0).length,
      withoutBest:sum(delta)-Math.max(0,...delta),average:sum(by,w=>sum(w,p)/w.length)/by.length,
      net:sum(change),improved:change.filter(t=>t>0).length,worsened:change.filter(t=>t<0).length};
  }
  return {n,worlds:by.length,methods};
}
function report(records){
  const all=records.flatMap(w=>w.rows.map(r=>({...r,code:w.code})));
  const necessary=all.filter(t=>t.failure),active=necessary.filter(t=>t.active);
  const groups={all,necessary,active,paired:active.filter(t=>t.scores.pixels===0),
    disagree:active.filter(t=>t.scores.pixels*t.scores.quantity<0),distinct:active.filter(t=>!t.equal),
    equal:active.filter(t=>t.equal),subset:active.filter(t=>t.subset),different:active.filter(t=>!t.equal&&!t.subset),
    receiver:active.filter(t=>t.scores.other!==0)};
  for(const [k,v]of Map.groupBy(active,t=>t.channel))groups[k]=v;
  const result={};
  for(const [k,t]of Object.entries(groups)){
    result[k]=compare(t);const x=result[k].methods;
    console.log(k,t.length,...['pixels','box','span','transitions','pigments','moved','missing',
      'quantity','distinct','merged','self','other','gain','loss'].map(name=>x?.[name].correct));
  }
  return result;
}
export function main(dir,path){
  const d=read(evidence+'U529b-anonymous.json.gz'),prior=read(evidence+'U531c-order.json');
  const {identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(digest(d.data),d.proof);
  const result=record(d.data,identities,dir,path);
  const summary={proof:digest(result),parent:prior.parent,protocol:digest(read(evidence+'U533a-protocol.json')),
    exclusions:digest(identities),result:report(result.records)};
  for(const k of ['all','necessary','active']){
    const q=summary.result[k].methods,r=prior.result[k==='active'?'activeRequired':k].methods;
    for(const term of ['quantity','active'])assert.equal(q[term].correct,r[term].correct);
  }
  if(process.argv.includes('--save')){
    save(evidence+'U533b-information.json.gz',{...result,summary});
    save(evidence+'U533b-information.json',summary);
  }
}
if(import.meta.main)main(...process.argv.slice(2));
