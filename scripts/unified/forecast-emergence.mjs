import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {pairBank} from './conditions-for-order.mjs';
import {imagineOrder} from '../../src/gsa/factors/imagine-order.mjs';

export function candidates(surveys,simple,lookup){
  const [a,b]=surveys.map(s=>lookup(s).map(t=>t.effects[0]));
  assert(a.length&&b.length);
  const r=imagineOrder(a,b,simple);
  const t=imagineOrder(b,a,simple.toReversed());
  for(const k of Object.keys(t)){
    const other=k==='first'?'second':k==='second'?'first':k;
    assert(Math.abs(t[k]+r[other])<1e-8);
  }
  return r;
}
export function freeze(data,identities){
  const records=[];
  for(const excluded of new Set(exclusions(identities).sets.values())){
    const test=data.filter(w=>excluded.has(w.code)),train=data.filter(w=>!excluded.has(w.code));
    const lookup=pairBank(train);
    for(const w of test){
      const decisions=w.items.map(t=>({i:t.i,scores:candidates(t.surveys,t.effects.slice(0,2),lookup)}));
      records.push({code:w.code,donors:train.map(x=>x.code),decisions});
    }
  }
  return records;
}
const sign=x=>Math.abs(x)<1e-8?0:Math.sign(x);
export function benefits(scores,correct){
  const value=x=>(1+correct*sign(x))/2;
  const success={};
  for(const k in scores){
    if(k==='first'||k==='second')continue;
    success[k]=value(scores[k]);
    if(k!=='active')success[k+'AfterActive']=value(scores.active||scores[k]);
  }
  success.single=(value(scores.first)+value(scores.second))/2;
  return success;
}
function compare(list){
  if(!list.length)return {n:0};
  const methods={};
  for(const k in list[0].success){
    const good=t=>t.success[k];
    const correct=sum(list,good);
    const delta=t=>good(t)-t.success.active;
    const margin=[...Map.groupBy(list,t=>t.code).values()].map(world=>sum(world,delta));
    const mean=[...Map.groupBy(list,t=>t.code).values()].map(world=>sum(world,delta)/world.length);
    const diff=sum(margin);
    methods[k]={correct,ties:list.filter(t=>good(t)===.5).length,overChance:correct-list.length/2,
      vsActive:diff,better:margin.filter(v=>v>0).length,worse:margin.filter(v=>v<0).length,
      withoutBest:diff-Math.max(0,...margin),average:sum(mean)/mean.length};
  }
  return {n:list.length,worlds:new Set(list.map(t=>t.code)).size,methods};
}
export function evaluate(records,path){
  const a=read(evidence+'U530b-contrasts.json.gz'),fixtures=read(evidence+'U514b-fixtures.json');
  const b=read(evidence+'U493c-adjacent.json.gz');
  assert.equal(a.summary.proof,digest(a.records));assert.equal(b.summary.proof,digest(b.all));
  const all=[];
  for(const {code,decisions}of records){
    const src=read(join(path,code+'.json.gz'));
    assert.equal(digest(src.examples),src.digest);assert.equal(src.hash,fixtures.links.find(w=>w.code===code).source);
    const details=a.records.find(w=>w.code===code);
    for(const {i,scores}of decisions){
      const trial=details.rows.find(t=>t.i===i),ref=b.all.find(w=>w.code===code).cases.find(t=>t.i===i);
      assert.equal(trial.failure,!ref.trials[0].won);
      const left=src.examples[i],right=src.examples[i+1];
      const difference=left.action-right.action||left.point.x-right.point.x||left.point.y-right.point.y;
      assert(difference!==0);
      const success=benefits(scores,-Math.sign(difference));
      const [x,y]=trial.channel.split('-');
      all.push({code,i,success,need:trial.failure,active:trial.active,same:x===y,
        different:trial.different,exposed:trial.exposed,both:trial.sign==='both',blocked:trial.blocked});
    }
  }
  const cohort={all,necessary:all.filter(t=>t.need),active:all.filter(t=>t.active),
    activeRequired:all.filter(t=>t.active&&t.need),sameRequired:all.filter(t=>t.need&&t.same),
    sameActiveRequired:all.filter(t=>t.need&&t.same&&t.active),complete:all.filter(t=>t.need&&!t.blocked),
    distinction:all.filter(t=>t.need&&t.different),novel:all.filter(t=>t.need&&t.exposed),
    dual:all.filter(t=>t.need&&t.both),other:all.filter(t=>t.need&&!t.exposed)};
  const result={};
  for(const [k,items]of Object.entries(cohort)){
    const x=result[k]=compare(items);
    console.log(k,x.n,...['active','quantity','cold','allCold','single','whole','emergent','proximityNew',
      'unrevised','unbound','wholeAfterActive','emergentAfterActive'].map(t=>x.methods?.[t].correct));
  }
  return {examiner:[a.summary.proof,b.summary.proof],result};
}
export function main(path){
  const protocol=digest(read(evidence+'U531a-protocol.json'));
  const d=read(evidence+'U529b-anonymous.json.gz'),{identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(digest(d.data),d.proof);
  const file=evidence+'U531b-predictions.json.gz';
  if(!existsSync(file)){
    const records=freeze(d.data,identities);
    save(file,{records,proof:digest(records),protocol,parent:d.proof,exclusions:digest(identities)});
  }
  const fixed=read(file);assert.equal(fixed.proof,digest(fixed.records));
  assert.equal(fixed.parent,d.proof);assert.equal(fixed.protocol,protocol);
  assert.equal(fixed.exclusions,digest(identities));
  const summary={protocol,parent:fixed.proof,...evaluate(fixed.records,path)};
  if(process.argv.includes('--save'))save(evidence+'U531c-order.json',summary);
}
if(import.meta.main)main(process.argv[2]);
