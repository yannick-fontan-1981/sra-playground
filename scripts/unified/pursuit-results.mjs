// Post-hoc reconstruction from the dated public decision receipts. The
// previous route is checked against both the requested input and the
// realised trajectory. No access to the agent or its mutable memory.
import assert from 'node:assert/strict';
import {isDeepStrictEqual as same} from 'node:util';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {collect} from './factored-results.mjs';

const command=s=>s.point?[s.point.x,s.point.y]:s.action;
function checks(q,measured){
  const terms=q.hypotheses;
  const direct=terms.some(t=>t.projection);
  const answers=[];
  for(const [i,t]of terms.entries()){
    if(!(direct?t.projection:t.position))continue;
    const result=measured[i];
    assert.equal(result.id,t.id);
    const match=result.actual==null?null:same(result.actual,t.expect);
    assert.equal(result.matched,match);
    if(match===false)return [];
    if(match)answers.push({id:t.id,belief:t.appraisal?.expected??.5});
  }
  return answers;
}
function completion(route,steps,decisions,i){
  for(const [k,v]of route.entries()){
    const t=steps[i+k];
    if(!t)return 'abandoned';
    if(t.level!==steps[i].level)return 'early';
    if(!same(v,command(t)))return 'changed';
  }
  return decisions[i+route.length-1].outcome==='credit'?'credited':'insufficient';
}
export function investigate({code,hash,steps,won},decisions,policy){
  assert.equal(steps.length,decisions.length);
  const noProof=policy.includes('trackproof'),noHistory=policy.includes('trackcredit');
  const events=[],ends=[],history=new Map();
  let hold,block=0,excluded=0;
  for(const [i,d]of decisions.entries()){
    const step=steps[i],q=d.modeling?.question,level=step.level;
    const prior=hold;
    hold=undefined;
    if(d.outcome==='credit')block++;
    if(!q?.steps?.length){
      assert(!q?.progress);
      continue;
    }
    const path=q.steps,op=command(step);
    assert.deepEqual(path[0],op);
    const current=prior&&same(prior.tail,path);
    const earlier=current?prior.from:i;
    const family=decisions[earlier].modeling.question.relation;
    const learned=history.get(family);
    if(current){
      assert.equal(level,steps[i-1].level);
      assert.equal(d.source,decisions[i-1].after);
      assert.deepEqual(steps.slice(earlier,i).map(command).concat(path),decisions[earlier].modeling.question.steps);
    }
    if(q.progress){
      const {ref,first,kept,support,alternative,score,probes}=q.progress;
      assert(current);
      assert.equal(family,q.progress.family);
      assert.equal(ref,decisions[i-1].source);
      assert.equal(first,decisions[earlier].source);
      assert.equal(kept,i-earlier);
      assert.deepEqual(probes,prior.probes);
      assert.deepEqual(q.progress.learned,learned);
      assert(noHistory||learned.yes>learned.no);
      const ratio=noHistory?1:learned.yes/(learned.yes+learned.no);
      const belief=prior.probes.length?Math.min(...prior.probes.map(t=>t.belief)):.5;
      assert.equal(support,Math.log1p(kept)*ratio*(policy.includes('trackestimate')?1:belief));
      assert(score>=-.8&&support>0&&Number.isFinite(support));
      assert(alternative.score>=score&&Number.isFinite(alternative.score));
      events.push({i,level,family,relation:q.relation,length:path.length,kept,belief,support,
        gap:alternative.score-score,alternative:alternative.relation,other:!same(op,alternative.command),
        modality:Array.isArray(op)?'point':'key',delivery:completion(path,steps,decisions,i)});
    }
    if(path.length===1&&current){
      const credit=d.outcome==='credit';
      history.set(family,{yes:(learned?.yes??0)+Number(credit),no:(learned?.no??0)+Number(!credit),ref:d.source});
      ends.push({i,earlier,level,family,credit});
    }
    if(d.outcome==='credit'||path.length===1)continue;
    const probes=checks(q,d.modelReceipt.observed);
    if(probes.length||noProof)hold={from:earlier,tail:path.slice(1),probes};
    else excluded++;
  }
  assert.equal(block,won);
  return {code,hash,won,events,ends,excluded};
}
export function summarize(rows){
  const events=rows.flatMap(r=>r.events);
  const ends=rows.flatMap(r=>r.ends);
  const selected=rows.filter(r=>r.events.length);
  const changed=selected.filter(r=>r.events.some(t=>t.other));
  const frequencies=key=>Object.fromEntries(Object.entries(Object.groupBy(events,t=>t[key])).map(([k,v])=>[k,v.length]));
  return {selected:selected.map(r=>r.code),count:events.length,alternatives:events.filter(t=>t.other).length,
    withAlternatives:changed.map(r=>r.code),verified:ends.length,arrived:ends.filter(t=>t.credit).length,
    excluded:rows.reduce((n,r)=>n+r.excluded,0),families:frequencies('family'),modality:frequencies('modality'),
    delivery:frequencies('delivery')};
}
function analyze(folder){
  const {manifest,proof,rows}=collect(folder);
  const checked=rows.map(row=>investigate(row,read(join(folder,row.code+'.json.gz')).receipt.unified.decisions,manifest.policy));
  return {manifest,proof,rows:checked,summary:summarize(checked),hash:digest(checked)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [path,...dirs]=process.argv.slice(2),show=dirs[0]==='--show';
  const runs=show?read(path):dirs.map(analyze);
  for(const r of runs){
    assert.equal(digest(r.rows),r.hash);
    assert.deepEqual(summarize(r.rows),r.summary);
    console.log(r.manifest.policy,r.summary);
  }
  if(!show)save(path,runs);
}
