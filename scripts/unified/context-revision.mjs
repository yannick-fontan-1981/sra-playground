import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,matchSet,read,save} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {ContextLenses,lensPrior} from '../../src/gsa/factors/context-lenses.mjs';
import {askContext,questionCounts} from '../../src/gsa/factors/context-question.mjs';
import {reviseAlternatives} from '../../src/gsa/factors/context-revision.mjs';

const init=()=>({measured:0,missing:0,stable:0,improved:0,worse:0,decisive:0,
  obtained:0,corrected:0,damaged:0,before:0,after:0,limited:0,reader:0});
const sign=x=>Math.sign(x-.5);
export function compare(c,entry,value){
  if(typeof value!=='boolean'){c.missing++;return}
  const y=+value;
  c.measured++;
  const {before,after}=entry;
  for(const k of ['before','after','limited','reader'])c[k]+=(y-entry[k])**2;
  if(Math.abs(after-before)<1e-9){c.stable++;return}
  if(Math.abs(y-after)<Math.abs(y-before))c.improved++;
  else c.worse++;
  if(sign(after)){
    c.decisive++;
    if(!sign(before)){if(sign(after)===sign(y))c.obtained++}
    else if(sign(before)!==sign(after))c[sign(after)===sign(y)?'corrected':'damaged']++;
  }
}
const key=(path,k)=>path.join('/')+'|'+k;
export function audit(events,monitor,bank){
  assert.equal(bank.exposures,monitor.proof);
  for(const record of [events,monitor]){
    assert.equal(record.proof,digest(record.data));
    matchSet(record.data,successes);
  }
  const models=bank.folds.map(t=>{
    assert.equal(t.hash,digest(t.models));
    assert(t.test.every(k=>!t.donors.includes(k)));
    return lensPrior(t.models);
  });
  const counters=questionCounts(),proofs=[],future=init(),next=init(),
    premium=init(),passive=init(),alternative=init(),eligible=init(),others=init();
  const counts={matched:0,answered:0,revised:0,shared:0,changed:0,unresolved:0,deferred:0};
  for(const record of events.data){
    const {code}=record;
    const indices=bank.folds.flatMap((t,i)=>t.test.includes(code)?[i]:[]);
    assert.equal(indices.length,1);
    const ledger=new ContextLenses(models[indices[0]]),history=new Map();
    const measured=monitor.data.find(t=>t.code===code);
    assert.equal(measured.source,record.source);
    let cursor=0,era=0;
    const proof=init();
    for(const row of record.rows){
      if(row.first)era++;
      const menu=row.menu.map(t=>({claims:t.map(([path,linked])=>({path,other:linked?[true]:[]}))}));
      const test=askContext(ledger,menu,counters,Infinity,1,true);
      const position=cursor;cursor+=menu.length;
      // Score all outstanding predictions before updating this ledger.
      for(const [i,{path}]of menu[0].claims.entries())for(const [k,known]of Object.entries(row.after[i])){
        if(typeof known!=='boolean')continue;
        const id=key(path,k),h=history.get(id);
        if(!h)continue;
        compare(future,h,known);
        if(h.era===era)compare(next,h,known);
        history.delete(id);
      }
      assert.deepEqual(measured.rows[position].after,row.after);
      if(test){
        // Start with the question answered by the action that was going
        // to be taken anyway. The other two arms are counterfactual.
        const evaluate=(at,score,chosen)=>{
          const t=test.group.find(t=>t.at===at);
          if(!t)return;
          if(chosen)counts.matched++;
          const v=measured.rows[position+at].after[t.index]?.[test.channel];
          if(chosen&&v!=null)counts.answered++;
          const revised=reviseAlternatives(test,at,v);
          if(!revised)return;
          if(chosen)counts.revised++;
          for(const entry of revised.predictions){
            const {index,path,channel}=entry;
            entry.reader=ledger.expect(path,channel)?.probability??.5;
            entry.era=era;
            if(chosen){
              counts.shared++;
              if(entry.before!==entry.after){
                counts.changed++;
                history.set(key(path,channel),entry);
              }
              if(entry.absent)counts.unresolved++;
            }
            const hidden=measured.rows[position+entry.at];
            assert.deepEqual(hidden.menu[0][index][0],path);
            const outcome=hidden.after[index]?.[channel];
            compare(score,entry,outcome);
            if(chosen){
              compare(proof,entry,outcome);
              if(test.at===0)compare(eligible,entry,outcome);
              else compare(others,entry,outcome);
            }else if(at)compare(alternative,entry,outcome);
          }
        };
        evaluate(0,passive,true);
        evaluate(test.at,premium,false);
      }
      ledger.observe(menu[0].claims.map(({path},i)=>({path,values:row.after[i]})));
    }
    assert.equal(cursor,measured.rows.length);
    counts.deferred+=history.size;proofs.push({code,proof});
  }
  return {scope:'Only the originally chosen observation can update the local model. Other outcomes measure alternative forecasts on the same menu in a controlled replay. Future evaluates the next actual measurement with the same semantic path and effect, while next excludes subsequent episodes. The comparison reader uses its earlier chronological weights.',
    sources:[events.proof,monitor.proof],counters,counts,passive,eligible,others,premium,alternative,future,next,proofs};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const study=audit(read(process.argv[2]),read(process.argv[3]),read(process.argv[4]));
  save(process.argv[5],study);
  console.log(JSON.stringify(study.counts));
  for(const k of ['passive','eligible','others','premium','alternative','future','next']){
    const r=study[k];
    console.log(k,r.measured,r.improved,r.worse,...['before','after','limited','reader'].map(x=>+(r[x]/r.measured).toFixed(5)));
  }
}
