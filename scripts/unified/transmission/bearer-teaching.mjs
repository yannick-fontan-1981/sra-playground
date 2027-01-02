// Examiner only. Use projected changes and their own public checks.
// The interpretation and both lessons are explicit generalizations.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest,read,save} from '../harness.mjs';
import {derive as previous} from './expiry-teaching.mjs';
import {source} from './window-teaching.mjs';
import {clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const output='docs/unified/evidence/U904a-bearers.json.gz';
export const target='docs/unified/instruction/bearers.json';

export function derive(){
  const {lessons:base,result:{input,withdrawal}}=previous();
  const {sources,result:{cases}}=read(source);
  assert.equal(digest(sources),input);
  const data=sources[0].questions.map(t=>t.inference);
  const exchanges=[],contacts=[];
  for(const [i,c]of cases.entries()){
    const a=data[i],before=data[i-1],next=data[i+1],m=a.mobility;
    if(!c.checked||!a.before||!a.projection||cases[i+1]?.level!==c.level||
       !next?.before||digest(a.projection)!==digest(next.before))continue;
    for(const p of a.imagesTest?.closest?.pairs??[]){
      if(a.before.includes(p.from)&&!a.before.includes(p.to)&&a.projection.includes(p.to)&&
         !a.projection.includes(p.from))exchanges.push({at:c.at,level:c.level,...p});
    }
    if(!m?.event?.opened?.length||cases[i-1]?.level!==c.level||m.support?.additions?.length!==1)continue;
    const k=m.support.additions[0];
    const candidates=before?.mobility?.conditions?.[k]?.candidates;
    if(candidates?.cut||!candidates?.answers?.length)continue;
    const places=[...new Set(candidates.answers.flat().map(t=>t.site))];
    if(places.length!==1||a.before.includes(places[0]))continue;
    const site=places[0],participant=next.before.includes(site);
    const shifted=m.event.vacated.filter(t=>t.k!=='agents').map(t=>t.k);
    for(const gate of m.event.opened){
      const later=cases.slice(i+1).filter(t=>t.level===c.level);
      const end=later.find(t=>data[t.at-1].mobility?.event?.closed?.includes(gate));
      const transit=later.filter(t=>!end||t.at<=end.at).find(t=>{
        const q=data[t.at-1];
        return q.before?.includes(gate)&&(!participant||q.before.includes(site));
      });
      contacts.push({at:c.at,level:c.level,gate,site,participant,shifted,
        transit:transit?.at??null,until:end?.at??null,judgment:c.judgment,
        memberFreed:!!end&&participant&&!data[end.at-1].projection.includes(site)});
    }
  }
  const paired=contacts.filter(a=>!a.participant&&a.shifted.length&&a.transit)
    .flatMap(a=>contacts.filter(b=>b.level===a.level&&b.at>a.at&&b.gate!==a.gate&&b.transit&&
      b.memberFreed&&(!a.until||a.until>b.until)).map(b=>[a.at,b.at]));
  assert(exchanges.length&&paired.length);
  const lessons=clauses([...base.map(t=>[t.proposition.kind,t.proposition.proposal]),
    ['embodiment','relation'],['substitution','resource']]);
  return {lessons,result:{input,withdrawal,exchanges,contacts,paired,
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
  console.log(result.hash,result.bytes,result.paired);
}
