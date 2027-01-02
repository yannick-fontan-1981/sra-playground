import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U891b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U891b',lesson:'addresses',release:'U891a',before:'U890b',affected:['DICO']});
  const applications=now.starts.filter(t=>t.course.includes('receptionWindow'));
  assert.deepEqual(applications.map(t=>t.code),['DICO']);
  assert.equal(output.comparison.added.length,3);
  for(const label of ['addressing','neighborhood'])assert(!now.starts.some(t=>t.course.includes(label)));
  const consulted=['combined','address','control','fixed','reverse','parent','suppressed','nomeasure',
    'directpoint','invertedpoint'].map(arm=>{
    const t=get(arm,'DICO');
    const rows=t.events.flatMap((e,i)=>{
      const a=e.proof.acquisition,l=a?.link;
      if(!a?.opportunity)return [];
      const receipt=e.review?.reads.find(q=>q.relation==='registration');
      return [{at:i+1,level:t.steps[i]?.level??null,queried:!!l,supported:l?.supported??null,
        selected:l?.selected??[],computed:l?.suppressed??null,
        action:a.realized?.action??null,issued:!!e.applied?.forecasts.some(t=>t.expected?.action),
        outcome:receipt?.revision??receipt?.status??null,credit:!!e.review?.credit}];
    });
    return {arm,won:t.won,rows};
  });
  for(const [term,target,test,against,claim,delta,assessment]of [
    ['receptionWindow/witnesses','DICO','combined','nowindow','an unmeasured comparison keeps hypotheses open',2,'entry condition, order dependent credits'],
    ['neighborhood/surround','DICO','combined','address','a surrounding contour binds a recipient',1,'enables a different test, no evidence of target identity'],
    ['addressing/nested','DICO','combined','control','reach a narrower scope and retain alternatives',0,'different ending, no additional credit'],
    ['addressing/nested','DICO','address','basic','return and expand when the contour operation is absent',1,'weakened model, order dependent'],
    ['receptionWindow/witnesses','HOLE','combined','nowindow','read a distinction before a deferred commitment',0,'no change on the existing trajectory'],
    ['neighborhood/surround','REWI','combined','address','test whether a recipient has a peripheral confirmation',0,'not recruited'],
    ['addressing/nested','AS66','combined','control','seek a narrower discharge of simultaneous requirements',0,'not recruited']
  ])record('DICO',term,target,test,against,claim,delta,assessment);
  const source=control.report.combined.source;
  const result=k=>source[k].won;
  const admission=result('combined')-result('address')-result('control')+result('basic');
  Object.assign(output.comparison,{consulted,admission});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.admission,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
