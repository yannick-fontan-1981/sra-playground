// Only development universes with historical wins. Read the proof
// and receipts again before attributing a difference to a contributor.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,sum,digest} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {subset} from './condition-admissions.mjs';
import {pairing} from './coupling-comparison.mjs';
import {aggregateOnly} from './graduate-test.mjs';

const exposed=['contactobserver','contactauthority','contactsearch'];
const suffix='withoutnominationdependent';
const build=(letters,policies)=>Object.fromEntries(policies.map((name,i)=>['U623'+letters[i],name]));
const admitted=()=>read('docs/unified/evidence/U606a-owners.json.gz').tasks
  .filter(x=>x.part==='development'&&x.owner==='dependent').map(x=>x.code);
export const contactPanels={
  common:{U614g:'stagedroles',...build('bcd',exposed)},
  weigh:{U614g:'stagedroles',U624g:'contactweigh'},
  transmitted:{U614g:'stagedroles',U626g:'contactlessons'},
  destinations:{U614g:'stagedroles',U630g:'contactstakes'},
  purposes:Object.fromEntries(['contactcorroborated','contactdisputed','contactstakes','contacttrial']
    .map((k,i)=>['U630'+'bcde'[i],k+suffix])),
  corroborated:Object.fromEntries(['contactweigh','contactjoint','contactlessons','contactpersistence','contactcorroborated']
    .map((k,i)=>['U628'+'bcdef'[i],k+suffix])),
  inheritance:Object.fromEntries(['contactweigh','contactmaps','contactfixedscale','contactlessons']
    .map((k,i)=>['U626'+'bcde'[i],k+suffix])),
  hidden:build('efgh',[...exposed,'contactexclusive'].map(k=>k+suffix)),
  commitment:Object.fromEntries(['contactrecord','contactweigh','contactcarry','contactjoint']
    .map((k,i)=>['U624'+'bcde'[i],k+suffix]))
};

