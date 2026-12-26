// Verify prospective access to an experiment on a replayed trace. The
// destination is a full public state, not a pixel hash or the next score.
// Only the subsequent test for execution reads decisions after proposal i.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,save} from './harness.mjs';
import {grade} from './terminal-receipts.mjs';
import {verifyArm} from './transfer-score.mjs';

export function follow({steps,opening},decisions){
  assert.equal(steps.length,decisions.length);
  const start=i=>i?steps[i-1].after:opening;
  const seen=new Map(),edges=new Map(),access=[];
  for(const [i,d] of decisions.entries()){
    const {level,action,after}=steps[i];
    seen.set(d.source,start(i));
    const q=d.modeling?.question?.access??d.restoration?.question;
    if(q?.relation==='access'){
      const host=!!d.restoration;
      assert.equal(q.source,d.source);
      assert.equal(q.cost,q.actions.length+1);
      assert.equal(q.via.length,q.actions.length);
      const target=seen.get(q.goal);
      assert(target&&q.alternatives.length);
      let cursor=start(i);
      const witnesses=[];
      for(const [k,ref] of q.via.entries()){
        const a=q.actions[k];
        const destination=seen.get(ref);
        assert(destination,'A route cites a future or absent observation');
        if(host&&k===0){
          assert(['undo','reset'].includes(a));
          witnesses.push(a);
        }else{
          const j=edges.get(ref);
          assert(j<i,'No earlier action to witness this transition');
          assert.equal(steps[j].level,level);
          assert.equal(steps[j].action,a);
          assert.equal(start(j),cursor);
          witnesses.push(j+1);
        }
        cursor=destination;
      }
      assert.equal(cursor,target);
      const fresh=j=>steps[j].level===level&&start(j)===target&&q.alternatives.includes(steps[j].action);
      assert(!steps.some((_,j)=>j<i&&fresh(j)),'An alternative had already been tried');
      if(q.actions.length)assert.equal(q.actions[0],action);
      else assert(fresh(i));
      const matched=q.via.length?after===seen.get(q.via[0]):null;
      if(host)assert.equal(matched,d.modelReceipt.exact);
      else if(q.via.length){
        const k=d.modeling.question.hypotheses.findIndex(t=>t.relation==='accessToExperiment');
        assert(k>=0);
        assert.equal(matched,d.modelReceipt.observed[k].matched);
      }
      const at=steps.findIndex((_,j)=>j>=i&&fresh(j));
      access.push({step:i+1,level,action,forecastCost:q.cost,witnesses,alternatives:q.alternatives,
        matched,outcome:d.outcome,test:at===-1?null:at+1,cost:at===-1?null:at-i+1});
    }
    edges.set(d.after,i);
    seen.set(d.after,after);
  }
  return access;
}

export function assess(arm,folder){
  verifyArm(arm);
  const {manifest,proof}=arm;
  const rows=[];
  for(const row of arm.rows){
    const raw=read(join(folder,row.code+'.json.gz'));
    grade(row,raw);
    const records=follow(row,raw.receipt.unified.decisions);
    if(!records.length)continue;
    const tests=new Set(records.flatMap(t=>t.test?[t.test]:[]));
    rows.push({code:row.code,hash:row.hash,audit:row.audit,tests:tests.size,records});
  }
  const events=rows.flatMap(t=>t.records);
  const count=f=>events.filter(f).length;
  const summary={choices:events.length,undo:count(t=>t.action==='undo'),reset:count(t=>t.action==='reset'),
    matched:count(t=>t.matched),missed:count(t=>t.matched===false),
    disagreement:count(t=>t.matched&&t.outcome==='refuted'),executed:count(t=>t.test!=null),
    later:count(t=>t.cost>t.forecastCost),distinctTests:rows.reduce((s,r)=>s+r.tests,0)};
  return {manifest,proof,summary,rows};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [input,root,out]=process.argv.slice(2);
  const a=read(input).arms.at(-1);
  const folder=join(root+'-'+a.manifest.policy.replace(/^counted-/, '')+'-native','native',a.manifest.policy);
  const result=assess(a,folder);
  save(out,result);
  console.log(result.summary);
}
