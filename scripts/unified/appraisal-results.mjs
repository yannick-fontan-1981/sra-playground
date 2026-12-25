// Chronological re-evaluation of confidence on unchanged gestures.
// All outputs are computed before the corresponding observation is
// consulted. The student never sees these records or any held-out label.
import {read,save,sum,digest} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {mentors} from './distill-records.mjs';
import {Appraisal} from '../../src/gsa/factors/appraisal.mjs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const demo=new Set(mentors.map(m=>m.code));
function bucket(){
  return {n:0,positive:0,blank:0,prior:0,local:0,context:0,posterior:0,discord:0,
    misprior:0,mispost:0,confident:0,wrong:0,abstained:0};
}
function add(b,proof,neutral,matched){
  if(matched==null){b.abstained++;return}
  const {prior,frequency,expected}=proof;
  const truth=Number(matched),p=prior??.5;
  b.n++;
  b.positive+=truth;
  b.blank+=Number(prior==null);
  b.prior+=(p-truth)**2;
  b.local+=(frequency-truth)**2;
  b.context+=(neutral.expected-truth)**2;
  b.posterior+=(expected-truth)**2;
  b.discord+=Number((p>.5)!==(expected>.5));
  b.misprior+=Number((p>.5)!==matched);
  b.mispost+=Number((expected>.5)!==matched);
  if(expected>=.8||expected<=.2){
    b.confident++;
    b.wrong+=Number((expected>.5)!==matched);
  }
}
export function replayAppraisal(row,ds,live=false){
  const data=new Map();
  const book=new Appraisal(),neutral=new Appraisal();
  assert.equal(row.steps.length,ds.length);
  for(const [i,d]of ds.entries()){
    const q=d.modeling?.question;
    if(!q){assert(['reset','undo'].includes(row.steps[i].action));continue}
    const a=row.steps[i].action;
    const claims=q.hypotheses;
    const forecasts=claims.map(h=>book.ask(h,a,q.relation));
    const stripped=claims.map(h=>neutral.ask({...h,estimate:null,basis:h.basis&&{...h.basis,confidence:null}},a,q.relation));
    // Both predictions have now been frozen. Never consume an outcome
    // of this action while estimating another one of its consequences.
    const observed=d.modelReceipt.observed;
    assert.equal(observed.length,claims.length);
    for(const [j,h] of claims.entries()){
      const t=observed[j],f=forecasts[j].proof,g=stripped[j].proof;
      assert.equal(t.id,h.id);
      if(live)assert.deepEqual(f,h.appraisal);
      assert.equal(t.matched,t.actual==null?null:JSON.stringify(t.actual)===JSON.stringify(h.expect));
      const prior=f.prior==null?'unknown':'numerical',key=JSON.stringify([h.relation,prior]);
      if(!data.has(key))data.set(key,{relation:h.relation,prior,values:bucket()});
      add(data.get(key).values,f,g,t.matched);
    }
    const combine=list=>list.map((forecast,j)=>({forecast,truth:observed[j].matched}));
    book.resolveTogether(combine(forecasts),d.after);
    neutral.resolveTogether(combine(stripped),d.after);
  }
  return {code:row.code,hash:row.hash,n:ds.length,data:[...data.values()]};
}
function total(list){
  const out=bucket();
  for(const t of list)for(const k of Object.keys(out))out[k]+=t[k];
  return out;
}
function comparison(rows,take=()=>true){
  const byGame=rows.map(r=>total(r.data.filter(take).map(t=>t.values))).filter(t=>t.n);
  const totals=total(byGame),n=totals.n;
  const divide=x=>n?x/n:null;
  const loss=key=>divide(totals[key]);
  const macro=key=>byGame.length?sum(byGame,t=>t[key]/t.n)/byGame.length:null;
  const gain=key=>byGame.filter(t=>t[key]>t.posterior).length;
  return {games:byGame.length,n,abstained:totals.abstained,accuracy:divide(totals.positive),
    prior:loss('prior'),history:loss('local'),context:loss('context'),posterior:loss('posterior'),
    before:macro('prior'),after:macro('posterior'),gain:gain('prior'),localGain:gain('local'),learnedGain:gain('context'),
    lost:byGame.filter(t=>t.prior<t.posterior).length,confident:totals.confident,wrong:totals.wrong};
}
export function aggregate(rows){
  const active=t=>t.prior==='numerical';
  const trend=t=>t.relation==='seriesForecast';
  return {native:comparison(rows,active),series:comparison(rows,trend),
    original:comparison(rows,t=>active(t)&&!trend(t)),unassigned:comparison(rows,t=>!active(t)),
    teachers:comparison(rows.filter(t=>demo.has(t.code)),active),outside:comparison(rows.filter(t=>!demo.has(t.code)),active)};
}
export function inspect(folder,live=false){
  const {manifest,proof,rows:source}=collect(folder);
  const rows=source.map(row=>replayAppraisal(row,read(join(folder,row.code+'.json.gz')).receipt.unified.decisions,live));
  return {manifest,proof,live,summary:aggregate(rows),rows,hash:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...folders]=process.argv.slice(2),show=folders[0]==='--show';
  const live=folders[0]==='--live';
  const arms=show?read(file):folders.slice(Number(live)).map(name=>inspect(name,live));
  for(const arm of arms){
    assert.equal(digest(arm.rows),arm.hash);
    assert.deepEqual(aggregate(arm.rows),arm.summary);
    console.log(arm.manifest.policy,arm.manifest.view,arm.summary);
  }
  if(!show)save(file,arms);
}
