// Examiner only. Reproduce contact relations from the public prefixes of
// K U749. A lost cue is neither a collision nor a permanent wall.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from './harness.mjs';
import {asset} from './role-recall-verdict.mjs';
import {policies} from './role-recall.mjs';
import {detached} from './detached-model.mjs';
import {playback} from './coexistence.mjs';
import {openCode} from './discovery-roster.mjs';

export const baseline='docs/unified/evidence/U751a-window.json.gz';
function contact(k){
  const book=k.snapshot();
  return book.items.find(t=>t.kind==='assertion'&&t.value.relation==='contact')?.value.domain;
}
export function checkSuffix(x,last,now){
  const tail=last?.proof.project?.legs?.slice(1);
  if(!last?.review?.continued||!tail?.length||!x)return;
  const first=tail[0],previous=last.proof.project.legs[0];
  const geometric=x.links[x.at].includes(first);
  const announced=x.open.includes(first);
  const changed=now.command?.p?.join(',')!==x.places[first].join(',');
  const winner=now.project?.legs??[];
  const cause=x.at!==previous?'unexpected-location':!geometric?'not-linked':
    !announced?'not-announced':tail.length>now.remaining?'no-time':
    changed?'replaced':digest(winner)===digest(tail)?'continued':'reconstructed';
  return {cause,changed,first,previous,at:x.at,geometric,announced,
    desired:x.places[first],next:now.command?.p??null,tail:tail.length,visible:x.open,
    returned:winner.includes(first),firstReturn:winner.indexOf(first)+1,
    seenAgain:winner.indexOf(first)>0&&winner[winner.indexOf(first)-1]===x.at};
}

export async function trace(r,settings,createCommon){
  openCode(r.code);
  const k=createCommon(settings),reasons=[],inquiry=[];
  let i=0,last;
  const reader={...k,consider(x){
    const v=k.consider(x),p=k.trace().proof;
    assert.equal(digest(p),digest(r.events[i].proof));
    const relation=contact(k),check=checkSuffix(relation,last,p);
    if(check){
      reasons.push({command:i+1,...check});
      if(check.cause==='not-announced'){
        inquiry.push({command:i+1,remaining:x.remaining,relation,view:digest(x),proof:digest(p),
          considered:p.candidates,anticipated:p.project?.legs??[]});
      }
    }
    i++;
    return v;
  },receive(x){
    const review=k.receive(x);
    last=k.trace();
    assert.equal(digest(review),digest(r.events[i-1].review));
    return review;
  },boundary(x){last=undefined;k.boundary(x)}};
  const proof=await playback(r,reader);
  assert.deepEqual(proof,r.proof);
  assert.equal(i,r.events.length);
  return {code:r.code,commands:r.steps.length,proof,reasons,inquiry};
}

export function summary(rows){
  const a=rows.flatMap(t=>t.reasons);
  const counts=Object.fromEntries([...Map.groupBy(a,t=>t.cause)].map(([k,z])=>[k,z.length]));
  const gap=a.filter(t=>t.cause==='not-announced');
  return {paths:rows.length,gestures:sum(rows,t=>t.commands),checks:a.length,counts,
    admissions:rows.filter(t=>t.inquiry.length).map(t=>t.code),
    reappear:gap.filter(t=>t.returned).length,unchangedContext:gap.filter(t=>t.seenAgain).length};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out]=process.argv.slice(2);
  const old=read(asset).items.filter(t=>t.arm==='model'&&t.result.events.some(e=>e.proof.project?.legs));
  if(out){
    const {createCommon,receipt}=await detached('episode');
    assert(!existsSync(out));
    const paths=[];
    for(const {result:r}of old){
      assert.equal(r.linkage,digest(receipt));
      paths.push(await trace(r,policies.model,createCommon));
    }
    save(out,{paths,stats:summary(paths)});
  }
  const {paths,stats}=read(out??baseline);
  assert.deepEqual(paths.map(t=>t.code),old.map(t=>t.origin.code));
  assert.deepEqual(stats,summary(paths));
  for(const [i,t]of paths.entries()){
    const row=old[i].result;
    assert.deepEqual(t.proof,row.proof);
    for(const q of t.inquiry){
      const event=row.events[q.command-1],prior=row.events[q.command-2];
      assert.equal(q.proof,digest(event.proof));
      const reason=checkSuffix(q.relation,prior,event.proof);
      assert.deepEqual({command:q.command,...reason},t.reasons.find(v=>v.command===q.command));
    }
  }
  console.log(JSON.stringify(stats));
}
