import assert from 'node:assert/strict';
import {join} from 'node:path';
import {digest,save,read,evidence,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {extent} from '../../src/gsa/factors/consequence-size.mjs';
import {paidObservation,memories,testimony,expectedChanges} from '../../src/gsa/factors/paired-menus.mjs';
import {separateDecision} from '../../src/gsa/factors/revise-purpose.mjs';
import {capable} from '../../src/gsa/factors/transfer-questions.mjs';

const command=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
export function measure(facts,s,t){
  const physical=(!facts.includes('credit')&&!facts.includes('terminal'))?extent(s,scan(t)):undefined;
  return {facts,active:+(facts.includes('visible change')||facts.includes('credit')),
    pixels:(physical?.pixels??0)/(s.h*s.w),pigments:physical?.pigments??0,
    count:physical?facts.length:0};
}
export function capture(source,dir){
  const d=read(evidence+'U526b-repertoire.json.gz'),old=read(evidence+'U525b-actions.json.gz');
  assert.equal(digest(d.data),d.summary.proof);
  assert.equal(digest(old.all),d.summary.parent);
  const data=d.data.map(w=>{
    const code=w.code,history=read(join(source,code+'.json.gz')),publicTrials=read(join(dir,code+'.json.gz'));
    const x=old.all.find(t=>t.code===code);
    assert.equal(digest(history.examples),history.digest);assert.equal(history.hash,x.parent);
    assert.equal(digest(publicTrials.observations),x.proof);
    const items=w.items.map(({i,survey,effects},j)=>{
      const {i:step,offset,origin,results}=publicTrials.observations[j];assert.equal(i,step);
      const a=scan(origin.frame),responses=results.map(({view},k)=>measure(effects[k],a,view.frame));
      const item={i,survey,effects:responses};
      if(!offset)return {...item,skip:'opening'};
      const prior=history.examples[i-1],now=history.examples[i];
      assert(!prior.credit);assert.deepEqual(now.view,origin.frame);
      if(!Number.isInteger(prior.action))return {...item,skip:'return'};
      const other=results.flatMap(({c},k)=>sameCommand(c,command(prior))?[]:[k]);
      if(!other.length)return {...item,skip:'no other action'};
      const preceding=paidObservation(scan(prior.view),command(prior),a,prior.menu,now.menu);
      const label=other.findIndex(k=>sameCommand(results[k].c,command(now)));
      return {...item,preceding,other,label};
    });
    return {code,items};
  });
  return {parent:d.summary.proof,proof:digest(data),data};
}
const readers={initial:['before','before'],gate:['permission','before'],placement:['before','permission'],
  both:['permission','permission'],pure:['pure','pure'],residual:['residual','residual'],
  forced:['always','before'],revisedForced:['always','permission'],copy:['same','before']};
const blank=()=>({n:0,yes:0,methods:{}});
function score(z,result,control,truth){
  z.n++;z.yes+=+(truth!==1);
  function add(name,reply){
    const t=z.methods[name]??=[0,0,0,0];
    t[reply&truth?(reply===1?1:0):reply===1?3:2]++;
  }
  for(const [name,[test,assignment]]of Object.entries(readers)){
    const proposal=separateDecision(result,test,assignment);
    add(name,proposal);
    if(name==='both')add('onSurprise',result.unknown?proposal:separateDecision(result,'before','before'));
  }
  add('shift',separateDecision(control,'permission','permission'));
}
export function top(ranks){
  const keys=Object.keys(ranks[0]),all=ranks.map((_,i)=>i);
  const best={uniform:all};
  for(const k of keys){
    const peak=Math.max(...ranks.map(t=>t[k]));
    best[k]=all.filter(i=>ranks[i][k]+1e-8>=peak);
  }
  return best;
}
export function recordOptions(table,picks,truth,label){
  const choices=truth.length;
  for(const [k,ids]of Object.entries(picks)){
    const t=table[k]??={n:0,variable:0,reference:0,chosen:0,changed:0,credit:0,active:0,count:0,pigments:0,pixels:0};
    t.n++;if(ids.length<choices)t.variable++;
    if(label!==-1){t.reference++;t.chosen+=+ids.includes(label)/ids.length}
    const value=f=>sum(ids,i=>f(truth[i]))/ids.length;
    t.changed+=value(x=>x.active);
    t.credit+=value(x=>+x.facts.includes('credit'));
    for(const label of ['active','count','pixels','pigments']){
      const max=Math.max(...truth.map(x=>x[label]));
      t[label]+=value(x=>+(x[label]===max));
    }
  }
}
function examine(record,t,bank){
  if(t.skip){record.skipped[t.skip]=(record.skipped[t.skip]??0)+1;return}
  const {preceding,other,survey}=t;
  const current={context:survey.context,choices:other.map(k=>survey.choices[k])};
  const models=bank(preceding,current);
  if(models.length<2){record.skipped.uncovered=(record.skipped.uncovered??0)+1;return}
  const {measured}=preceding;
  const evidence=testimony(models,measured),control=testimony(models,measured,1);
  const estimate=expectedChanges(models,measured);
  const choices=top(estimate.ranks);
  const kind=preceding.survey.choices[preceding.index].channel;
  const family=current.choices.map(c=>c.channel===kind);
  const group=family.every(Boolean)?'same':family.some(Boolean)?'mixed':'different';
  record.uses++;record.unknown+=+estimate.unknown;
  // Hidden outcomes and the demonstration comparison start here.
  const actual=other.map(k=>t.effects[k]);
  if(actual.length>=2)recordOptions(record.rank,choices,actual,t.label);
  const seen=new Set(evidence.map(r=>r.need));
  for(const k of new Set(actual.flatMap(t=>t.facts))){
    record.available++;if(!seen.has(k))record.missing++;
  }
  for(const [j,r]of evidence.entries()){
    assert.equal(control[j].need,r.need);
    const real=capable(actual.map(t=>t.facts),r.need);
    const fields=['all',group,measured.includes('visible change')?'new scene':'stable scene',
      r.unknown?'unknown':'anticipated',real===1?'none':real===((1<<other.length)-1)*2?'any':'some'];
    if(r.need==='credit'||r.need==='visible change')fields.push(r.need);
    for(const k of fields)score(record.questions[k]??=blank(),r,control[j],real);
  }
}
function aggregate(records){
  const total={worlds:records.length,skipped:{},rank:{},questions:{}};
  for(const k of ['uses','unknown','available','missing'])total[k]=sum(records,t=>t[k]);
  for(const t of records){
    for(const [k,v]of Object.entries(t.skipped))total.skipped[k]=(total.skipped[k]??0)+v;
    for(const [k,q]of Object.entries(t.rank)){
      const r=total.rank[k]??={};
      for(const [key,value]of Object.entries(q))r[key]=(r[key]??0)+value;
    }
  }
  const correct=([x,y])=>x+y;
  for(const k of new Set(records.flatMap(r=>Object.keys(r.questions)))){
    const cases=records.map(r=>r.questions[k]).filter(Boolean),result={};
    for(const name of Object.keys(cases[0].methods)){
      const scores=[0,1,2,3].map(i=>sum(cases,t=>t.methods[name][i]));
      const delta=cases.map(t=>correct(t.methods[name])-correct(t.methods.initial));
      result[name]={scores,correct:correct(scores),gain:sum(delta),better:delta.filter(x=>x>0).length,
        worse:delta.filter(x=>x<0).length,withoutBest:sum(delta)-Math.max(...delta,0)};
    }
    total.questions[k]={worlds:cases.length,n:sum(cases,t=>t.n),yes:sum(cases,t=>t.yes),result};
    console.log(k,total.questions[k].n,...Object.values(result).map(z=>z.correct));
  }
  return total;
}
export function main(source,dir){
  const file=evidence+'U534b-available.json.gz';
  const d=process.argv.includes('--reuse')?read(file):capture(source,dir);
  assert.equal(digest(d.data),d.proof);if(process.argv.includes('--save'))save(file,d);
  const {identities}=read(evidence+'U28-bank.json.gz'),records=[];
  for(const excluded of new Set(exclusions(identities).sets.values())){
    const test=d.data.filter(t=>excluded.has(t.code)),train=d.data.filter(t=>!excluded.has(t.code));
    const bank=memories(train.map(w=>w.items.map(({survey,effects})=>({survey,effects}))));
    for(const {code,items}of test){
      const record={code,donors:train.map(t=>t.code),uses:0,skipped:{},unknown:0,available:0,missing:0,rank:{},questions:{}};
      for(const item of items)examine(record,item,bank);
      records.push(record);
    }
  }
  const summary={proof:digest(records),parent:d.proof,protocol:digest(read(evidence+'U534a-protocol.json')),
    exclusions:digest(identities),...aggregate(records)};
  if(process.argv.includes('--save')){
    save(evidence+'U534c-past.json.gz',{records,summary});save(evidence+'U534c-past.json',summary);
  }
  console.log(summary.uses,summary.skipped,summary.available,summary.missing);
  for(const [k,r]of Object.entries(summary.rank))console.log(k,r.n,r.variable,...['chosen','changed','credit','count','pixels','pigments'].map(t=>r[t].toFixed(2)));
}
if(import.meta.main)main(...process.argv.slice(2));
