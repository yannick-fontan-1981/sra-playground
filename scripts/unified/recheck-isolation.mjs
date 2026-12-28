// Compare historical deposits with fresh runs after separating feature
// gates. Store compact receipts only for identical decisions. Retain
// the exact changed pairs for direct inspection.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {series,pack,evaluate} from './success-paired.mjs';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
const tags=['U211u','U211w','U212p','U212t','U213b','U213c','U213n','U213u'];
const loc=evidence+'U215b-recheck.json.gz';
export function compare(tag,data){
  const initial=read(evidence+tag+'-paired.json.gz');
  const original=read(evidence+tag+'-paired.json');
  assert.equal(digest(initial),original.chain);
  const [policy,cut,group]=series[tag];
  const {source,gestures,finishes,credits,tests,chain}=evaluate(data,original.policies,group);
  const checks=data.map(({row,proof,memory,decisions})=>{
    const {code,view,policy:edition}=row;
    const older=initial.find(t=>t.row.code===code&&t.row.view===view&&t.row.policy===edition);
    assert(older&&older.memory===memory&&older.row.opening===row.opening);
    const same=older.row.hash===row.hash,identical=older.row.audit===row.audit;
    const physical=older.proof.physical===proof.physical;
    const per=identical?[]:decisions.flatMap((d,i)=>!older.decisions[i]||digest(d)!==digest(older.decisions[i])?[i]:[]);
    return {code,view,edition,same,identical,physical,changed:per.length,proof,
      previous:older.row.won,current:row.won,after:row.audit,before:older.row.audit};
  });
  const full=configuration(policy),trial=configuration(policy+'without'+cut);
  const affected=Object.keys(full).filter(k=>digest(full[k]??null)!==digest(trial[k]??null));
  return {tag,source,chain,tests,gestures,finishes,credits,checks,affected};
}
export function recheck(path){
  const before=path?undefined:read(loc);
  const scores=tags.map((tag,i)=>{
    const [policy,cut,group]=series[tag];
    const a='counted-'+policy;
    if(path){
      const data=pack(join(path,'U215b-'+tag),[a+'without'+cut,a],group);
      const original=read(evidence+tag+'-paired.json.gz');
      for(const t of data){
        const old=original.find(u=>u.row.code===t.row.code&&u.row.view===t.row.view&&u.row.policy===t.row.policy);
        assert(old&&t.row.audit===digest(t.decisions));
        if(old.row.audit===t.row.audit)delete t.decisions;
        if(old.row.hash===t.row.hash)delete t.row.steps;
      }
      return data;
    }
    const original=read(evidence+tag+'-paired.json.gz');
    const data=before[i].map(t=>{
      const old=original.find(u=>u.row.code===t.row.code&&u.row.view===t.row.view&&u.row.policy===t.row.policy);
      return {...t,row:{...t.row,steps:t.row.steps??old.row.steps},decisions:t.decisions??old.decisions};
    });
    return compare(tag,data);
  });
  if(path){save(loc,scores);return recheck()}
  const checks=scores.flatMap(t=>t.checks);
  return {source:scores[0].source,series:scores.map(t=>t.tag),
    controls:scores.map(t=>[t.tag,t.affected]),games:new Set(checks.map(t=>t.code)).size,
    runs:checks.length,identical:checks.filter(t=>t.identical).length,
    same:checks.filter(t=>t.same).length,physical:checks.filter(t=>t.physical).length,
    regressions:checks.filter(t=>t.previous>t.current).length,
    wins:sum(scores,t=>t.finishes),levels:sum(scores,t=>t.credits),gestures:sum(scores,t=>t.gestures)};
}
if(import.meta.main)console.log(recheck(process.argv[2]));
