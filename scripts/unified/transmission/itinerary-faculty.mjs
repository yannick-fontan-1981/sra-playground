// Examiner only. Test whether a shared historical name actually denotes
// one problem. Retain the proposed effects before any new intervention.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save,sum} from '../harness.mjs';
import {replay} from '../replay.mjs';
import {verdict} from '../historical-verdict.mjs';
import {originals,auditSources} from './faculty.mjs';

export const roster=['MEMO','REWI','SEQN','THER'];
export const path='docs/unified/evidence/U869a-itineraries.json.gz';
const expected=new Set(['antecedent','exemplar','sharedPrefix','marginals']);
export function inventory(sources){
  const dossier=auditSources(sources,roster);
  for(const [i,r]of sources.entries()){
    const t=dossier[i];
    const laws=[...new Set(r.questions.map(x=>x?.course?.law))];
    assert.equal(laws.length,1);
    const [law]=laws;
    assert(expected.has(law));
    const all=t.forecasts.map((s,j)=>{
      const c=r.questions[j].course;
      const q={at:j+1,level:s.level,law};
      if(c.law==='antecedent')return {...q,available:c.evidence?.length,
        experiment:c.experiment,memory:c.reentry?.reuse,study:c.episode?.study?.phase};
      if(c.law==='exemplar')return {...q,mode:c.mode,restoration:c.prediction?.restores??null,
        appearances:c.seen??null,recovery:c.original?.restored??null};
      if(c.law==='sharedPrefix')return {...q,chains:c.places.length,
        active:c.from,after:c.to,lost:c.effect.erased,secured:c.effect.secured,
        alternatives:c.competition.moves.length,overlap:c.dispatch.overlap.saved};
      assert.equal(c.law,'marginals');
      assert.equal(sum(c.x,v=>v),sum(c.y,v=>v));
      return {...q,dimensions:[c.x.length,c.y.length],total:sum(c.x,v=>v),paths:c.chains,
        points:c.sites.length,ordered:c.assembly?.orderMatters??null,
        common:c.exclusive?.priority?.separates??[],change:c.flow?.added?.length??null};
    });
    t.underlying={law,all};
  }
  assert.equal(new Set(dossier.map(t=>t.underlying.law)).size,expected.size);
  return dossier;
}

export async function stableEvidence(dossier,sources){
  const {refs}=verdict(),rows=[];
  for(const [i,t]of dossier.entries()){
    const r=refs.get(t.code).r,events=[];
    const proof=await replay(r,(before,after,j)=>{
      const c=sources[i].questions[j].course;
      const pixels=before.frame.reduce((n,l,y)=>n+l.filter((v,x)=>v!==after.frame[y][x]).length,0);
      const credit=after.levelsCompleted>before.levelsCompleted;
      const sameMenu=digest(after.availableActionIds)===digest(before.availableActionIds);
      const e={at:j+1,level:before.level,credit,pixels,sameMenu};
      if(!credit&&c.law==='marginals'){
        const seen=c.sites.map(([x,y])=>before.frame[y][x]!==after.frame[y][x]);
        Object.assign(e,{targets:seen.length,changed:seen.filter(Boolean).length});
      }
      events.push(e);
    });
    assert.equal(proof.hash,t.h.hash);
    assert.equal(proof.count,t.h.steps);
    rows.push({code:t.code,hash:proof.hash,events});
  }
  return rows;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const root=process.argv[2],create=root&&root!=='--replay';
  if(create)assert(!existsSync(path));
  const sources=create?originals(root,roster):read(path).sources;
  const dossier=inventory(sources);
  const measured=root?await stableEvidence(dossier,sources):read(path).measured;
  if(create)save(path,{sources,dossier,measured});
  const data=read(path);
  assert.equal(digest({sources,dossier,measured}),digest(data));
  console.log(digest(data));
  for(const [i,t]of dossier.entries()){
    const ev=measured[i].events;
    console.log(t.code,t.underlying.law,t.h.steps,t.k.won,
      t.groups.find(x=>x.relation==='itinerary').withdrawal.lost,
      ev.filter(x=>!x.pixels).length,ev.filter(x=>x.targets&&x.changed===x.targets).length);
  }
}
