// Examiner only. Derive a contrast from the historical projections.
// The generalization is an explicit human hypothesis. No gate, price,
// passage, duration, time or preferred action enters the course.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {derive as previous,source} from './window-teaching.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const output='docs/unified/evidence/U902a-expiry.json.gz';
export const target='docs/unified/instruction/expiry.json';

export function derive(){
  const {lessons:base,result:{input,withdrawal}}=previous();
  const {sources,result:{cases}}=read(source);
  assert.equal(digest(sources),input);
  const data=sources[0].questions.map(t=>t.inference);
  const evidence=[];
  for(let i=0;i<data.length;i++){
    const t=data[i],a=cases[i];
    for(const gate of t.mobility?.event?.closed??[]){
      const later=cases.slice(i+1).filter(p=>p.level===a.level);
      const reopened=later.find(p=>data[p.at-1].mobility?.event?.opened?.includes(gate));
      const before=t.before.includes(gate);
      const leaving=t.projection.filter(n=>!t.before.includes(n));
      const checked=a.checked===true&&later.length>0;
      if(checked)assert.deepEqual([...t.projection].sort(),[...data[i+1].before].sort());
      const preserved=checked?leaving.filter(n=>later.every(p=>data[p.at-1].before.includes(n))):[];
      evidence.push({at:a.at,layer:a.level,before,gate,leaving,checked,
        reopened:reopened?.at??null,preserved,subsequent:later.length,credit:later.at(-1)?.judgment==='credit'});
    }
  }
  const opposite=evidence.filter(t=>t.before&&t.checked&&!t.reopened&&t.preserved.length&&t.credit)
    .flatMap(t=>evidence.filter(q=>!q.before&&q.checked&&q.reopened&&
      q.layer===t.layer&&q.gate===t.gate&&q.reopened<=t.at).map(q=>[q.at,t.at]));
  assert(opposite.length>0);
  const lessons=clauses([...base.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['discharge','remaining']]);
  return {lessons,result:{input,evidence,opposite,withdrawal,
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
  console.log(result.hash,result.bytes,result.opposite);
}
