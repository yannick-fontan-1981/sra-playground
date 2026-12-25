// A blind contact forecast is stored with the decision. Only the receipt
// verifier can reopen a game. The student cannot request another replay.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {sum,digest,read,save} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {replay} from './replay.mjs';
import {audits} from './public-audits.mjs';
import {mentors} from './distill-records.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan,locus} from '../../src/gsa/factors/scene.mjs';
import {Contacts,changed} from '../../src/gsa/factors/comparisons.mjs';
import {contactFor} from './teach-comparisons.mjs';

const group=new Set(mentors.map(m=>m.code));
const blank=()=>({tested:0,positive:0,approved:0,loss:0});
export function accuracy(events){
  const scores={raw:blank(),structural:blank(),both:blank()};
  for(const t of events){
    if(t.outcome==null)continue;
    for(const key of Object.keys(scores)){
      const p=t[key];
      if(p==null)continue;
      assert(p>=0&&p<=1);
      const x=scores[key];
      x.tested++;x.positive+=+t.outcome;
      x.approved+=Number((p>.5)===t.outcome);
      x.loss+=(Number(t.outcome)-p)**2;
    }
  }
  for(const x of Object.values(scores))x.loss=Number(x.loss.toFixed(6));
  return scores;
}
export function summary(rows){
  const events=rows.flatMap(t=>t.events);
  const outside=rows.filter(t=>!group.has(t.code)).flatMap(t=>t.events);
  return {received:events.length,worlds:rows.filter(t=>t.events.length).length,
    replayed:sum(rows,t=>t.replayed),eligible:events.filter(t=>t.probe).length,revised:events.filter(t=>t.revised).length,
    changedUnit:events.filter(t=>t.u!==1).length,indecisive:events.filter(t=>t.outcome==null).length,
    all:accuracy(events),outside:accuracy(outside),probes:accuracy(events.filter(t=>t.probe)),altered:accuracy(events.filter(t=>t.revised))};
}
export async function verify(row,decisions,options,visit=replay){
  const {code,hash,won}=row,events=[];
  const entry={code,hash,won,events,replayed:0};
  assert.equal(decisions.length,row.steps.length);
  if(!options.contacts||row.steps.every(x=>x.action!==6)){
    assert(!decisions.some(t=>t.modeling?.question?.contact));
    return entry;
  }
  const model=new Contacts(contactFor(code,options.absoluteScale),options);
  const result=await visit(row,(before,after,i,x)=>{
    const d=decisions[i],question=d.modeling?.question,q=question?.contact;
    if(x.action!==6){assert(!q);return}
    const s=scan(before.frame),t=locus(s,[x.point.x,x.point.y]);
    if(!t){assert(!q);return}
    assert(q,'missing contact '+code+' '+i);
    const {id,probe,comparison,...estimate}=q;
    if(comparison){
      assert(probe&&!options.allowConflict);
      const {source,baseline,loss,gain,increase}=comparison;
      const initial=s.all[source];
      assert(initial&&initial!==t);
      assert.deepEqual(model.table(s).get(initial),baseline);
      const keys=['raw','structural'].filter(k=>estimate[k]);
      for(const k of keys)assert(estimate[k].probability>.5&&baseline[k].probability<.5);
      assert.equal(gain,Math.min(...keys.map(k=>estimate[k].probability-baseline[k].probability)));
      assert(increase>loss&&loss>=0);
      assert.equal(increase,gain*.14);
      assert.equal(question.margin,increase-loss);
    }
    assert.deepEqual(estimate,model.table(s).get(t),code+' '+i);
    if(probe){
      assert(!options.observationOnly);
      assert.equal(question.relation,'responseTo');
    }
    const h=question.hypotheses.find(t=>t.id===id);
    assert.equal(h.relation,'contactEffect');
    assert.equal(h.subject,'o'+t.i);
    assert.equal(h.expect,estimate.probability>.5);
    const z=d.modelReceipt.observed.find(t=>t.id===id);
    const credit=after.levelsCompleted>before.levelsCompleted;
    const outcome=credit?null:changed(t,scan(after.frame));
    assert.equal(z.actual,outcome);
    assert.equal(z.matched,credit?null:h.expect===outcome);
    events.push({i,probe,revised:!!comparison,u:q.u,raw:q.raw?.probability??null,structural:q.structural?.probability??null,
      both:q.probability,outcome});
  });
  entry.replayed=result.count;
  return entry;
}
export async function inspect(folder,visit=replay){
  const {manifest,proof,rows:source}=collect(folder);
  const options=configuration(manifest.policy.replace(/^counted-/,'')),rows=[];
  for(const row of source){
    const list=read(join(folder,row.code+'.json.gz')).receipt.unified.decisions;
    rows.push(await verify(row,list,options,visit));
  }
  return {manifest,proof,summary:summary(rows),rows,hash:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...folders]=process.argv.slice(2),show=folders[0]==='--show';
  const arms=show?read(file):[],audit=audits();
  if(!show)for(const name of folders)arms.push(await inspect(name,audit.visit));
  for(const arm of arms){
    assert.equal(digest(arm.rows),arm.hash);
    assert.deepEqual(summary(arm.rows),arm.summary);
    console.log(arm.manifest.policy,arm.manifest.view,arm.summary);
  }
  if(!show){console.log(audit.counts);save(file,arms)}
}
