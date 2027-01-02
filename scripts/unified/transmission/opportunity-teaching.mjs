// Examiner only. Use projected changes and their own public checks.
// The interpretation and its policy are explicit generalizations.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {derive as previous} from './bearer-teaching.mjs';
import {source} from './window-teaching.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const output='docs/unified/evidence/U906a-opportunity.json.gz';
export const target='docs/unified/instruction/opportunity.json';

export function derive(){
  const {lessons:base,result:{input,withdrawal}}=previous();
  const {sources,result:{cases}}=read(source);
  assert.equal(digest(sources),input);
  const data=sources[0].questions.map(t=>t.inference);
  const produced=[];
  for(const [i,c]of cases.entries()){
    const a=data[i],b=data[i+1],count=a.mobility?.count;
    if(!a.mobility?.event?.produced.length||cases[i+1]?.level!==c.level)continue;
    const evidence={at:c.at,level:c.level,judgment:c.judgment,checked:c.checked,
      original:a.carriers,remaining:b?.carriers,loss:count?.loss??null,visited:[]};
    for(const site of a.mobility.event.produced){
      let who=null,enter=null,leave=null,continued=0;
      for(let j=i+1;cases[j]?.level===c.level&&cases[j].checked;j++){
        const p=data[j].projection;
        const k=p.indexOf(site);
        if(enter==null&&k>=0){who=k;enter=cases[j].at;continue}
        if(enter!=null&&p[who]!==site){leave=cases[j].at;break}
      }
      // Only observed participant continuity is checked here. Do not
      // infer the cause of the final credit or of the instructor's claim.
      if(leave)for(let j=leave;cases[j]?.level===c.level;j++){
        const p=data[j].before;
        if(!p||p[who]!==data[leave-1].projection[who])break;
        if(data[j].projection?.some((a,k)=>k!==who&&p[k]!==a)&&cases[j].checked)continued++;
      }
      evidence.visited.push({site,who,enter,leave,continued});
    }
    produced.push(evidence);
  }
  const chains=produced.filter(t=>t.checked&&t.loss>0&&t.original>t.remaining&&
    t.visited.some(q=>q.enter&&q.leave&&q.continued));
  assert(chains.length&&produced.length>chains.length);
  // Explicit instruction. Neither the source of the rule nor the
  // encounter order is part of this dose.
  const lessons=clauses([...base.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['opportunity','provision']]);
  return {lessons,result:{input,withdrawal,produced,chains:chains.map(t=>t.at),
    hash:digest(lessons),bytes:Buffer.byteLength(JSON.stringify(lessons))}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {lessons,result}=derive();
  if(process.argv[2]==='--write'){
    assert(!existsSync(output)&&!existsSync(target));
    save(target,lessons);
    save(output,result);
  }
  assert.deepEqual(read(target),lessons);
  assert.deepEqual(read(output),result);
  console.log(result.hash,result.bytes,result.chains);
}
