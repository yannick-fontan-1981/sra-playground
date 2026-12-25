// Rebuild the claim from the public history before observing its label.
// A terminal transition can validate sufficiency, never a hidden value.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,digest,save,sum} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {replay} from './replay.mjs';
import {audits} from './public-audits.mjs';
import {mentors} from './distill-records.mjs';
import {credenceFor} from './teach-series.mjs';
import {withdrawals} from '../../src/gsa/factors/editions.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {possibilities,report,checkEffect} from '../../src/gsa/factors/missing.mjs';
import {anticipate,quantity,measures} from '../../src/gsa/factors/progression.mjs';
import {tablet} from '../../src/gsa/factors/reconstruction.mjs';
const plain=x=>JSON.parse(JSON.stringify(x));
const identical=(a,b)=>digest(a)===digest(b);
const known=new Set(mentors.map(m=>m.code));
export function receipt(record,relation){
  const facts=record.modeling?.question.hypotheses??[];
  return facts.flatMap((claim,i)=>{
    if(claim.relation!==relation)return [];
    const item=record.modelReceipt.observed[i];
    assert.equal(item.id,claim.id);
    return [{...claim,actual:item.actual,matched:item.matched}];
  });
}
export function confirmed(row,label){
  const matched=label==null?null:row.expect===label;
  assert.equal(row.actual,label);
  assert.equal(row.matched,matched);
  return matched;
}
export async function verify(row,decisions,policy,visit=replay){
  const options=configuration(policy),{code,hash,won}=row;
  const events=[],series=[];
  const enabled=options.completion;
  const shared=tablet(),root=credenceFor(code);
  const credence=withdrawals(policy).includes('credence')?undefined:root;
  const group={code,hash,won,events,series,base:root.belief};
  if(!enabled){
    for(const d of decisions){
      assert(!receipt(d,'completeValue').length&&!receipt(d,'seriesForecast').length);
      assert(!d.modelReceipt?.completed);
    }
    return group;
  }
  let e,trend;
  const checked=await visit(row,(before,after,i,x)=>{
    const level=x.level,d=decisions[i];
    const opening=!i||row.steps[i-1].level!==level;
    if(opening){e={alphabet:options.noCarrySymbols?tablet():shared,credence};trend=[]}
    if(typeof x.action!=='number'){
      trend=[];e.attention=undefined;return;
    }
    const c={d:x.action,...x.point&&{p:[x.point.x,x.point.y]}};
    const tests=receipt(d,'seriesForecast');
    const forecasts=options.noTime?[]:anticipate(trend,before.frame,c,credence,options);
    assert.deepEqual(tests.map(t=>t.basis),forecasts);
    const expected=receipt(d,'completeValue');
    const out=d.modelReceipt?.completed;
    assert.equal(expected.length,Number(d.modeling?.question.relation==='completeValue'));
    let proposal;
    if(expected.length||out?.donated){
      const proposals=possibilities(e,scan(before.frame),before.availableActionIds,options);
      if(expected.length){
        proposal=proposals.find(p=>identical(p.command,c)&&identical(plain(p.proof),expected[0].basis));
        assert(proposal,'unexplained symbolic choice at '+code+' '+i);
        assert.equal(expected[0].expect,true);
      }
    }
    const credit=after.levelsCompleted>before.levelsCompleted;
    const actual=credit||!tests.length?null:measures(after.frame);
    for(const [j,t]of tests.entries()){
      const {c,j:axis,confidence,rule,wanted,last,mask}=forecasts[j];
      assert.equal(wanted,t.expect);
      const value=actual?quantity(actual,c,axis)??null:null;
      const match=confirmed(t,value);
      series.push({i,rule,mask,confidence,match,changed:wanted!==last,held:value==null?null:value===last});
    }
    if(!proposal&&!out?.donated)return;
    const n=credit?undefined:scan(after.frame);
    const result=report(e,proposal,n,credit,d.after,c);
    assert.deepEqual(result&&plain(result),out);
    if(!proposal){
      events.push({i,level,donated:true,moved:!!out.moved,modified:!!out.modified});
      return;
    }
    const p=proposal.proof,match=confirmed(expected[0],credit?null:checkEffect(n,proposal));
    if(p.done){
      const tests=receipt(d,'allObligations');
      assert(tests.length>0);
      confirmed(tests[0],credit);
    }
    events.push({i,level,opening,credit,match,done:p.done,
      kind:proposal.direct?'offered':p.visits?(p.question.includes(p.focus[0])?'consequence':'premise'):'probe',
      inferred:p.assumed,probed:p.probe,depth:p.visits?.length,letter:p.letter,
      input:!!p.shift,checks:proposal.checks,work:p.work,interior:p.interior,
      taught:p.answers?.filter(t=>t.taught).length,
      rules:p.answers?.map(t=>t.rule),opposed:p.opposed});
  });
  assert.equal(checked.physical,row.physical);
  return {...group,checked};
}
const divide=(n,m)=>m?n/m:null;
export function evaluate(rows){
  const series=rows.flatMap(r=>r.series.map(t=>({...t,base:r.base})));
  const eligible=series.filter(t=>t.match!=null);
  const loss=f=>divide(sum(eligible,t=>(f(t)-Number(t.match))**2),eligible.length);
  const changes=eligible.filter(t=>t.changed);
  return {worlds:rows.filter(r=>r.series.length).length,eligible:eligible.length,censored:series.length-eligible.length,
    right:sum(eligible,t=>+t.match),prior:loss(t=>t.base),loss:loss(t=>t.confidence),
    held:sum(eligible,t=>+t.held),changes:changes.length,delivered:sum(changes,t=>+t.match)};
}
export function aggregate(rows){
  const list=rows.flatMap(r=>r.events),events=list.filter(t=>!t.donated);
  const n=f=>events.filter(f).length;
  return {worlds:rows.filter(t=>t.events.length).map(t=>t.code),
    replayed:sum(rows,t=>t.checked?.count??0),direct:n(t=>t.kind==='offered'),
    deductive:n(t=>t.kind==='consequence'),constructive:n(t=>t.kind==='premise'),
    multi:n(t=>t.depth>1),assumed:n(t=>t.inferred),probes:n(t=>t.probed),donated:list.length-events.length,
    comparisons:n(t=>t.taught>0),contested:n(t=>t.opposed>0),interior:n(t=>t.interior),
    checked:n(t=>t.match!=null),correct:n(t=>t.match),credited:n(t=>t.credit),anticipated:n(t=>t.done),trueCredit:n(t=>t.done&&t.credit),
    series:evaluate(rows),demo:evaluate(rows.filter(t=>known.has(t.code))),others:evaluate(rows.filter(t=>!known.has(t.code)))};
}
export async function inspect(folder,visit=replay){
  const {manifest,proof,rows:source}=collect(folder),rows=[];
  const policy=manifest.policy.replace(/^counted-/,'');
  for(const row of source){
    const list=read(join(folder,row.code+'.json.gz')).receipt.unified.decisions;
    rows.push(await verify(row,list,policy,visit));
  }
  return {manifest,proof,summary:aggregate(rows),rows,hash:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...folders]=process.argv.slice(2),show=folders[0]==='--show';
  const arms=show?read(file):[],audit=audits();
  if(!show)for(const name of folders)arms.push(await inspect(name,audit.visit));
  for(const arm of arms){
    assert.equal(digest(arm.rows),arm.hash);
    assert.deepEqual(aggregate(arm.rows),arm.summary);
    console.log(arm.manifest.policy,arm.manifest.view,arm.summary);
  }
  if(!show){console.log(audit.counts);save(file,arms)}
}
