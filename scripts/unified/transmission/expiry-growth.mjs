import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {visits} from './expiry-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U902b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U902b',lesson:'expiry',release:'U902a',before:'U901b',affected:['SS18']});
  const paired=read('docs/unified/evidence/U902b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=visits(r);
    return {code:r.code,invited:r.events.some(e=>e.proof.inputs.includes('mobility')),
      called:calls.length,supported:calls.filter(t=>t.selected.length).length,
      scores:calls.reduce((s,t)=>s+t.evaluated,0),issued:calls.filter(t=>t.issued).length,
      confirmed:calls.filter(t=>t.reading==='confirmed').length};
  });
  assert.deepEqual(addressed.filter(q=>q.called).map(t=>[t.code,t.called]),[['SS18',1]]);
  assert.equal(output.comparison.added.length,1);
  const consulted=Object.entries(control.report.combined.effects).flatMap(([code,arms])=>
    Object.entries(arms).map(([arm,t])=>{
      const row=get(arm,code);
      assert.deepEqual(visits(row),t.calls);
      return {arm,code,won:row.won,steps:row.steps.length,calls:t.calls};
    }));
  const term='discharge/remaining';
  for(const [target,test,against,claim,delta,assessment]of [
    ['SS18','combined','previous','expose the remaining service in the continuation',1,'prior course needed'],
    ['SS18','only','alone','one hypothesis in isolation',0,'earlier needs unmet'],
    ['SS18','combined','reduced','compare with the five relevant clauses',0,'same command trace'],
    ['SS18','combined','parent','publish usable effect signatures',1,'inherited attributes insufficient'],
    ['SS18','combined','withheld','make the selected services available',1,'retrieved in both arms'],
    ['SS18','combined','unused','use the returned services to value successors',1,'unused in control'],
    ['SS18','combined','uncharged','keep a price for unfinished passages',1,'need still open'],
    ['SS18','combined','persistent','allow duties to expire individually',1,'do not hold every support until the end'],
    ['SS18','combined','neither','look at availability',1,'loss only if both witnesses are removed'],
    ['SS18','combined','withoutcurrent','use current availability as well as a hypothetical release',0,'redundant for the outcome'],
    ['SS18','combined','withoutrelease','use a hypothetical release as well as current availability',0,'one more expansion when withdrawn'],
    ['SS18','combined','norim','value intermediate progress on the threshold',0,'unnecessary for this episode'],
    ['SS18','combined','late','offer the estimate during resumption',1,'same command prefix fails on the remaining budget'],
    ['SS18','combined','early','use the general fallback as well',0,'resumption alone suffices'],
    ['SS18','combined','indiscriminate','check the sign of the other claims on a service',2,'the broader domain loses the preceding level'],
    ['SS05','combined','indiscriminate','bound the work before a match',2,'guard alone avoids a resource loss before any complete query'],
    ...['SS05','SS06','SS07','SS08','SS10'].map(code=>[code,'combined','previous','outside source',0,'no profile consulted'])
  ])record('SS18',term,target,test,against,claim,delta,assessment);
  const home=control.report.combined.effects.SS18;
  const overlap={both:home.combined.won,current:home.withoutrelease.won,
    release:home.withoutcurrent.won,neither:home.neither.won};
  overlap.interaction=overlap.both-overlap.current-overlap.release+overlap.neither;
  assert.equal(overlap.interaction,-1);
  output.comparison.availability=overlap;
  const admission=control.report.combined.interaction;
  Object.assign(output.comparison,{consulted,addressed,admission});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.admission,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
