// HK1: instructor evidence, exclusively outside the decision process.
// Reuse sealed prospective questions and physical outcomes, including
// the auxiliary failures. An interpretation is never a teacher label.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,digest,check} from '../harness.mjs';
import {nativeDir,decisionSeal} from '../intact-seals.mjs';
import {openCode} from '../discovery-roster.mjs';
import {replay} from '../replay.mjs';
import {verdict} from '../historical-verdict.mjs';
import {asset as isolated} from './audit.mjs';

export const path='docs/unified/evidence/U852a-instructor.json.gz';
export const roster=['LS20','LS19','CATR'];
export function originals(root,selected=roster){
  const data=read('docs/unified/evidence/U722b-intact.json.gz');
  const dir=nativeDir(root);
  return selected.map(code=>{
    openCode(code);
    const r=data.run.records.find(t=>t.code===code);
    assert.deepEqual(decisionSeal(dir,r),data.seals.find(t=>t.code===code));
    const {receipt}=read(join(dir,code+'.json.gz'));
    return {code,questions:receipt.unified.decisions.map(d=>d.modeling?.question??null)};
  });
}
function claims(list){
  const facts=list.flatMap(t=>t.claims);
  const count=a=>({right:a.filter(t=>t.matched===true).length,
    wrong:a.filter(t=>t.matched===false).length,unknown:a.filter(t=>t.matched==null).length});
  return {purpose:count(facts.filter(t=>t.intended)),other:count(facts.filter(t=>!t.intended))};
}
export function auditSources(sources,selected=roster){
  assert.deepEqual(sources.map(t=>t.code),selected);
  const {refs,pairs}=verdict();
  const {seals}=read('docs/unified/evidence/U722b-intact.json.gz');
  const {rows}=read('docs/unified/evidence/U769a-sources.json.gz');
  const control=read(isolated).items;
  return sources.map(({code,questions})=>{
    openCode(code);
    const r=check(refs.get(code).r),old=seals.find(t=>t.code===code);
    const u=rows.find(t=>t.code===code);
    assert.equal(u.decisions,old.decisions);
    assert.equal(u.steps,r.hash);
    assert.equal(digest(questions),old.questions);
    const k=check(control.find(t=>t.origin.code===code).result);
    const forecasts=questions.map((q,i)=>{
      const claim=u.events[i];
      assert.equal(claim.relation,q?.relation);
      const step=r.steps[i];
      const f={at:i+1,level:step.level,after:step.after,relation:claim.relation,claim};
      if(q?.relation==='contributions'){
        const m=q.inference;
        assert.equal(m.law,q.relation);
        const after=r.steps[i+1]?.level===step.level?questions[i+1]?.inference:undefined;
        const projected=after?digest(m.projected)===digest(after.values):null;
        const remote=after?digest(m.projection)===digest(after.observed):null;
        f.comparison={projected,remote};
      }
      if(q?.relation==='transformation'){
        const c=q.calculation,stated=claim.claims.filter(t=>t.intended&&t.relation==='transformation');
        const next=r.steps[i+1]?.level===step.level?questions[i+1]?.calculation:undefined;
        const local=next&&digest(c.display)===digest(next.display);
        f.comparison={engaged:!!c.contact,specific:stated.some(t=>typeof t.expect==='string'),
          revised:local?next.before!==c.before:null,
          agreement:local&&c.expected.length?c.expected.includes(next.before):null,
          aligned:local?next.before===c.want:null};
      }
      return f;
    });
    const groups=[...new Set(forecasts.map(t=>t.relation))].map(relation=>{
      const events=forecasts.filter(t=>t.relation===relation);
      const measured=events.flatMap(e=>e.comparison?[e.comparison]:[]);
      const frequencies=Object.fromEntries([...new Set(measured.flatMap(Object.keys))].map(key=>
        [key,[true,false,null].map(x=>measured.filter(e=>e[key]===x).length)]));
      return {relation,n:events.length,first:events[0].at,...claims(events.map(t=>t.claim)),
        frequencies,withdrawal:pairs.find(t=>t.code===code&&t.relation===relation)??null};
    });
    return {code,h:{hash:r.hash,source:r.source,opening:r.opening,levels:r.levels,won:r.won,steps:r.steps.length},
      k:{hash:k.hash,seal:k.seal,won:k.won,steps:k.steps.length,lack:k.events.at(-1)?.proof.lack},
      groups,forecasts};
  });
}

export async function physical(selected=roster){
  const {refs}=verdict();
  const control=read(isolated).items;
  for(const code of selected){
    openCode(code);
    for(const r of [refs.get(code).r,control.find(t=>t.origin.code===code).result]){
      const p=await replay(r);
      assert.equal(p.hash,r.hash);
      assert.equal(p.count,r.steps.length);
      console.log(code,r.won,r.steps.length,r.hash);
    }
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const root=process.argv[2];
  const write=root&&root!=='--replay';
  if(write)assert(!existsSync(path));
  const sources=write?originals(root):read(path).sources;
  const dossier=auditSources(sources);
  if(write)save(path,{sources,dossier});
  assert.equal(digest(read(path).dossier),digest(dossier));
  if(root==='--replay')await physical();
  console.log(digest(dossier));
}
