import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U895b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U895b',lesson:'views',release:'U895a',before:'U893b',affected:['REWI']});
  const applications=now.starts.filter(t=>t.course.includes('parallelView'));
  assert.deepEqual(applications.map(t=>t.code),['REWI']);
  assert.equal(output.comparison.added.length,1);
  const consulted=['combined','window','direct','adjacent','unmarked','relative','fresh','atom','parent','reverse',
    'suppressed','nomeasure'].map(arm=>{
    const t=get(arm,'REWI');
    const rows=t.events.flatMap((e,i)=>{
      const a=e.proof.acquisition,l=a?.link;
      if(!a?.opportunity?.comparison)return [];
      const q=e.review?.reads.find(q=>q.relation==='registration');
      return [{at:i+1,level:t.steps[i]?.level??null,queried:!!l,supported:l?.supported??null,
        selected:l?.selected??[],computed:l?.suppressed??null,
        facts:a.opportunity,issued:!!e.applied?.forecasts.some(t=>t.expected?.comparison),
        expected:a.realized?.address??null,observed:q?.observed??null,
        unmeasured:q?.status==='unmeasured',credit:!!e.review?.credit}];
    });
    return {arm,won:t.won,rows};
  });
  for(const [term,target,test,against,claim,delta,assessment]of [
    ['parallelView/sample','REWI','combined','neither','identify an exemplar under a change of view',6,'explicit conversion of the instructor evidence'],
    ['receptionWindow/witnesses','REWI','combined','window','retain observable witnesses across views',6,'shared hypothesis and guard; does not by itself discover the means'],
    ['parallelView/sample','REWI','combined','fresh','separate missing observations from already inspected positions',6,'retention only within the current level'],
    ['parallelView/sample','REWI','combined','atom','require the whole set of marks',6,'one cue alone leaves two competing locations'],
    ['parallelView/sample','REWI','combined','adjacent','substitute relative access for an address',0,'same score at distinct action and cost'],
    ['parallelView/sample','REWI','combined','unmarked','observe the receipt of an address',0,'open-loop assumption suffices on the stable control'],
    ['parallelView/sample','DICO','combined','neither','a new view for a different address space',0,'no mobilization'],
    ['parallelView/sample','MEMO','combined','neither','find a retained cue in another reading',0,'no mobilization'],
    ['parallelView/sample','THER','combined','neither','separate nearby completions',0,'no mobilization']
  ])record(term.startsWith('receptionWindow')?'DICO':'REWI',term,target,test,against,claim,delta,assessment);
  Object.assign(output.comparison,{consulted,admission:control.report.combined.interaction});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.admission,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
