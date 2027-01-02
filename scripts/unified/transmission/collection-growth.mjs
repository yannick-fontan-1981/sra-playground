import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U896d-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U896d',lesson:'collections',release:'U896c',before:'U895b',affected:['MEMO']});
  const applications=now.starts.filter(t=>t.course.includes('recurringWitness'));
  // A term can participate in a shared method without a collection
  // being recovered. Check the decision itself before claiming reuse.
  const addressed=applications.map(t=>{
    const actions=get('combined',t.code).events.map(e=>e.proof.acquisition);
    return {code:t.code,collections:actions.filter(a=>a?.opportunity?.witnesses).length,
      transformations:actions.filter(a=>a?.link?.selected?.includes('transform')).length};
  });
  assert.deepEqual(addressed,[{code:'MEMO',collections:60,transformations:27},
    {code:'REWI',collections:0,transformations:0}]);
  assert.equal(output.comparison.added.length,1);
  const consulted=['combined','previous','partial','shade','pose','size','absent','all','choice','spared',
    'direct','visible','assume','unmarked','outer','outerblind','reverse','suppressed','parent','late','nomeasure'].map(arm=>{
    const t=get(arm,'MEMO');
    const rows=t.events.flatMap((e,i)=>{
      const a=e.proof.acquisition,l=a?.link,f=a?.opportunity;
      if(!f?.witnesses)return [];
      const q=e.review?.reads.find(q=>q.relation==='registration');
      return [{at:i+1,level:t.steps[i]?.level??null,queried:!!l,supported:l?.supported??null,
        selected:l?.selected??[],computed:l?.suppressed??null,issued:!!e.applied?.forecasts.some(t=>t.expected?.guess),
        prior:f.from,possible:f.match?.targets??[],changes:f.match?.live??[],origin:f.match?.retained??[],
        attention:f.marked,choice:a.realized?.index??null,unclear:q?.weak??[],
        measured:!!q?.advanced,credit:!!e.review?.credit}];
    });
    return {arm,won:t.won,rows};
  });
  for(const [source,term,target,test,against,claim,delta,assessment]of [
    ['MEMO','recurringWitness/correspondence','MEMO','combined','neither','recover a witness from the previous presentation',4,'teacher supplies duration and operators'],
    ['MEMO','recurringWitness/correspondence','MEMO','combined','choice','include previously unattended items',4,'restricting to the unattended also suffices after singular openings'],
    ['MEMO','recurringWitness/correspondence','MEMO','combined','all','scope continuity to one transition',4,'a longer history can introduce a false equivalence'],
    ['MEMO','recurringWitness/correspondence','MEMO','combined','partial','group disconnected contents',5,'withdrawal is harmful even compared with an untaught student'],
    ['MEMO','recurringWitness/correspondence','MEMO','combined','exact','preserve a relation through admissible transformations',3,'conditional on orientation, size and appearance'],
    ['MEMO','recurringWitness/correspondence','MEMO','combined','outer','separate attention and content',0,'five changed origins at identical gestures'],
    ['MEMO','recurringWitness/correspondence','MEMO','combined','visible','hold a reading through partial obstruction',1,'unmeasured assumption reaches same credits'],
    ['REWI','parallelView/sample','MEMO','combined','prior','renew the reference across observations',4,'explicit permission and shared machinery; insufficient alone'],
    ['DICO','receptionWindow/witnesses','MEMO','combined','window','receive a reading after a choice',4,'shared permission; earlier means do not suffice'],
    ['MEMO','recurringWitness/correspondence','REWI','combined','neither','use a past collection instead of the constant example',0,'shared terms without collection or transformation'],
    ['MEMO','recurringWitness/correspondence','LS19','combined','neither','preserve a collective relation through changes',0,'no mobilization'],
    ['MEMO','recurringWitness/correspondence','DICO','combined','neither','identify a prior state at another reach',0,'no mobilization']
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
