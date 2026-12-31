// Active only on the ten disclosed development openings, under the
// public learner interface. The reference, the alternative, and both
// orders of precedence receive the command chosen and the whole return.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,digest,save,sum} from './harness.mjs';
import {play,firstChange} from './continuous-play.mjs';
import {cohort} from './coupling-comparison.mjs';
import {subset} from './condition-admissions.mjs';
export const knowledgeRelease='05b392677b66f299c371bc894c73d7855db88f35';
export const knowledgeSource='91f400a250f00204866f843f81dcdc8cbda2605d';
export const settings={revalidate:true,diverse:true,bindInquiry:true,reserve:true,
  carryProof:true,actionable:true,coalesce:true};
export const verify=root=>{
  const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8',windowsHide:true}).trim();
  assert.equal(git('rev-parse','HEAD'),knowledgeRelease);
  assert.equal(git('diff','--name-only',knowledgeSource,knowledgeRelease,'--','src/gsa/knowledge'),'');
  assert.equal(git('status','--porcelain'),'');
};
const modes=['reference','solo','vacant','prefer'];
function result(row,other){
  const first=other&&firstChange(other,row);
  const selected=row.decisions.flatMap((d,i)=>d.before.selected?[i+1]:[]);
  const origin=Boolean(row.decisions[0]?.before.selected);
  const turns=row.decisions.flatMap((d,i)=>i&&d.before.selected!==row.decisions[i-1].before.selected?[i+1]:[]);
  const intervened=row.decisions.filter(d=>d.before.selected&&d.credit).length;
  const situations=turns.map(at=>{
    const t=row.decisions[at-1];
    return {at,level:row.steps[at-1].level,command:row.steps[at-1].action,
      role:t.before.selected?'learner':'ordinary',source:t.commitment,
      credit:t.credit,end:row.proof.reached.find(n=>n>=at)};
  });
  for(const d of row.decisions)assert.equal(digest(d.before),d.commitment);
  return {opening:row.opening,hash:row.hash,proof:row.proof,won:row.won,steps:row.steps.length,
    state:row.state,finished:row.finished,stopped:row.stopped,cost:row.cost,cpuUs:row.cpuUs,
    origin,learner:selected.length,lastByLearner:intervened,turns:situations,
    ...first&&{first:{at:first.at,prior:first.prior,old:first.old,issued:first.issued}},
    ordinary:row.ordinary?.counts,challenger:row.challenger?.counts};
}
function checkInput(r,record){
  assert.equal(r.hash,record.hash);
  assert.equal(r.proof.count,record.steps);
  assert.equal(r.won,record.won);
}
export async function pair(root,codes=cohort){
  assert(codes.length&&codes.every(c=>cohort.includes(c)&&subset('development').includes(c)));
  assert.equal(codes.length,new Set(codes).size);
  root=resolve(root);verify(root);
  const {createLearner}=await import(pathToFileURL(join(root,'src/gsa/knowledge/atlas/learner.mjs')));
  const archive=['diagnostics','transfer'].flatMap(group=>{
    const doc=read(join(root,'docs/knowledge/atlas/AC9c-'+group+'.json.gz'));
    assert.equal(doc.protocol,'AC9c');assert.deepEqual(doc.policy,settings);
    return doc.rows;
  });
  assert.deepEqual(archive.map(r=>r.code).sort(),cohort.slice().sort());
  const records=[];
  for(const code of codes){
    const old=archive.find(x=>x.code===code);
    const base=await play(code,{mode:'reference'});
    const reader=()=>createLearner({...settings});
    const alone=await play(code,{mode:'solo',factory:reader});
    checkInput(base,old.ordinary);
    checkInput(alone,old.model);
    const row={code,reference:result(base),solo:result(alone,base)};
    for(const mode of ['vacant','prefer']){
      const r=await play(code,{mode,factory:reader});
      const direct=await play(code,{mode,factory:()=>createLearner({...settings,direct:true})});
      const witness=mode==='vacant'?base:alone;
      row[mode]=result(r,witness);
      row[mode].direct={hash:direct.hash,steps:direct.proof.count,
        identical:!firstChange(r,direct),cpuUs:direct.cpuUs};
      // If a second proposal is used only at abstention, its first
      // intervention cannot erase a prefix of the first contributor.
      const change=row[mode].first;
      if(change)assert.equal(change.at,witness.steps.length+1);
      assert(r.won>=witness.won);
    }
    records.push(row);
    console.log(code,...modes.map(k=>row[k].won),row.vacant.steps,row.prefer.steps);
  }
  verify(root);
  return {knowledgeRelease,knowledgeSource,settings,records};
}
export function merge(pieces){
  for(const item of pieces){
    assert.equal(item.knowledgeRelease,knowledgeRelease);
    assert.equal(item.knowledgeSource,knowledgeSource);
    assert.deepEqual(item.settings,settings);
  }
  const records=pieces.flatMap(p=>p.records).sort((a,b)=>a.code.localeCompare(b.code));
  assert.deepEqual(records.map(t=>t.code),cohort.slice().sort());
  for(const r of records)for(const k of modes){
    const s=r[k];
    assert.equal(s.opening,r.reference.opening);
    assert.equal(s.steps,s.proof.count);
    assert.equal(s.hash,s.proof.hash);
    assert.equal(s.won,s.proof.won);
    assert.equal(s.proof.code,r.code);
    assert.equal(s.proof.view,'native');
  }
  const total=Object.fromEntries(modes.map(k=>[k,{won:sum(records,t=>t[k].won),
    finished:records.filter(t=>t[k].finished).length,steps:sum(records,t=>t[k].steps),
    decisions:sum(records,t=>t[k].learner),credits:sum(records,t=>t[k].lastByLearner),
    turns:sum(records,t=>t[k].turns.length),novel:sum(records,t=>Math.max(0,t[k].won-Math.max(t.reference.won,t.solo.won))),
    direct:records.filter(t=>t[k].direct?.identical).length}]));
  const checked=sum(records,t=>sum(modes,k=>t[k].steps+(t[k].direct?.steps??0)));
  return {knowledgeRelease,knowledgeSource,settings,records,total,checked,
    scope:'Ten disclosed openings. Two isolated proposals and two orders of substitution. No intact pilot or external score.'};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dest,root,...cases]=process.argv.slice(2);
  const output=root==='merge'?merge(cases.map(read)):await pair(root,cases.length?cases:undefined);
  save(dest,output);
  if(output.total)console.log(output.total,output.checked);
}
