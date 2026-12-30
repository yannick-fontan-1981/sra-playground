// The future word is provided only in these already admitted laboratory
// challenges. Every candidate in one problem faces that very same word.
import assert from 'node:assert/strict';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {result} from './transfer-conditions.mjs';
import {preferred} from '../../src/gsa/factors/conditional-order.mjs';
import {learnContexts,rankContexts,supported} from '../../src/gsa/factors/context-preference.mjs';

const modes=['parent','free/veto','free/invert','free/weight','charged/veto','charged/invert','charged/weight'];
const round=x=>Math.round(x*1e6)/1e6;
export function training(source,stage){
  return source.cases.map(t=>t.rows.filter(r=>r[stage])
    .map(r=>({win:r.win,offered:r.offered,conditions:r[stage].sweep})));
}
function assess(model,task,stage,control,reverseSource){
  const rows=task.rows.filter(t=>t.offered&&t[stage]),options=rows.map(r=>r[stage].sweep);
  const predictions={};
  for(const key of modes){
    const [cost,mode='parent']=key.split('/'),settings={charged:cost==='charged',mode};
    const {scores}=rankContexts(model,options,settings);
    assert.deepEqual(rankContexts(model,options.toReversed(),settings).scores.reverse(),scores);
    if(reverseSource){
      const other=rankContexts(reverseSource,options,settings).scores;
      assert.deepEqual(preferred(other),preferred(scores));
    }
    predictions[key]=result(scores,rows);
  }
  assert.deepEqual(predictions.parent,control.sweep);
  for(const key of ['uniform','repeat','first','chain','localsweep','localchain','localfirst'])
    predictions[key]=control[key];
  return {i:task.i,level:task.level,depth:task.depth,attainable:rows.some(r=>r.win),
    demonstrated:rows.some(t=>t.teacher),predictions};
}
function paired(records,mode,parent){
  let hits=0,gain=0,loss=0,unique=0,correct=0,changed=0;
  const sources=new Map();
  for(const {code,predictions:p}of records){
    const x=p[mode],y=p[parent],v=x.credit-y.credit;
    hits+=x.credit;gain+=Math.max(0,v);loss-=Math.min(0,v);
    unique+=x.distinct;correct+=x.earned;
    if(String(x.best)!==String(y.best))changed++;
    sources.set(code,(sources.get(code)??0)+v);
  }
  const totals=[...sources.values()];
  return {hits:round(hits),changed,unique,correct,gain:round(gain),loss:round(loss),
    net:round(gain-loss),better:totals.filter(t=>t>1e-8).length,worse:totals.filter(t=>t< -1e-8).length};
}
export function report(records){
  const keys=Object.keys(records[0].predictions);
  const by=(rows,parent='parent')=>Object.fromEntries(keys.map(k=>[k,paired(rows,k,parent)]));
  const invert=rows=>Object.fromEntries(['free','charged'].map(k=>[k,paired(rows,k+'/invert',k+'/veto')]));
  const groups=['free/invert','charged/invert','free/weight','charged/weight'];
  const folds=[...new Set(records.map(t=>t.fold))];
  return {n:records.length,attainable:records.filter(r=>r.attainable).length,all:by(records),
    withhold:by(records.filter(r=>!r.demonstrated)),againstVeto:invert(records),
    versusRepeat:Object.fromEntries(groups.map(k=>[k,paired(records,k,'repeat')])),
    versusFirst:Object.fromEntries(groups.map(k=>[k,paired(records,k,'first')])),
    folds:folds.map(i=>{const r=records.filter(t=>t.fold===i);return {fold:i,n:r.length,all:by(r),againstVeto:invert(r)}})};
}
function counts(model){
  const bucket=charged=>{
    const chosen=model.rules.filter(t=>supported(t,charged));
    const dual=chosen.filter(t=>t.selected.left.weight*t.selected.right.weight<0);
    return {kept:chosen.length,opposed:dual.length};
  };
  return {rules:model.rules.length,partitions:sum(model.rules,r=>r.partitions),free:bucket(false),charged:bucket(true)};
}
export function main(){
  const bank=read(evidence+'U28-bank.json.gz'),p=read(evidence+'U483a-protocol.json');
  const a=read(evidence+'U453b-conditions.json.gz');
  const {sets}=exclusions(bank.identities);
  assert.equal(digest(a.list),a.summary.proof);
  assert.equal(digest(a.records),a.summary.results);
  const result={protocol:digest(p),source:a.summary.proof,cohorts:digest(bank.cohorts),stages:{}};
  const records={},models=[];
  for(const stage of ['prior','response']){
    const rows=records[stage]=[];
    for(const [fold,{test,train}]of bank.cohorts.entries()){
      const targets=a.list.filter(t=>test.includes(t.code)),donors=a.list.filter(t=>train.includes(t.code));
      assert.equal(targets.length+donors.length,a.list.length);
      for(const t of targets)assert(donors.every(r=>!sets.get(t.code).has(r.code)));
      const sources=donors.map(r=>training(r,stage));
      const model=learnContexts(sources,p),reverseSource=learnContexts(sources.toReversed(),p);
      const sizes=counts(model);
      assert.deepEqual(sizes,counts(reverseSource));
      models.push({stage,fold,sizes,model});
      for(const r of targets)for(const t of r.cases){
        const old=a.records[stage].find(q=>q.fold===fold&&q.code===r.code&&q.i===t.i);
        assert(old);
        rows.push({fold,code:r.code,...assess(model,t,stage,old.predictions,reverseSource)});
      }
      console.log(stage,fold,JSON.stringify(sizes),rows.length);
    }
    assert.equal(rows.length,a.records[stage].length);
    assert.equal(new Set(rows.map(t=>t.code+'/'+t.i)).size,rows.length);
    result.stages[stage]=report(rows);
  }
  result.proof=digest(records);result.learned=digest(models);
  result.sizes=models.map(({stage,fold,sizes})=>({stage,fold,...sizes}));
  if(process.argv.includes('--save')){
    save(evidence+'U483b-ordering.json',result);
    save(evidence+'U483b-ordering.json.gz',{result,records,models});
  }
  for(const [k,t]of Object.entries(result.stages))console.log(k,JSON.stringify(t.all),JSON.stringify(t.againstVeto));
}
if(import.meta.main)main();
