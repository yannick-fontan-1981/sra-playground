// Materialise proposals first. Test outcomes are deliberately evaluated
// only after all commands and roles at this occurrence have been named.
import assert from 'node:assert/strict';
import {read,evidence,digest,save,sum} from './harness.mjs';
import {inspect} from './changed-responses.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {actualMotion,MotionChanges} from '../../src/gsa/factors/movement-changes.mjs';

export function extract({entries,code}){
  const learner=new MotionChanges();
  const records=[];
  let before=scan(entries[0].step.view);
  for(const {i,step,menu,result,view}of entries){
    const next=entries[i+1]?.step,after=next&&scan(next.view);
    learner.observe(before,step.action,step.credit?undefined:after);
    if(menu){
      const forecasts=learner.proposals(menu);
      const queries=menu.map(d=>{
        const claims=forecasts.filter(f=>f.d===d);
        const outcome=(k)=>result(k,d)==='ordinary'?view(k,d):result(k,d);
        const a=outcome(i),b=outcome(i+1);
        const answers=claims.map(t=>{
          const left=typeof a==='string'?a:actualMotion(before,t.id,a,t.left.target);
          const right=typeof b==='string'?b:actualMotion(after,t.recipient,b,t.right.target);
          if(t.repeat&&t.transport)assert.equal(left,'predicted');
          return {left,right};
        });
        return {d,repeat:d===step.action,claims,answers};
      });
      records.push({i,mode:step.action===6?'point':step.action===5?'press':'move',queries});
    }
    before=after;
  }
  return {code,records};
}
export function main(root,phase){
  const rows=[];
  for(const row of inspect(root,phase))rows.push(extract(row));
  const records=rows.flatMap(r=>r.records),queries=records.flatMap(r=>r.queries),claims=sum(queries,q=>q.claims.length);
  const summary={parent:read(evidence+phase+'b-motions.json').summary.proof,protocol:digest(read(evidence+'U555a-protocol.json')),
    proof:digest(rows),worlds:rows.length,steps:records.length,inputs:queries.length,
    offered:queries.filter(q=>q.claims.length).length,claims};
  if(process.argv.includes('--save'))save(evidence+'U555'+(phase==='U553'?'b':'c')+'-requests.json.gz',{summary,rows});
  console.log(summary);
}
if(import.meta.main)main(process.argv[2],process.argv[3]);
