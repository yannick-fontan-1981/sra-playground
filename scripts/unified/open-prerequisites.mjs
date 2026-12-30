// The deliberately exposed development case is evaluated separately
// from the masked panel. Inspect it only after a native replay.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {digest,read,save,evidence} from './harness.mjs';
import {student} from './compare-sic-world.mjs';

export const actionOf=t=>t.point?[t.point.x,t.point.y].join(','):t.action;
export function contrast(row,receipt,checked){
  const {policy,hash,view,source,opening,steps,won,ms,cpuUs,fingerprint}=row;
  assert.equal(checked.runs.length,1);
  const [proof]=checked.runs;
  assert.equal(proof.hash,hash);assert.equal(proof.count,steps.length);
  assert.equal(proof.won,won);assert.equal(checked.executed,steps.length);
  assert.equal(digest(steps),hash);
  const q=receipt.unified.decisions.map(t=>t.modeling?.question?.precondition);
  assert.equal(q.length,steps.length);
  const levels=[...new Set(steps.map(t=>t.level))].map(level=>{
    const indices=steps.flatMap((s,i)=>s.level===level?[i]:[]);
    const guided=indices.filter(i=>q[i]),planned=guided.filter(i=>q[i].question==='reach');
    const first=planned[0];
    const investigations=guided.filter(i=>q[i].question==='acquire'&&q[i].visit!==q[i-1]?.visit)
      .map(i=>({after:i-indices[0],length:q[i].cost,commands:q[i].conditional,
        predicted:digest(q[i].witness),
        followed:digest(q[i].witness)===digest(steps.slice(i,i+q[i].cost).map(actionOf))}));
    const witness=first!=null?q[first].witness:undefined;
    const schedules=guided.filter(i=>q[i].question==='interleave'&&
      (q[i-1]?.question!=='interleave'||q[i-1].cost!==q[i].cost+1||
        digest(q[i-1].witness.slice(1))!==digest(q[i].witness))).map(i=>{
      const v=q[i],actual=steps.slice(i,indices.at(-1)+1).map(actionOf);
      let matches=0;
      for(const t of v.witness){if(t!==actual[matches])break;matches++}
      return {after:i-indices[0],periods:v.periods.map(t=>t[0]),length:v.cost,uses:v.uses.length,
        inputs:v.conditional,actualPrefix:matches,followed:v.cost===matches,full:v.cost===matches&&matches===actual.length,
        ...v.interest&&{interest:v.interest,positionConfirmed:q[i+v.cost]?.actor?.join(',')===v.interest},
        ...v.access!=null&&{access:v.access,relations:v.uses.filter(t=>t.changed).map(t=>({
          input:t.input,from:t.from,to:t.to,cause:t.cause,condition:t.condition,after:t.after,
          followed:t.after<matches,confirmed:q[i+t.after+1]?.actor?.join(',')===t.to
        }))},
        witness:digest(v.witness)};
    });
    const journeys=guided.filter(i=>q[i].question==='mobileSupport'&&q[i].after===0).map(i=>{
      const v=q[i],emitted=steps.slice(i,Math.min(i+v.cost,indices.at(-1)+1)).map(actionOf);
      const following=q[i+v.cost];
      return {after:i-indices[0],length:v.cost,witness:digest(v.witness),emitted:digest(emitted),
        full:digest(emitted)===digest(v.witness),positions:v.positions,changes:v.changes,
        ...following?.actor&&{positionConfirmed:following.actor.join(',')===v.site},
        following:following?.question};
    });
    const alignments=guided.filter(i=>q[i].question==='align').map(i=>({
      after:i-indices[0],stage:q[i].stage,physical:actionOf(steps[i]),actor:q[i].actor,
      predicted:q[i].forecast,length:q[i].cost,followed:digest(q[i].witness)===digest(steps.slice(i,i+q[i].cost).map(actionOf))}));
    const placements=guided.filter(i=>q[i].question==='place'&&q[i-1]?.question!=='place').map(i=>{
      const v=q[i],suffix=steps.slice(i,indices.at(-1)+1).map(actionOf);
      let count=0;
      for(const input of v.witness){if(suffix[count]!==input)break;count++}
      return {after:i-indices[0],preparation:v.preparation,total:v.cost,interest:v.interest,priorCenter:v.previous,
        uses:v.uses,conditional:v.conditional,matched:count,suffix:suffix.length,complete:count===suffix.length&&v.cost===count,
        predicted:digest(v.witness),actual:digest(suffix)};
    });
    const probes=guided.filter(i=>q[i].question==='contactEffect').map(i=>({
      after:i-indices[0],stage:q[i].stage,physical:actionOf(steps[i]),changed:steps[i].changed,
      actor:q[i].actor,prediction:q[i].forecast}));
    const revision=guided.map(i=>q[i].revision).find(Boolean);
    const proposals=guided.filter(i=>q[i].means);
    const attempts=proposals.filter(i=>q[i].means.after===0);
    const causes=attempts.map(i=>{
      const {proposal}=q[i].means;
      assert.equal(actionOf(steps[i]),proposal.input);
      const same=j=>q[j]?.means?.proposal.input===proposal.input&&q[j].means.proposal.from===proposal.from&&
        q[j].means.proposal.to===proposal.to;
      let since=i;
      while(since>indices[0]&&same(since-1))since--;
      const predicted=q[since].witness;
      let followed=0;
      for(const part of predicted){
        if(since+followed>indices.at(-1)||actionOf(steps[since+followed])!==part)break;
        followed++;
      }
      const arrival=q[i+1]?.actor;
      return {after:i-indices[0],proposedAfter:since-indices[0],preparation:i-since,
        predicted:predicted.length,followed,
        changed:steps[i].changed,specified:proposal.to!=null,
        ...proposal.to!=null&&arrival&&{nextDecisionConfirmsPosition:arrival.join(',')===proposal.to},
        digest:digest(predicted)};
    });
    const continuation=indices.filter(i=>i>=first).map(i=>actionOf(steps[i]));
    return {level,credit:level<=won,gestures:indices.length,budget:receipt.budgets[level-1],
      directed:guided.length,probes:guided.filter(i=>q[i].question==='probe').length,
      ...placements.length&&{placements},...alignments.length&&{alignments},...probes.length&&{experiments:probes},...revision&&{revision},...journeys.length&&{journeys},...schedules.length&&{schedules},...investigations.length&&{investigations},...causes.length&&{causes},planned:planned.length,changed:guided.filter(i=>q[i].initial!==q[i].selected).length,
      joint:planned.filter(i=>q[i].conditional).length,
      ...witness&&{firstPlan:{after:first-indices[0],length:witness.length,
        changes:q[first].conditional,witness:digest(witness),matchesEntireSuffix:digest(continuation)===digest(witness)}}};
  });
  assert(levels.every(t=>t.gestures<=t.budget));
  return {policy,hash,view,source,fingerprint,opening,won,levels,physical:proof.physical,
    steps:steps.length,cpuUs,ms,measures:receipt.unified.knowledge.factored.prerequisites,
    acquisitions:receipt.unified.knowledge.factored.acquisition,
    substitution:receipt.unified.knowledge.factored.substitution,
    temporal:receipt.unified.knowledge.factored.temporal,
    participation:receipt.unified.knowledge.factored.participation,
    instruments:receipt.unified.knowledge.factored.instruments,
    alignment:receipt.unified.knowledge.factored.alignment,
    placement:receipt.unified.knowledge.factored.placement,
    support:receipt.unified.knowledge.factored.projectedSupport,
    boundaries:receipt.unified.knowledge.factored.boundaries};
}
export function study(dir,definitions){
  const {code,opening}=read(evidence+'U423d-comparison.json');
  const records={};
  for(const [k,policy]of Object.entries(definitions)){
    const {row,receipt}=student(dir,code,policy);
    assert.equal(row.opening,opening);
    const checked=read(join(dir,'native',row.policy,'checked.json.gz'));
    records[k]=contrast(row,receipt,checked);
  }
  assert.equal(new Set(Object.values(records).map(r=>r.source)).size,1);
  assert.equal(new Set(Object.values(records).map(r=>r.fingerprint)).size,1);
  const {base,probe,apply,both}=records;
  const result={scope:'Autonomous deployment from the first public image with a fresh student, no teacher trajectory or action. Open development example excluded from new blind completions. Suffix equality compares physical inputs in native coordinates only.',code,records};
  if(base&&probe&&apply&&both)result.interaction=both.won-probe.won-apply.won+base.won;
  return result;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,out,...arms]=process.argv.slice(2);
  assert(arms.length);
  const result=study(dir,Object.fromEntries(arms.map(t=>t.split('='))));
  save(out,result);
  for(const [name,v]of Object.entries(result.records))console.log(name,v.won,v.steps,v.levels.map(x=>x.gestures));
  console.log('interaction',result.interaction);
}
