// Native development only. The counterfactual, any use of its result,
// the next command and the actual receipt have independent denominators.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {policies,names} from './deficit-study.mjs';
import {asset as previous,terms,summarize} from './term-verdict.mjs';
import {sameTrajectory} from './expression-verdict.mjs';
import {outcomes} from './surface-attribution.mjs';

export const source='ecaeec25238c5b481cd923c987c076217526f354';
export const asset='docs/unified/evidence/U822b-native.json.gz';
export function trace(e,settings){
  const {proof:p,review:r}=e;
  const a=p.attempts.find(t=>t.terms)?.terms;
  if(!a)return;
  const h=a.conjecture,q=h?.question;
  const f=p.forecasts.find(x=>x.window);
  const t=r?.reads.find(x=>x.relation==='expression');
  if(h){
    assert(settings.terms.deficits);
    assert.equal(a.kind,'revise-correspondence');
    assert(a.open?.length&&!a.trace&&!a.tested.at(-1).retained);
    if(q){
      assert(h.consistent&&q.sites.length);
      assert.deepEqual(q.sites,q.support.map(s=>s.site));
      assert(q.sites.every(k=>a.open.includes(k)));
      assert.deepEqual(a.goal,settings.terms.observeDeficit?a.open:q.sites);
      if(p.project?.constraint?.startsWith('term-')){
        assert(!p.project.basis[0].condition);
        assert.notEqual(f?.change,'credit');
      }
    }
  }
  if(f)assert.equal(settings.responseWindow,f.window.mode);
  if(t?.timing){
    assert(r&&!r.credit&&f);
    assert.equal(t.timing.prior,f.window.recent);
    assert.equal(t.timing.steps,f.window.seen+1);
    if(t.timing.state==='suspended')assert.equal(t.revision,'stationary-effect');
    if(t.timing.basis==='borrowed')assert(f.window.abbreviate);
  }
  return {projects:Number(a.kind==='revise-correspondence'),expanded:Number(!!h),
    hypothesized:Number(!!q),selected:Number(!!q&&!settings.terms.observeDeficit),
    cached:Number(!!h?.reused),forecast:Number(!!f),
    measured:Number(!!t?.timing),anticipated:Number(!!t?.timing&&!!f?.window.expected),
    correct:Number(!!t?.timing&&!!f?.window.expected&&
      (f.window.expected==='quiet')===(t.revision==='stationary-effect')),
    quiet:Number(t?.revision==='stationary-effect'),suspended:Number(t?.timing?.state==='suspended')};
}
function summed(items){
  const totals={};
  for(const row of items)for(const [k,v]of Object.entries(row))totals[k]=(totals[k]??0)+v;
  return totals;
}
export function results(batch,config={source,names,policies,previous,control:'prior',
  factors:['timing','imagined']}){
  const report=outcomes(batch,config);
  const {policies:settings,names:keys}=config;
  const trials={},usage={},activity={};
  const historical=read('docs/unified/evidence/U722b-intact.json.gz').run.records;
  for(const {arm,result:r}of batch.items){
    const rows=terms(r,settings[arm].terms);
    const used=r.events.map(e=>trace(e,settings[arm])).filter(Boolean);
    assert.equal(used.length,rows.length);
    if(!rows.length)continue;
    const h=historical.find(t=>t.code===r.code);
    (trials[arm]??={})[r.code]={rows,activity:summed(used),historical:sameTrajectory(r.steps,h.steps)};
  }
  for(const arm of keys){
    const ts=Object.values(trials[arm]??{});
    usage[arm]=summarize(ts.flatMap(t=>t.rows));
    activity[arm]=summed(ts.map(t=>t.activity));
  }
  return JSON.parse(JSON.stringify({...report,trials,usage,activity}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [arm,{all:q}]of Object.entries(report.data)){
    const t=report.activity[arm];
    console.log(arm,q.complete,q.won,q.steps,q.maxBranches,q.spent.edges,t.expanded,t.forecast,
      Object.keys(report.differences[arm]));
  }
  console.log('verified',report.total,digest(report));
}