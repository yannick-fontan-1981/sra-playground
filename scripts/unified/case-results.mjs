import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,digest,save,sum} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {replay} from './replay.mjs';
import {audits} from './public-audits.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {Experiments} from '../../src/gsa/factors/case-evidence.mjs';
import {prefer} from '../../src/gsa/factors/case-judgment.mjs';
import {judgesFor} from './teach-cases.mjs';

const tally=()=>({questions:0,adjusted:0,reversed:0,prior:0,local:0,final:0,unknown:0,better:0,worse:0,
  positive:0,negative:0,composed:0,delta:0,priorError:0,error:0});
// Replay the public scene independently of the action proposer. Check
// the local expressions, sources, judged contradictions and measured
// consequences. Comparisons use the same actions, so tell nothing on
// their own about the causal effect of using an expectation to choose.
export async function verify(row,decisions,options,models,visit=replay){
  const {code,hash,won}=row,totals=tally();
  const learner=new Experiments({...options,noAmount:options.noCardinality});
  const list=[];
  if(!decisions.some(d=>d.modeling?.question?.inferences))return {code,hash,won,totals,list};
  assert(options.cases);
  let scene;
  const checked=await visit(row,(before,after,i,x)=>{
    const d=decisions[i],tests=d.modeling?.question?.inferences??[];
    if(typeof x.action!=='number'){
      assert(!tests.length);
      learner.boundary();
      scene=undefined;
      return;
    }
    const s=scene??scan(before.frame),credit=before.levelsCompleted!==after.levelsCompleted;
    const c={d:x.action,...x.point&&{p:[x.point.x,x.point.y]}};
    const questions=learner.ask(s,c).filter(t=>t.answer);
    assert.equal(questions.length,tests.length);
    const n=credit?undefined:scan(after.frame);
    const seen=n&&transition(s,c,n,d.source).public;
    for(const [j,t]of tests.entries()){
      const q=questions[j],a=q.answer;
      const {name}=q;
      assert.equal(name,t.name);
      assert.deepEqual(q.fields,t.fields);
      assert.deepEqual(a,t.answer);
      assert.equal(t.past,q.past);
      assert.equal(t.majority,q.majority);
      assert.equal(t.split,q.split);
      assert(t.prior>=0&&t.prior<=1);
      const prior=t.prior>.5;
      const expected=models&&prefer(models,t);
      assert.deepEqual(t.verdict,expected);
      const chosen=expected?.proof.filter((u,k)=>!(k?options.noCounterparts:options.noExemplars));
      const strength=models?chosen?.length?Math.min(...chosen.map(z=>z.p)):0:.75;
      const acted=a.label!==prior&&strength>.5;
      assert.equal(t.used,acted);
      assert.equal(t.probability,acted?(a.label?strength:1-strength):t.prior);
      const weight=options.observeCases?0:options.undamped?1:Math.abs(2*t.probability-1);
      assert.equal(t.decision,t.prior+weight*(t.probability-t.prior));
      if(credit){totals.unknown++;continue}
      const value=seen.facts[name];
      assert.equal(value,d.modelReceipt.effects.realized[j]);
      totals.questions++;
      totals.prior+=Number(prior===value);
      totals.local+=Number(a.label===value);
      totals.final+=Number((t.probability>.5)===value);
      totals.priorError+=(t.prior-Number(value))**2;
      totals.error+=(t.probability-Number(value))**2;
      if(!acted)continue;
      totals.adjusted++;
      totals.reversed+=Number((t.decision>.5)!==prior);
      totals[a.label===value?'better':'worse']++;
      totals[a.label?'positive':'negative']++;
      if(a.program.join){totals.composed++;totals.delta+=a.label===value?1:-1}
      list.push({i,level:x.level,name,result:value,baseline:t.prior,adjusted:t.probability,decision:t.decision,
        support:a.refs.length,tests:a.program.tests.map(v=>v.left.op),...a.program.join&&{join:a.program.join}});
    }
    if(credit)learner.boundary();
    else learner.learn(s,c,n,seen.delta,seen.facts,d.after);
    scene=n;
  });
  assert.equal(totals.final-totals.prior,totals.better-totals.worse);
  return {code,hash,won,totals,list,checked};
}
export function totals(rows){
  const sums=Object.fromEntries(Object.keys(tally()).map(k=>[k,sum(rows,r=>r.totals[k])]));
  const changes=rows.filter(t=>t.totals.adjusted);
  return {...sums,coverage:rows.filter(t=>t.totals.questions).length,replay:sum(rows,t=>t.checked?.count??0),
    used:changes.length,gains:changes.filter(t=>t.totals.better>t.totals.worse).length,
    losses:changes.filter(t=>t.totals.better<t.totals.worse).length};
}
export async function inspect(folder,visit=replay){
  const {manifest,proof,rows:source}=collect(folder);
  const options=configuration(manifest.policy.replace(/^counted-/,'')),rows=[];
  for(const row of source){
    const decisions=read(join(folder,row.code+'.json.gz')).receipt.unified.decisions;
    rows.push(await verify(row,decisions,options,options.cases&&!options.localCases?judgesFor(row.code):undefined,visit));
  }
  return {manifest,proof,summary:totals(rows),rows,hash:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...folders]=process.argv.slice(2),show=folders[0]==='--show';
  const arms=show?read(file):[],audit=audits();
  if(!show)for(const folder of folders)arms.push(await inspect(folder,audit.visit));
  for(const arm of arms){
    assert.equal(digest(arm.rows),arm.hash);
    assert.deepEqual(totals(arm.rows),arm.summary);
    console.log(arm.manifest.policy,arm.summary);
  }
  if(!show){console.log(audit.counts);save(file,arms)}
}
