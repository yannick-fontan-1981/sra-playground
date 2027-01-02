import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U893b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U893b',lesson:'durations',release:'U893a',before:'U891b',affected:['FITE']});
  const applications=now.starts.filter(t=>t.course.includes('duration'));
  assert.deepEqual(applications.map(t=>t.code),['FITE']);
  assert.equal(output.comparison.added.length,2);
  assert(!now.starts.some(t=>t.course.includes('exposure')));
  const consulted=['combined','duration','quiet','local','instant','direct','reverse','parent','parentfallback',
    'suppressed','nomeasure','recovery','range','invert','rigid'].map(arm=>{
    const t=get(arm,'FITE');
    const rows=t.events.flatMap((e,i)=>{
      const a=e.proof.acquisition,l=a?.link;
      if(!a?.signals)return [];
      const q=e.review?.reads.find(q=>q.relation==='registration');
      return [{at:i+1,level:t.steps[i]?.level??null,queried:!!l,supported:l?.supported??null,
        selected:l?.selected??[],computed:l?.suppressed??null,
        facts:a.signals,issued:!!e.applied?.forecasts.some(t=>t.expected?.law?.duration),
        law:a.realized?.law??null,corrected:q?.status==='contradicted',
        restored:q?.restart??false,credit:!!e.review?.credit}];
    });
    return {arm,won:t.won,rows};
  });
  for(const [term,target,test,against,claim,delta,assessment]of [
    ['duration/continue','FITE','combined','exposure','bind public counter and mobility to a duration',6,'admission; not a unique path'],
    ['exposure/approach','FITE','combined','duration','reserve space through an approach',5,'conditional operator checked in the proposed trajectory'],
    ['duration/continue','FITE','combined','instant','value future options through the interval',5,'requires moving risk to help on this case'],
    ['duration/continue','FITE','combined','rigid','recompute distant choices as conditions change',4,'same model with no price update for a retained prefix'],
    ['duration/continue','FITE','combined','recovery','remember the transition before a restart',5,'learned locally, no cross-game memory'],
    ['cadence/nested','FITE','combined','range','estimate displacement per command under the new indication',0,'changed decision, same number of credits'],
    ['duration/continue','AS66','combined','exposure','retain access before site completion',0,'no mobilization'],
    ['exposure/approach','SS05','combined','duration','put a price on loss of space during contact',0,'no mobilization'],
    ['duration/continue','DICO','combined','exposure','retain a signal until an experiment can be read',0,'no mobilization']
  ])record(term.startsWith('cadence')?'AS66':'FITE',term,target,test,against,claim,delta,assessment);
  Object.assign(output.comparison,{consulted,admission:control.report.combined.interaction});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.admission,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
