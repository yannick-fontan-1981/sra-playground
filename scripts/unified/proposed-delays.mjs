// Examiner-only comparison of the lengths that were actually stated
// before a choice. Read only the ten original, disclosed decision logs.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from './harness.mjs';
import {sourceRows,status} from './model-alternatives.mjs';
const by=(ts,key)=>Object.fromEntries(Object.entries(Object.groupBy(ts,key)).map(([k,v])=>[k,v.length]));

export function announced(ts){
  const plausible=ts.filter(t=>t.peer?.length>t.length);
  const measured=plausible.filter(t=>t.verified);
  return {comparable:ts.filter(t=>t.peer?.length>0).length,shorter:by(plausible,t=>t.result),
    usedPrefix:by(measured,t=>t.result),fresh:by(plausible.filter(t=>!t.verified),t=>t.result)};
}

export function verifyDelays(report,actual){
  const rows=sourceRows();
  const all=[];
  assert.equal(report.rows.length,rows.length);
  for(const [i,r]of report.rows.entries()){
    const source=rows[i],q=actual.data[i];
    assert.deepEqual([r.code,r.questions,r.hash],[source.code,source.questions,q.hash]);
    assert.equal(r.trials.length,q.trials.length);
    for(const [j,t]of r.trials.entries()){
      const v=q.trials[j];
      assert.deepEqual([t.at,t.length,t.verified,t.result],[v.at,v.prior.commands.length,
        v.prior.controls.verified,status(v)]);
      if(t.peer)assert.equal(t.peer.role,v.prior.controls.owner);
      all.push(t);
    }
  }
  assert.deepEqual(report.totals,announced(all));
}

export function extract(directory){
  const actual=read('docs/unified/evidence/U675b-model-alternatives.json.gz');
  const rows=sourceRows().map((r,i)=>{
    const data=read(join(directory,r.code+'.json.gz')).receipt.unified;
    const questions=data.decisions.map(d=>d.modeling?.question??d.restoration??null);
    assert.equal(digest(questions),r.questions);
    const trials=actual.data[i].trials.map(t=>{
      const q=questions[t.at-1],p=q.inference;
      const peer=p&&{role:p.law,phase:p.phase,length:p.remaining??null,bodies:p.roles,
        goals:p.targets,terminal:p.terminal};
      return {at:t.at,length:t.prior.commands.length,verified:t.prior.controls.verified,
        ...(peer&&{peer}),result:status(t)};
    });
    return {code:r.code,questions:r.questions,hash:r.hash,trials};
  });
  const report={scope:'Disclosed U667t only. No future duration supplied to either planner.',
    rows,totals:announced(rows.flatMap(r=>r.trials))};
  verifyDelays(report,actual);
  return report;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [directory,path]=process.argv.slice(2);
  assert(path&&!existsSync(path));
  const result=extract(directory);
  console.log(result.totals);
  save(path,result);
}
