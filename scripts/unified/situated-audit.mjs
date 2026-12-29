// The score for an action is fixed before its public response is read.
// Only the actual action can update the experience of the next turn.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest} from './harness.mjs';
import {approved,compare,measures} from './semantic-choice-audit.mjs';
import {decode,inspect} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {features,nextContext,assess,quality} from '../../src/gsa/factors/response-learning.mjs';
import {SituatedEffects,forecastTotals,variation,calibrated} from '../../src/gsa/factors/situated-effects.mjs';

export function scores(prior,t){
  const visible=variation(t),learned=calibrated(t);
  return {prior,visible,dynamic:learned,visualTie:prior+.000000001*visible,
    calibratedTie:prior+.000000001*learned,linear:prior+.10*learned,
    shared:prior+.05*visible+.10*learned};
}
export function evaluate(cases,bank){
  const totals=forecastTotals(),evaluation={},sources=[],folds=bank.folds.map(()=>({}));
  let priorLoss=0,broadLoss=0,gain=0;
  for(const {source,trace,audit}of cases){
    inspect(source,trace);sources.push(trace.proof);
    const groups=bank.folds.filter(t=>t.test.includes(source.code));
    assert.equal(groups.length,1);
    const [f]=groups;
    assert(!f.donors.includes(source.code));assert.equal(digest(f.models),f.hash);
    const model=new SituatedEffects();let frame,previous;
    for(const [i,t]of trace.events.entries()){
      if(typeof t.d==='string'){model.boundary();frame=previous=undefined;continue}
      const s=frame??scan(decode(t.frame,t.w)),row=audit.rows[i];
      model.start(s);
      const commands=[{d:t.d,p:t.xy},...row.forks.map(({command:{action:d,point:p}})=>
        ({d,...p&&{p:[p.x,p.y]}}))];
      const entries=commands.map(c=>{
        const h=model.predict(s,c),v=features(s,c,previous),prior=assess(f.models,undefined,v).fixed;
        return {h,c,v,score:scores(prior,h)};
      });
      const next=trace.events[i+1],failed=row.after.state==='GAME_OVER';
      const n=!t.credit&&next&&!failed?scan(decode(next.frame,next.w)):undefined;
      const values=[quality(model.seen,n?.rows,t.credit,failed),...row.forks.map(z=>
        quality(model.seen,decode(z.frame,t.w),z.result.won>row.before.won,z.result.state==='GAME_OVER'))];
      assert(values.every(Number.isInteger));
      for(const k of Object.keys(entries[0].score)){
        const vector=entries.map(x=>x.score[k]);
        for(const table of [evaluation,folds[bank.folds.indexOf(f)]])
          compare(table[k]??=measures(),vector,values);
      }
      const {c,h,v}=entries[0],before=model.counts.precise,
        old=model.here.counts.precise,raw=model.anywhere.counts.precise;
      model.observe(s,n,c,t.credit,failed,h);
      const ok=model.counts.precise>before;
      if(!ok&&model.here.counts.precise>old)priorLoss++;
      if(!ok&&model.anywhere.counts.precise>raw)broadLoss++;
      if(ok&&model.anywhere.counts.precise===raw)gain++;
      frame=n;previous=n?nextContext(v,values[0]>0,previous):undefined;
    }
    for(const k of Object.keys(totals))totals[k]+=model.counts[k];
  }
  return {scope:'60 authorized prior successes. Scores on matched alternatives. No outcome of the alternative teaches the next step.',
    input:digest(sources),totals,priorLoss,broadLoss,gain,evaluation,folds};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=evaluate(approved(),read(evidence+'U350a-learning.json.gz'));
  const file=evidence+'U367a-situated.json';
  const {input,totals,priorLoss,broadLoss,gain}=result;
  const first=read(evidence+'U366b-supports.json');
  assert.equal(first.input,input);
  assert.equal(totals.oldLocal,first.totals.fixed.precise);
  assert.equal(totals.precise,first.totals.joint.precise+gain-broadLoss);
  assert.equal(priorLoss,0);
  console.log(JSON.stringify({totals,priorLoss,broadLoss,gain}));
  for(const [k,q]of Object.entries(result.evaluation))
    console.log(k,q.comparisons,q.top.toFixed(2),q.bestTerminal.toFixed(2),q.loss.toFixed(2));
  if(process.argv.includes('--save'))save(file,result);
  else assert.deepEqual(read(file),result);
}
