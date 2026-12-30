// The demonstration supplies the repeated action. Predictions of motion
// and observation are determined before evaluating the next frame.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {digest,save,read,evidence,sum} from './harness.mjs';
import {scan,displacements,sameCommand,key,at} from '../../src/gsa/factors/scene.mjs';
import {movedFootprint} from '../../src/gsa/factors/indirect-move.mjs';
import {patches} from '../../src/gsa/factors/projected-witnesses.mjs';
import {requirements,verifyRequirements} from '../../src/gsa/factors/witness-conditions.mjs';

const command=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const pixels=t=>t.mask.map(([x,y])=>[t.x+x,t.y+y]);
const measure=scene=>id=>{const [x,y]=id.split(',').map(Number);return scene.rows[y]?.[x]};
const expected=(part,scene)=>pixels(part).every(([x,y])=>scene.rows[y]?.[x]===part.color);
const truth=(proof,scene)=>verifyRequirements(proof,measure(scene));
const label=x=>x.reason??x.status;
const compile=(targets,memory,mode)=>requirements(patches(targets),memory,mode);
export function projections(before,now){
  const fixed=new Set(before.objects.map(t=>t.signature)),candidates=[];
  const {pairs}=displacements(before,now);
  let outside=0,empty=0,stationary=0;
  for(const {now:object,d}of pairs){
    const mover=movedFootprint(object,at(object.p,d));
    const landing=pixels(mover).map(p=>now.label(p));
    if(landing.some(x=>!x)){outside++;continue}
    const supports=[...new Set(landing.filter(t=>t!==object&&t.bounded&&fixed.has(t.signature)))];
    if(!supports.length){empty++;continue}
    const still=[object,...supports],targets=[mover,...supports];
    if(expected(mover,now))stationary++;
    const plan=compile(targets);
    assert(plan.summary.overlaps>0);
    candidates.push({object,d,mover,supports,plan,background:compile([...supports,mover],{},'fixed'),
      foreground:compile(targets,{},'fixed'),strict:compile(targets,{},'strict'),still:compile(still)});
  }
  return {candidates,outside,empty,stationary,motions:pairs.length};
}
function assess({object,d,mover,supports,plan,background,foreground,strict,still},next){
  const v=truth(plan,next);
  const outcome={displacement:d,subjects:supports.length+1,planned:plan.summary,recognized:
    next.objects.some(t=>t.kind===object.kind&&key(t.p)===key(mover.p)),
    allPixels:expected(mover,next),still:truth(still,next).status==='compatible',
    any:plan.queries.every(t=>t.claims.some(c=>c.value===measure(next)(t.id))),
    fixedFront:label(truth(foreground,next)),fixedBack:label(truth(background,next)),
    strict:label(truth(strict,next)),inferred:label(v)};
  if(v.status!=='compatible')return {outcome};
  const hidden=v.skipped.get(0),covered=v.covered-hidden;
  Object.assign(outcome,{hidden,covered,material:v.covered});
  const further=movedFootprint(mover,at(mover.p,d));
  const targets=[further,...supports];
  const follow=compile(targets,v.next,'keep'),open=compile(targets,v.next,'infer');
  return {outcome,follow,open};
}
function inspectContinuation(item,future){
  const {outcome,follow,open}=item;
  const v=truth(follow,future),u=truth(open,future);
  const details={inferred:label(u),remembered:label(v),predicted:follow.summary.predicted};
  if(v.status==='compatible')Object.assign(details,{confirmed:v.confirmed,continued:v.continued,
    revealed:v.revealed,new:v.created});
  outcome.next=details;
}
export function extract(steps){
  const rows=[],entries={repeats:0,credit:0,missing:0,motions:0,outside:0,empty:0,stationary:0};
  let last;
  const get=i=>{
    if(!steps[i])return;
    if(last?.i===i)return last.s;
    last={i,s:scan(steps[i].view)};return last.s;
  };
  for(let i=0;i+1<steps.length;i++){
    const a=steps[i],b=steps[i+1],c=steps[i+2];
    if(a.credit||!Number.isInteger(a.action)||!sameCommand(command(a),command(b)))continue;
    entries.repeats++;
    const prediction=projections(get(i),get(i+1));
    if(b.credit){entries.credit++;continue}
    if(!c){entries.missing++;continue}
    for(const k of ['motions','outside','empty','stationary'])entries[k]+=prediction[k];
    const after=get(i+2);
    for(const candidate of prediction.candidates){
      const item=assess(candidate,after),r=item.outcome;
      const trace={i,...r};
      if(item.follow){
        const visible=candidate.supports.filter(t=>!expected(t,after));
        trace.hiddenShapes=visible.length;
        const later=steps[i+3];
        trace.follow=c.credit?'credit':!later?'missing':!Number.isInteger(c.action)?'return':
          sameCommand(command(a),command(c))?'repeat':'other';
        if(later&&!c.credit&&Number.isInteger(c.action)){
          const subsequent=get(i+3);
          if(trace.follow==='repeat')inspectContinuation(item,subsequent);
          trace.restored=visible.filter(t=>expected(t,subsequent)).length;
          if(item.outcome.next)trace.next=item.outcome.next;
        }
      }
      rows.push(trace);
    }
  }
  assert.equal(entries.motions-entries.empty-entries.outside,rows.length);
  return {entries,rows};
}
const count=(a,f)=>a.filter(f).length;
const distribution=(a,f)=>Object.fromEntries([...Map.groupBy(a,f)].map(([k,v])=>[k,v.length]));
export function summarize(records){
  const t=records.flatMap(r=>r.rows);
  const accepted=t.filter(x=>x.inferred==='compatible');
  const worldCount=f=>records.filter(r=>r.rows.some(f)).length;
  const next=accepted.flatMap(x=>x.next?[x.next]:[]);
  const observed=accepted.filter(x=>x.restored!==undefined);
  const fields=Object.keys(records[0].entries);
  const controls=Object.fromEntries(['strict','fixedFront','fixedBack','inferred'].map(k=>[k,distribution(t,x=>x[k])]));
  return {entries:Object.fromEntries(fields.map(k=>[k,sum(records,t=>t.entries[k])])),cases:t.length,
    worlds:worldCount(()=>true),controls,any:count(t,x=>x.any),allPixels:count(t,x=>x.allPixels),
    recognized:count(t,x=>x.recognized),accepted:accepted.length,compatible:worldCount(x=>x.inferred==='compatible'),
    still:count(accepted,x=>x.still),hidden:count(accepted,x=>x.hidden>0),covered:count(accepted,x=>x.covered>0),
    extra:count(accepted,x=>x.fixedFront!=='compatible'&&x.fixedBack!=='compatible'),
    neither:count(accepted,x=>!x.recognized),unwitnessedMotion:count(accepted,x=>!x.allPixels),
    follow:distribution(accepted,x=>x.follow),hiddenShapes:sum(observed,x=>x.hiddenShapes),
    restored:sum(observed,x=>x.restored),subsequent:next.length,
    next:distribution(next,x=>x.remembered),open:distribution(next,x=>x.inferred),
    predicted:count(next,x=>x.predicted>0),confirmed:count(next,x=>x.confirmed>0),
    resumed:count(next,x=>x.revealed>0),fully:count(next,x=>x.revealed>0&&!x.continued)};
}
export function main(path){
  const s=read(evidence+'U511b-streams.json.gz');
  assert.equal(digest(s.data),s.summary.proof);
  const records=s.data.map(({code,source})=>{
    const d=read(join(path,code+'.json.gz'));
    assert.equal(d.hash,source);assert.equal(digest(d.examples),d.digest);
    return {code,source,...extract(d.examples)};
  });
  const summary={parent:s.summary.proof,proof:digest(records),
    protocol:digest(read(evidence+'U540a-protocol.json')),...summarize(records)};
  assert.equal(summary.entries.repeats,3925);
  if(process.argv.includes('--save')){
    save(evidence+'U540b-appearances.json',summary);
    save(evidence+'U540b-appearances.json.gz',{summary,records});
  }
  console.log(summary);
}
if(import.meta.main)main(process.argv[2]);