export function verifyContactCounts(t,n,won){
  for(const v of Object.values(t))assert(Number.isSafeInteger(v)&&v>=0);
  assert.equal(t.considered,t.absent+t.proposed);
  assert.equal(t.proposed,t.probe+t.inquiry+t.placement+t.undo+t.reset);
  assert(t.proposed>=t.consulted);
  assert.equal(t.consulted,t.withheld+t.protected+t.offered+t.same);
  assert(t.competing+t.same<=t.consulted&&t.offered>=t.selected);
  assert(t.issued+t.thirdParty+t.restored<=n);
  assert(t.issued+t.thirdParty+t.restored<=t.considered);
  assert.equal(t.selected,t.issued+t.restored);
  assert(t.substituted<=t.issued);
  assert(t.complete<=t.ownCredit&&t.ownCredit<=t.credits&&t.credits<=won);
  assert(t.matched+t.failed+t.ownCredit<=t.issued);
}
function review(t,dir){
  const counts=t.learning.contactAdvice;
  const summary={code:t.code,won:t.won,levels:t.levels,hash:t.hash,gestures:t.steps.length,
    input:digest([t.opening,t.seed,t.memoryDigest,t.view]),cpuUs:t.cpuUs};
  if(!counts)return summary;
  verifyContactCounts(counts,t.steps.length,t.won);
  const active=[],reviews=[];
  if(counts.offered||counts.consulted){
    const {decisions}=read(join(dir,t.code+'.json.gz')).receipt.unified;
    for(const [i,d]of decisions.entries()){
      const log=d.modeling?.question?.contactReview??d.restoration?.contactReview;
      if(log){
        if(log.admitted)assert(log.comparison.accepted);
        reviews.push({at:i+1,paid:t.steps[i].action,...log});
      }
      const proposal=d.modeling?.question?.access?.continuous;
      const host=d.restoration?.question;
      if(!proposal&&host?.need!=='recover a viable configuration')continue;
      const proof=proposal??host;
      active.push({at:i+1,level:t.steps[i].level,paid:t.steps[i].action,need:proof.need,
        predicted:proof.steps,prior:proof.meter?.rivals,viable:proof.meter?.plausible,
        receipt:d.outcome,credit:t.reached.includes(i+1),digest:digest(proof)});
    }
  }
  if(reviews.length){
    assert(reviews.length<=counts.consulted);
    assert.equal(reviews.filter(x=>x.admitted).length,counts.offered);
  }
  return {...summary,counts,active,reviews,...t.learning.contactInheritance&&{inheritance:t.learning.contactInheritance}};
}
export function compareContacts(root,which,arms=contactPanels[which]){
  assert(Object.hasOwn(contactPanels,which));
  const hidden=!['common','weigh','transmitted','destinations'].includes(which);
  const roster=(hidden?admitted():subset('development')).slice().sort();
  assert(roster.length>1&&roster.every(c=>subset('development').includes(c)));
  const samples=[],runs=[];
  let source,fingerprint;
  for(const [tag,name]of Object.entries(arms)){
    assert.match(tag,/^U\d+[a-z]+$/);
    assert.match(name,/^[a-z]+$/);
    assert.equal(name.endsWith(suffix),hidden);
    const policy='counted-factored'+name;
    const dir=join(root,tag+'-development','native',policy);
    const panel=read(join(dir,'panel.json.gz'));
    assert.deepEqual(panel.rows.map(t=>t.code).sort(),roster);
    assert.equal(panel.manifest.view,'native');
    assert.equal(panel.manifest.policy,policy);
    const sample=collect(dir);
    const same=tag!=='U614g';
    if(same){
      source??=sample.manifest.source;fingerprint??=sample.manifest.fingerprint;
      assert.equal(sample.manifest.source,source);
      assert.equal(sample.manifest.fingerprint,fingerprint);
    }
    const records=sample.rows.map(t=>review(t,dir));
    const aggregate=same?aggregateOnly(sample.rows,records.length):{};
    const {contactAdvice:counts,contactInheritance:inheritance}=aggregate;
    if(inheritance){
      assert.equal(inheritance.recognized,inheritance.arrangement+inheritance.experiments);
      assert(inheritance.requested<=inheritance.stored);
      assert(inheritance.recognized<=inheritance.requested);
      assert(inheritance.selected<=inheritance.effective&&inheritance.selected<=inheritance.published);
      assert(inheritance.forecastCredit<=inheritance.repeatCredit&&inheritance.repeatCredit<=inheritance.recognized);
    }
    if(same){
      assert(records.every(r=>r.counts));
      verifyContactCounts(counts,sample.summary.gestures,sample.summary.won);
      if(name.startsWith('contactobserver'))assert.equal(counts.selected,0);
    }
    if(hidden)for(const t of sample.rows)
      assert(!t.intents.some(x=>x.relation?.toLowerCase()==='dependent'));
    const {finished,won,levels,gestures,cpuUs,undo,reset}=sample.summary;
    runs.push({tag,name,source:sample.manifest.source,proof:sample.proof,
      finished,won,levels,gestures,cpuUs,undo,reset,counts,...inheritance&&{inheritance},records});
    samples.push(sample);
  }
  const pairs=[];
  for(const [i,a]of samples.entries())for(const [j,b]of samples.entries())if(i<j){
    const changes=a.rows.map(x=>pairing(x,b.rows.find(y=>y.code===x.code))).filter(t=>t.first);
    const gains=sum(changes,r=>Math.max(0,r.delta)),losses=-sum(changes,r=>Math.min(0,r.delta));
    assert.equal(gains-losses,b.summary.won-a.summary.won);
    assert.equal(sum(changes,r=>r.gestures),b.summary.gestures-a.summary.gestures);
    pairs.push({left:runs[i].tag,right:runs[j].tag,gains,losses,changes});
  }
  return {scope:'Replayed historical admissions only. No independent gain claimed.',
    which,roster,source,fingerprint,runs,pairs};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,which,target]=process.argv.slice(2);
  const result=compareContacts(root,which);
  if(target)save(target,result);
  for(const a of result.runs){
    const t=a.counts;
    console.log(a.tag,a.finished,a.won,a.gestures,t?.proposed,t?.offered,t?.selected,t?.ownCredit);
  }
  for(const p of result.pairs)
    console.log(p.left,p.right,p.changes.length,p.gains,p.losses);
}
