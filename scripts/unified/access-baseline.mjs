// Public development only. Measure the two interpretations before connecting
// them. A proposed plan, a prediction, and a receipt are three different units.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from './harness.mjs';
import {cohort} from './coupling-comparison.mjs';
import {play,referenceReader} from './continuous-play.mjs';
import {studies} from './isolated-roles.mjs';
import {CoupledOperations} from '../../src/gsa/factors/role-ensemble.mjs';
import {agrees} from '../../src/gsa/factors/public-learner.mjs';
import {pilot,transfer} from '../knowledge/atlas/openings.mjs';
import {policy} from '../knowledge/atlas/partnership.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';

export const commonPlaces=Object.freeze([...pilot,...transfer].sort());
assert.deepEqual(commonPlaces,cohort);
export const settings=Object.freeze({...policy,exportPlan:true,exportEvidence:true});
export function archive(){
  const rows=['pilot','transfer'].flatMap(group=>read('docs/knowledge/atlas/AC11a-'+group+'.json.gz').rows);
  assert.deepEqual(rows.map(r=>r.code).sort(),commonPlaces);
  return new Map(rows.map(t=>[t.code,t]));
}
// Equality includes the final abstention, both one-step projections, the
// commitment to the actual command (possibly from a third party), updates,
// resource accounts and any continuation. Strip only named passive fields.
export function sealed(row,omit=[]){
  const hash=x=>omit.length?digest(JSON.parse(JSON.stringify(x,(k,v)=>omit.includes(k)?undefined:v))):digest(x);
  const choices=row.decisions.map(({before,credit,replyA,replyB})=>
    hash({before,credit,replyA,replyB}));
  return {opening:row.opening,won:row.won,cost:row.cost,hash:row.hash,stopped:row.stopped,
    receipts:choices,closing:hash({terminal:row.terminal}),replay:row.proof.count};
}
function inventory(row){
  const counts={onlyHid:0,onlyAtlas:0,both:0,different:0,layered:0,expressedGoal:0,
    states:0,alternatives:0,unresolved:0,connected:0,reduced:0,uncertain:0,acquiredLinks:0,
    resumed:0,adjusted:0,hidQuestion:0,committed:0};
  for(const {before:{ordinary,candidate,q,w},replyA:a} of row.decisions){
    if(ordinary&&candidate){
      counts.both++;
      if(!agrees(ordinary.command,candidate.command))counts.different++;
    }else counts[candidate?'onlyAtlas':'onlyHid']++;
    if(w?.condition)counts.hidQuestion++;
    if(q?.evidence)counts.committed++;
    if(a?.left<a?.prior)counts.reduced++;
    if(a?.revealed)counts.acquiredLinks+=a.revealed;
    if(a?.continued)counts.resumed++;
    if(a?.recheck?.keep)counts.adjusted++;
    if(!candidate)continue;
    const e=candidate.proof.evidence;
    assert(e?.prior);
    if(e.surface==='overlaid-supports')counts.layered++;
    if(e.scope?.goal)counts.expressedGoal++;
    if(e.scope?.states?.length)counts.states++;
    const xs=e.alternatives.filter(a=>a.live);
    counts.alternatives+=xs.length;
    if(xs.length>1)counts.uncertain++;
    if(e.premises.probes?.length)counts.unresolved++;
    if(e.premises.probes?.some(t=>t.receivers.length))counts.connected++;
  }
  assert.equal(counts.both+counts.onlyAtlas+counts.onlyHid,row.steps.length);
  return counts;
}
function observeHid(t){
  const base=new CoupledOperations(undefined,{...studies.staging.ordinary});
  const reader=referenceReader(studies.staging.ordinary,base);
  return {...reader,consider(input){
    const result=reader.consider(input);
    t.opportunities++;
    const m=base.model;
    if(!m){t.noModel++;return result}
    if(m.g.conditions.some(c=>c.linked.length))t.linked++;
    if(m.g.conditions.some(c=>c.plates.length&&!c.linked.length))t.unknownTarget++;
    if(!result)t.silent++;
    else{
      t.offered++;
      if(base.plan?.path.length>1)t.suffix++;
      if(base.plan?.intent==='establish'||base.plan?.intent==='reveal')t.inquiry++;
    }
    return result;
  }};
}
export async function profile(code,mode){
  assert(commonPlaces.includes(code));
  assert(['reference','solo','observe','vacant'].includes(mode));
  const t={opportunities:0,noModel:0,linked:0,unknownTarget:0,silent:0,offered:0,suffix:0,inquiry:0};
  const row=await play(code,{mode,factory:()=>createLearner(settings),incumbent:()=>observeHid(t)});
  assert.equal(t.opportunities,t.noModel+t.silent+t.offered);
  const r=sealed(row);
  return {...r,code,mode,counters:inventory(row),hid:t,elapsedMs:row.elapsedMs,cpuUs:row.cpuUs};
}
export async function investigate(){
  const ref=archive(),rows=[];
  for(const mode of ['reference','solo','observe','vacant']){
    for(const code of commonPlaces){
      const r=await profile(code,mode);
      const old=ref.get(code);
      assert.equal(r.opening,old.opening);
      if(mode!=='vacant'){
        const a=mode==='solo'?old.model:old.ordinary;
        assert.equal(r.hash,a.hash);
        assert.equal(r.won,a.won);
        assert.deepEqual(r.cost,a.cost);
      }
      rows.push(r);
      console.log(mode,code,r.won,r.replay,r.counters.different);
    }
  }
  return {version:1,rows};
}
export function totals(rows){
  const add=k=>Object.fromEntries(Object.keys(rows[0][k]).map(key=>[key,sum(rows,r=>r[k][key])]));
  return {levels:sum(rows,r=>r.won),commands:sum(rows,r=>r.replay),hid:add('hid'),counters:add('counters')};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const report=await investigate();
  if(process.argv[2])save(process.argv[2],report);
  for(const mode of new Set(report.rows.map(r=>r.mode)))console.log(mode,totals(report.rows.filter(r=>r.mode===mode)));
}
