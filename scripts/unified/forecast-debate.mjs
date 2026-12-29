import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest} from './harness.mjs';
import {approved,compare,measures} from './semantic-choice-audit.mjs';
import {decode,inspect} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {features,nextContext,assess,quality} from '../../src/gsa/factors/response-learning.mjs';
import {SituatedEffects} from '../../src/gsa/factors/situated-effects.mjs';
import {arbitrate} from '../../src/gsa/factors/forecast-debate.mjs';
import {TerminalMemory} from '../../src/gsa/factors/terminal-conditions.mjs';
import {selectTerminal} from '../../src/gsa/factors/terminal-choice.mjs';

export function evaluate(cases,bank){
  const scores={},folds=bank.folds.map(()=>({})),sources=[];
  for(const {source,trace,audit}of cases){
    inspect(source,trace);sources.push(trace.proof);
    const eligible=bank.folds.filter(t=>t.test.includes(source.code));
    assert.equal(eligible.length,1);
    const [f]=eligible;
    assert(!f.donors.includes(source.code));assert.equal(digest(f.models),f.hash);
    const m=new SituatedEffects(),memory=new TerminalMemory();
    let frame,previous;
    for(const [i,t]of trace.events.entries()){
      if(typeof t.d==='string'){m.boundary();frame=previous=undefined;continue}
      const s=frame??scan(decode(t.frame,t.w)),row=audit.rows[i];
      m.start(s);
      const commands=[{d:t.d,p:t.xy},...row.forks.map(({command:{action:d,point:p}})=>
        ({d,...p&&{p:[p.x,p.y]}}))];
      const trials=commands.map(c=>m.predict(s,c)),args=commands.map(c=>features(s,c,previous));
      const prior=args.map(v=>assess(f.models,undefined,v).fixed);
      const next=trace.events[i+1],failed=row.after.state==='GAME_OVER';
      const n=!t.credit&&next&&!failed?scan(decode(next.frame,next.w)):undefined;
      const values=[quality(m.seen,n?.rows,t.credit,failed),...row.forks.map(z=>
        quality(m.seen,decode(z.frame,t.w),z.result.won>row.before.won,z.result.state==='GAME_OVER'))];
      if(Math.max(...values)!==Math.min(...values)){
        const terminal=selectTerminal(memory,args,f.models);
        const results=arbitrate(prior,trials,terminal);
        for(const [key,vector]of Object.entries(results))for(const dst of [scores,folds[bank.folds.indexOf(f)]])
          compare(dst[key]??=measures(),vector,values);
      }
      m.observe(s,n,commands[0],t.credit,failed,trials[0]);
      memory.record(args[0],t.credit);frame=n;previous=n?nextContext(args[0],values[0]>0,previous):undefined;
    }
  }
  return {scope:'Development only. No observations about external outcomes.',
    input:digest(sources),scores,folds};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=evaluate(approved(),read(evidence+'U350a-learning.json.gz'));
  const file=evidence+'U367b-debate.json';
  const prior=read(evidence+'U367a-situated.json');
  assert.equal(result.input,prior.input);
  assert.deepEqual(result.scores.fixed,prior.evaluation.prior);
  for(const [k,q]of Object.entries(result.scores))
    console.log(k,q.comparisons,q.top.toFixed(2),q.bestTerminal.toFixed(2),q.loss.toFixed(2));
  if(process.argv.includes('--save'))save(file,result);
  else assert.deepEqual(read(file),result);
}
