import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U898b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U898b',lesson:'successors',release:'U898aa',before:'U896d',affected:['LS19']});
  const paired=read('docs/unified/evidence/U898b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=r.events.filter(e=>e.proof.acquisition?.service);
    const entry=now.starts.find(t=>t.code===r.code);
    return {code:r.code,called:calls.length,received:calls.filter(e=>
      e.proof.acquisition.service.outcome==='projected').length,
      terms:entry.course.filter(t=>['alteration','replenishment'].includes(t))};
  });
  assert.deepEqual(addressed.filter(q=>q.called).map(t=>[t.code,t.called,t.received]),[['LS19',43,29]]);
  assert.equal(output.comparison.added.length,2);
  const consulted=Object.keys(control.report.combined.source).map(arm=>{
    const t=get(arm,'LS19');
    const rows=t.events.flatMap((e,i)=>{
      const a=e.proof.acquisition,l=a?.service,v=a?.intent?.borrowed;
      if(!l&&!v)return [];
      const held=l?.suppressed??l?.selected??[];
      return [{at:i+1,level:t.steps[i]?.level??null,queried:!!l&&!l.direct,
        supported:l?.supported??null,proposed:held,selected:l?.selected??[],computed:l?.outcome??null,
        source:v?.by??(v?'structure':null),predicted:v?.values??null,probes:e.review?.cost.spent.probes??null,
        returned:v?e.review?.reads.find(t=>t.relation==='registration')?.actual?.seen??null:null}];
    });
    return {arm,won:t.won,rows};
  });
  const alters='alteration/successors',supply='replenishment/segments';
  for(const [source,term,target,test,against,claim,delta,assessment]of [
    ['LS19',alters,'LS19','combined','segments','use an effect outside the permutation group',7,'conditional on identifying a renewal opportunity'],
    ['LS19',supply,'LS19','combined','successors','consider a set of units as a reserve',7,'conditional on handling changes of cardinality'],
    ['LS19',alters,'LS19','combined','parent','request a forecast in the receiving frame',5,'one changed verification charge before a changed command'],
    ['LS19',alters,'LS19','combined','withheld','admit the result after profile selection',5,'selection without receipt does not suffice'],
    ['LS19',alters,'LS19','combined','test','use a confirmed result to avoid another probe',5,'forecast unchanged on the common prefix'],
    ['LS19',alters,'LS19','combined','noinverse','carry a law through a different measured frame',1,'direct control and fixed coordinates held apart'],
    ['LS19',alters,'LS19','combined','once','reacquire a partial operator',2,'disallow an inferred operator, keep other routes'],
    ['LS20','equivalence/quotient','LS19','combined','exact','apply a structural equivalence to the changing support',5,'withdrawal acts in both reception and choice, not a test of the source alone'],
    ['LS20','equivalence/quotient','LS19','combined','separate','compose properties of the same support',3,'a single representation may omit a useful map'],
    ['LS19',alters,'LS20','combined','segments','retain the earlier model under a mere change of place',0,'preserving the old path does not demonstrate an additional credit'],
    ['LS19',alters,'LS20','all','combined','enter the new model whenever anything changes',-6,'harmful extension in the absence of an effect discriminating cardinality'],
    ['LS19',supply,'LS20','combined','successors','react to a possible reserve in another setting',0,'no changed gesture']
  ])record(source,term,target,test,against,claim,delta,assessment);
  Object.assign(output.comparison,{consulted,addressed,admission:control.report.combined.interaction});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.admission,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
