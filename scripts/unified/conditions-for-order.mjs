// The demonstrator supplies two gestures, never their order to the
// learner. The score of swapping the gestures is for the examiner only.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,digest,evidence,save,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {describeChange} from '../../src/gsa/factors/consequence-questions.mjs';
import {repertoire,capable} from '../../src/gsa/factors/transfer-questions.mjs';
import {swap,pairSurveys,planOrders,learnFromTests,verdict} from '../../src/gsa/factors/order-conditions.mjs';

const command=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const compare=(a,b)=>a.d-b.d||a.p[0]-b.p[0]||a.p[1]-b.p[1];
export function canonical(s,a,b,changes){
  assert(!sameCommand(a,b));
  const reversed=compare(a,b)>0;
  const [left,right]=reversed?[b,a]:[a,b];
  return {surveys:pairSurveys(s,left,right),effects:reversed?swap(changes):changes};
}
export function capture(dir,source){
  const d=read(evidence+'U514b-fixtures.json');assert.equal(d.proof,digest(d.links));
  const data=d.links.map(({code,proof,source:hash})=>{
    const fixture=read(join(dir,code+'.json.gz'));
    const events=read(join(source,code+'.json.gz'));
    assert.equal(digest(fixture.frames),proof);assert.equal(hash,events.hash);
    assert.equal(events.digest,digest(events.examples));
    const items=fixture.frames.map(({i,views})=>{
      const a=command(events.examples[i]),b=command(events.examples[i+1]);
      const [x,...rest]=views;
      assert.deepEqual(x,events.examples[i].view);
      assert.deepEqual(rest[0],events.examples[i+1].view);
      const s=scan(x),changes=rest.map(y=>describeChange(s,{d:0},scan(y)));
      return {i,...canonical(s,a,b,changes)};
    });
    return {code,items};
  });
  return {parent:d.proof,data,proof:digest(data)};
}
export function pairBank(worlds){
  return repertoire(worlds.map(w=>w.items.flatMap(({surveys,effects})=>[
    {survey:surveys[0],effects:[effects]},{survey:surveys[1],effects:[swap(effects)]}])));
}
const options=['before','first','information','decision','distance','both'];
const score=()=>({n:0,yes:0,absence:0,correct:0,refusal:0,open:0,forced:0,ties:0});
function add(z,answer,truth){
  z.n++;z.yes+=+(truth!==1);z.absence+=+(truth===1);
  if(!answer.answer)z.open++;
  else if(answer.answer===1)z.refusal+=+(truth===1);
  else z.correct+=+!!(answer.answer&truth);
  if(truth===2||truth===4){
    z.forced+=!answer.positive ? .5 : +(answer.positive===truth);
    z.ties+=+!answer.positive;
  }
}
const empty=()=>({n:0,different:0,novel:0,necessary:0,identified:0,mixed:0,covered:0,
  changed:0,missing:0,untested:0,predicted:0,asked:0,shared:0,immediate:0,correct:0,
  invented:0,found:0,open:0,groups:{}});
function count(result,group,predictions,truth){
  const q=result.groups[group]??=Object.fromEntries(options.map(k=>[k,score()]));
  for(const k of options)add(q[k],predictions[k],truth);
}
export function measure(r,rows,actual,required){
  const proposal=rows.length>=2?planOrders(rows):{questions:[]};
  const {questions,expected}=proposal;
  const [a,b,...ends]=actual;
  const keys=[...new Set(ends.flat())].filter(k=>capable(ends,k)!==6);
  const created=keys.filter(k=>!a.includes(k)&&!b.includes(k));
  const generated=new Set(questions.map(t=>t.need));
  r.n++;r.different+=+!!keys.length;r.novel+=+!!created.length;
  r.necessary+=+required;r.identified+=+(required&&!!keys.length);
  r.mixed+=+(required&&!!created.length);r.covered+=+(rows.length>=2);
  r.changed+=keys.length;r.missing+=keys.filter(k=>!generated.has(k)).length;
  r.invented+=created.length;r.found+=created.filter(k=>generated.has(k)).length;
  if(!questions.length)r.untested++;
  for(const q of questions){
    const truth=capable(ends,q.need),selective=truth===2||truth===4;
    r.predicted++;
    if(q.immediate){r.immediate++;r.correct+=+!!(q.immediate&truth);continue}
    const after=(js,priority=true)=>verdict(learnFromTests(q,expected,
      js.map(j=>({j,facts:actual[j]})),priority));
    const picks={before:after([]),first:after([0]),information:after([q.indices.information]),
      decision:after([q.indices.decision]),distance:after([0,1],false),both:after([0,1])};
    r.asked++;r.shared+=+(q.indices.information===q.indices.decision);
    count(r,'all',picks,truth);
    if(selective){
      const seen=+a.includes(q.need)+ +b.includes(q.need);
      count(r,'choice',picks,truth);count(r,['new','one','preserved'][seen],picks,truth);
      if(!seen)r.open++;
      if(required)count(r,'critical',picks,truth);
    }
  }
}
function aggregate(records){
  const s=empty();
  for(const t of records)for(const k in s)if(k!=='groups')s[k]+=t[k];
  for(const group of new Set(records.flatMap(w=>Object.keys(w.groups)))){
    const data=records.map(t=>t.groups[group]).filter(Boolean);
    const by=s.groups[group]={};
    for(const k of options){
      const out=by[k]=score();
      for(const key in out)out[key]=sum(data,x=>x[k][key]);
      const changes=data.map(x=>group==='all'?x[k].correct+x[k].refusal-x.before.correct-x.before.refusal:
        x[k].forced-x.before.forced);
      out.gain=sum(changes);out.positive=changes.filter(n=>n>0).length;out.negative=changes.filter(n=>n<0).length;
      out.withoutBest=out.gain-Math.max(...changes,0);
    }
    console.log(group,by.before.n,...options.map(k=>group==='all'?by[k].correct+by[k].refusal:by[k].forced));
  }
  return s;
}
export function main(dir,source){
  const file=evidence+'U529b-anonymous.json.gz';
  const d=process.argv.includes('--reuse')?read(file):capture(dir,source);
  assert.equal(d.proof,digest(d.data));
  const a=read(evidence+'U493c-adjacent.json.gz');assert.equal(digest(a.all),a.summary.proof);
  const {identities}=read(evidence+'U28-bank.json.gz'),{sets}=exclusions(identities);
  const records=[];
  for(const excluded of new Set(sets.values())){
    const train=d.data.filter(w=>!excluded.has(w.code)),test=d.data.filter(w=>excluded.has(w.code));
    const compare=pairBank(train);
    for(const {code,items}of test){
      const r=empty();
      const examined=a.all.find(w=>w.code===code);
      for(const t of items){
        const donors=compare(t.surveys[0]).map(z=>z.effects[0]);
        const report=examined.cases.find(z=>z.i===t.i);
        assert.equal(report.trials.length,1);
        measure(r,donors,t.effects,!report.trials[0].won);
      }
      records.push({code,donors:train.map(w=>w.code),...r});
    }
  }
  assert.equal(records.length,d.data.length);
  const summary={protocol:digest(read(evidence+'U529a-protocol.json')),parents:[d.proof,a.summary.proof],
    exclusions:digest(identities),proof:digest(records),...aggregate(records)};
  const {groups,...core}=summary;console.log(JSON.stringify(core));
  if(process.argv.includes('--save')){
    save(file,d);save(evidence+'U529c-conditions.json.gz',{records,summary});
    save(evidence+'U529c-conditions.json',summary);
  }
}
if(import.meta.main)main(...process.argv.slice(2));
