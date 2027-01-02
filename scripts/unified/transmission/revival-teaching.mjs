// Examiner only. Use projected changes and their own public checks.
// The interpretation and its policy are explicit generalizations.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {derive as previous} from './survey-teaching.mjs';
import {source} from './window-teaching.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const output='docs/unified/evidence/U912a-revival.json.gz';
export const target='docs/unified/instruction/revival.json';

export function derive(){
  const {lessons:base,result:{input,withdrawal}}=previous();
  const {sources,result:{cases}}=read(source);
  assert.equal(digest(sources),input);
  const data=sources[0].questions.map(t=>t.inference);
  // Prior and local mark are historical annotations. They do not
  // independently establish an unobserved parameter of the transition.
  const counts=cases.flatMap((t,i)=>{
    const a=data[i];
    if(!a?.mobility||!a.prior||!Array.isArray(a.local))return [];
    return [{at:t.at,level:t.level,count:a.local.filter(Boolean).length,
      conditions:a.mobility.conditions?.length??0,checked:!!t.checked,judgment:t.judgment}];
  });
  const former=read('docs/unified/evidence/U911b-general.json.gz');
  const r=former.items.find(v=>v.arm==='active'&&v.result.code===sources[0].code).result;
  const openings=r.events.flatMap((e,i)=>!i||r.events[i-1].review?.credit?
    [{at:i+1,steps:e.proof.cost.spent.search,cut:e.proof.attempts[0]?.cut??null}]:[]);
  const contrasts=r.events.flatMap((e,i)=>{
    const t=e.review?.reads.find(q=>q.relation==='mobility');
    const v=t?.discovery;
    if(!v||!JSON.parse(v.law).area)return [];
    assert.equal(t.left,1);assert.equal(t.status,'confirmed');
    return [{at:i+1,level:r.steps[i].level,actor:v.actor,source:v.source,
      before:t.prior,after:t.left,law:v.law}];
  });
  assert.equal(contrasts.length,4);
  assert.equal(new Set(contrasts.map(t=>t.law)).size,1);
  assert.equal(openings.at(-1).cut,'search-budget');
  const lessons=clauses([...base.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['revival','propose']]);
  return {lessons,result:{input,withdrawal,counts,contrasts,openings,previous:r.hash,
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
  console.log(result.hash,result.bytes,result.counts.length);
}
