import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './secondary-verdict.mjs';
import {reportCost} from './reconstruct.mjs';
import {outcomes} from './surface-attribution.mjs';
import {policies,names} from './expression-projects.mjs';

export const source='e0e092a5bfe4f4139bf637f35c92c7e634be8fc4';
export const asset='docs/unified/evidence/U812b-native.json.gz';

// Inspect the event as emitted, without selecting a viable answer on
// behalf of the solver. A terminal credit contains no new shape reading.
export function checkExpression(e,options={}){
  const p=e.proof,req=p.requests.filter(t=>t.rel==='expression');
  if(!req.length)return;
  assert(!options.disabled&&p.inputs.includes('expression'));
  assert(req.every(t=>t.roots.length&&t.premise&&t.effect==='complete'));
  const a=p.attempts.find(t=>t.expression)?.expression;
  const m=p.project?.constraint==='observed-substitution';
  const r=e.review;
  const proof={at:p.at+1,scope:p.scope,end:req.map(t=>t.end),
    other:p.inputs.filter(t=>t!=='expression'),measured:!!a,proposed:m,selected:m&&!!p.command};
  if(a){
    let prev;
    for(const round of a.rounds??[]){
      assert(round.terms.length&&round.kept.length<=round.from);
      assert.equal(round.kept.length,new Set(round.kept).size);
      if(prev){
        assert(round.from===prev.kept.length&&round.weight<prev.weight);
        assert(round.kept.every(k=>prev.kept.includes(k)));
      }else assert(round.kept.every(k=>Number.isInteger(k)&&k>=0&&k<round.from));
      prev=round;
    }
    if(prev&&!a.cut)assert.equal(prev.kept.length,a.live.length);
    if(a.conflict)assert(prev&&!prev.kept.length);
    if(options.whole)assert(a.rounds?.every(t=>t.terms.every(z=>z.field==='identity'))??true);
    assert(a.parts.reduce((n,t)=>n+t.work,0)<=reportCost(e).spent.edges);
    Object.assign(proof,{parts:a.parts.length,cut:a.cut,conflict:a.conflict,
      alternatives:a.live.length,rounds:a.rounds});
  }
  if(m&&!p.command){
    assert(p.lack&&!e.applied&&!r);
    if(options.noRight)assert.equal(p.lack,'choice-right-withheld');
  }
  if(!proof.selected)return {...proof,lack:p.lack};
  assert(!options.noRight&&a&&req.length===1&&p.command.d===6);
  const b=p.project.basis;
  assert.equal(b.length,1);
  assert.equal(b[0].id,req[0].id);
  assert.deepEqual(b[0].tests,a.rounds);
  if(!options.firstAvailable)assert.equal(a.live.length,1);
  if(a.live.length)assert.equal(b[0].position,a.live[0]);
  const f=p.forecasts.find(t=>t.shape&&t.site&&t.origin);
  assert(f);
  assert.deepEqual(f.origin,p.command.p);
  const response=r.reads.find(t=>t.relation==='expression');
  assert(response);
  if(response.status==='confirmed'){
    if(r.credit){
      assert(response.terminal&&f.change==='credit');
      assert.equal(response.actual,undefined);
    }else{
      assert.equal(f.change,'symbol-substitution');
      assert.deepEqual(response.actual,f.shape);
      assert.deepEqual(response.site,f.site);
    }
  }
  return {...proof,chosen:b[0].position,site:f.site,command:p.command,anticipated:f.change,
    credit:r.credit,status:response.status,reason:response.stop};
}
export function sameTrajectory(steps,baseline){
  let same=0,images=0,prefix=0;
  for(const [i,s]of steps.entries()){
    const h=baseline[i];
    if(h&&s.action===h.action&&s.point?.x===h.point?.x&&s.point?.y===h.point?.y){
      same++;
      if(i===prefix)prefix++;
    }
    if(h&&s.after===h.after)images++;
  }
  return {same,images,prefix,exact:same===baseline.length&&images===same&&steps.length===same};
}
export function results(batch){
  const report=outcomes(batch,{source,names,policies,previous,control:'prior'});
  const h=read('docs/unified/evidence/U722b-intact.json.gz').run.records;
  const trials={},usage={};
  for(const {arm,result:r}of batch.items){
    const rows=r.events.flatMap((e,i)=>{
      const x=checkExpression(e,policies[arm].expression);
      return x?[{...x,index:i+1}]:[];
    });
    if(rows.length)(trials[arm]??={})[r.code]={rows,
      historical:sameTrajectory(r.steps,h.find(t=>t.code===r.code).steps)};
    const u=usage[arm]??={opportunities:0,mixed:0,measures:0,unique:0,refinements:0,
      conflicts:0,cuts:0,decisions:0,exact:0,credits:0,contradicted:0,unmeasured:0};
    for(const t of rows){
      u.opportunities++;
      if(t.other.length)u.mixed++;
      if(t.measured)u.measures++;
      if(t.alternatives===1)u.unique++;
      if(t.rounds?.length>1)u.refinements++;
      if(t.conflict)u.conflicts++;
      if(t.cut)u.cuts++;
      if(t.selected){
        u.decisions++;
        if(t.status==='confirmed')u[t.credit?'credits':'exact']++;
        else u[t.status]++;
      }
    }
    assert.equal(u.decisions,u.exact+u.credits+u.contradicted+u.unmeasured);
  }
  return JSON.parse(JSON.stringify({...report,trials,usage}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [arm,{all:q}]of Object.entries(report.data))
    console.log(arm,q.complete,q.won,q.steps,q.maxBranches,q.spent.edges,Object.keys(report.differences[arm]));
  console.log(report.total,JSON.stringify(report.usage));
}