// Examiner only. The roster is fixed before opening any decision logs.
// This program cannot consume a masked run or admit an additional case.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,digest,sum,save} from './harness.mjs';
import {aggregateOnly,codeAudit} from './graduate-test.mjs';
import {collect} from './factored-results.mjs';
import {cohort,pairing} from './coupling-comparison.mjs';
import {modelCounts} from '../../src/gsa/factors/model-advisor.mjs';

export const trials={
  peerReduced:{
    U683b:'modelprovisionrecordedwithoutnominationrelative',
    U683c:'modeljointcreditrecordedwithoutnominationrelative',
    U683d:'modeljointcreditwatchwithoutnominationrelative',
    U683e:'modeljointcreditanywithoutnominationrelative',
    U683f:'modeljointcreditdirectwithoutnominationrelative',
    U683g:'modeljointcreditwithoutnominationrelative'
  },
  peerIntact:{
    U683h:'modelprovisionrecorded',
    U683i:'modeljointcreditrecorded',
    U683j:'modeljointcreditwatch',
    U683k:'modeljointcreditany',
    U683l:'modeljointcreditdirect',
    U683m:'modeljointcredit'
  },
  provisionWatch:{
    U680b:'contactstakes',
    U680c:'modelprovisionwatch'
  },
  provisionReduced:{
    U680d:'modelregionboundwithoutnominationrelative',
    U680e:'modelalignedopeningwithoutnominationrelative',
    U680f:'modelprovisionwatchwithoutnominationrelative',
    U680g:'modelprovisionrelaywithoutnominationrelative',
    U680h:'modelprovisionwithoutnominationrelative',
    U680i:'modelprovisionrecordedwithoutnominationrelative',
    U680j:'modelprovisioncomputedwithoutnominationrelative',
    U680k:'modelprovisionsimplewithoutnominationrelative',
    U680l:'modelprovisionunpricedwithoutnominationrelative',
    U680m:'modelprovisionforgetwithoutnominationrelative'
  },
  provisionIntact:{
    U680c:'modelprovisionwatch',
    U680n:'modelalignedopening',
    U680o:'modelprovisionrelay',
    U680p:'modelprovision',
    U680q:'modelprovisionrecorded',
    U680r:'modelprovisioncomputed',
    U680s:'modelprovisionsimple',
    U680t:'modelprovisioncautious',
    U680u:'modelprovisionunpriced'
  },
  alternatives:{
    U676b:'modelregionrecorded',U676c:'modelalignedrecorded',U676d:'modelalignedcost',
    U676e:'modelalignedmatched',U676f:'modelalignedfresh',U676g:'modelalignedfirst',
    U676h:'modelalignedmatchedfresh',U676i:'modelaligned',U676j:'modelalignedcomputed'
  },
  linkage:{
    U671b:'modelmeanswithoutnominationrelative',
    U671c:'modelboundwithoutnominationrelative',
    U671d:'modelregionwithoutnominationrelative',
    U671e:'modelregionboundwithoutnominationrelative',
    U671f:'modelregioncomputedwithoutnominationrelative',
    U671g:'modelregionrecordedwithoutnominationrelative',
    U671h:'modelgroundswithoutnominationrelative',
    U671i:'modelregionwatchwithoutnominationrelative',
    U671j:'modelregionrelaywithoutnominationrelative'
  },
  deploy:{
    U671k:'contactstakes',
    U671l:'modelregionwatch',
    U671m:'modelmeans',
    U671n:'modelregionrelay',
    U671o:'modelregionbound',
    U671p:'modelregioncomputed',
    U671q:'modelregionrecorded',
    U671r:'modelbound'
  },
  observation:{
    U667b:'contactstakes',
    U667c:'modelobserver',
    U667d:'modelmeanswatch',
    U667e:'modelmeansforgetful'
  },
  privation:{
    U667f:'modelmeanswatchwithoutnominationrelative',
    U667g:'modelgroundswithoutnominationrelative',
    U667h:'modelmeansrelaywithoutnominationrelative',
    U667i:'modelmeanswithoutnominationrelative',
    U667j:'modelmeanscomputedwithoutnominationrelative',
    U667k:'modelmeansrecordedwithoutnominationrelative',
    U667l:'modelmeansfixedwithoutnominationrelative',
    U667m:'modelmeansforgetwithoutnominationrelative',
    U667n:'modelmeansforgetfulwithoutnominationrelative',
    U667o:'modelmeansrelationswithoutnominationrelative'
  },
  sharing:{
    U667d:'modelmeanswatch',
    U667p:'modelgrounds',
    U667q:'modelmeansrelay',
    U667r:'modelmeans',
    U667s:'modelmeanscomputed',
    U667t:'modelmeansrecorded',
    U667u:'modelmeansrelations'
  },
  gated:{
    U644c:'modelgrounds',
    U644h:'modelreasons',
    U644i:'modelgroundscomputed'
  },
  displaced:{
    U644d:'modelgroundswithoutnominationrelative',
    U644b:'modelreasonswithoutnominationrelative',
    U644e:'modelgroundscomputedwithoutnominationrelative',
    U644f:'modelgroundsretrievedwithoutnominationrelative',
    U644g:'modelcommitmentwithoutnominationrelative',
    U644j:'modellearningwithoutnominationrelative'
  },
  purpose:{
    U642f:'modelobserver',
    U642e:'modellearning',
    U642g:'modelcomputed'
  },
  removed:{
    U642h:'modelobserverwithoutnominationrelative',
    U642j:'modelprojectwithoutnominationrelative',
    U642k:'modelquerywithoutnominationrelative',
    U642i:'modellearningwithoutnominationrelative',
    U642l:'modelcomputedwithoutnominationrelative',
    U642m:'modelcustodywithoutnominationrelative'
  },
  intact:{U641b:'contactstakes',U641c:'modelobserver',U641d:'modelrelay',U641e:'modelcontinuity'},
  omitted:{U641f:'modelobserverwithoutnominationrelative',U641g:'modelcontinuitywithoutnominationrelative',
    U641h:'modeldirectwithoutnominationrelative'}
};

export function verifyAdvice(t,n,won){
  assert.deepEqual(Object.keys(t).sort(),Object.keys(modelCounts()).sort());
  for(const x of Object.values(t))assert(Number.isSafeInteger(x)&&x>=0);
  assert.equal(t.observations,t.offers+t.absent+t.unbound+t.open+t.limited+t.unsupported+t.repeated);
  assert.equal(t.offers,t.partial+t.complete);
  assert(t.offers>=t.agreements+t.eligible+t.protected);
  assert.equal(t.eligible,t.withheld+t.chosen);
  assert(t.issued+t.missed<=t.chosen);
  assert(t.displaced<=t.issued);
  assert(t.confirmed<=t.paired&&t.paired<=t.asks);
  assert(t.received<=n&&t.received<=t.observations);
  assert(t.issued<=t.received&&t.outside+t.issued<=t.received);
  assert(t.credits<=won&&t.own<=t.credits&&t.solved<=t.own);
  assert(t.corrected<=t.issued&&t.continued<=t.aligned);
  assert(t.inferences<=32*t.received);
  for(const [key,amount] of Object.entries({walks:8,expansions:60000,transitions:300000,
    checks:12288,queries:4}))assert(t[key]<=amount*(n+won),key);
}
function episode(dir,row){
  const {code,learning,won,levels,steps,hash,physical,reached}=row;
  const counts=learning.modelAdvice;
  const {decisions}=read(join(dir,code+'.json.gz')).receipt.unified;
  const review=decisions.map(d=>d.modeling?.question??d.restoration??null);
  const data={code,won,levels,gestures:steps.length,hash,physical,reached,
    input:digest([row.opening,row.view,row.seed,row.memoryDigest]),
    decisions:digest(row.intents),questions:digest(review),cpuUs:row.cpuUs};
  if(!counts)return data;
  verifyAdvice(counts,steps.length,won);
  for(const [key,amount] of Object.entries({walks:8,expansions:60000,transitions:300000,
    checks:12288,queries:4}))assert(counts[key]<=amount*(won+1),key);
  const selected=[],answered=[];
  for(const [i,step] of steps.entries()){
    const proposal=review[i]?.access?.model;
    const prior=review[i]?.modelReview,answer=decisions[i]?.modelReceipt?.modelAnswer;
    if(prior?.derivation||prior?.chosen||prior?.inquiry||answer?.revision||answer?.links?.length||answer?.check?.length)
      answered.push({at:i+1,level:step.level,command:step.action,point:step.point,prior,answer});
    if(!proposal)continue;
    selected.push({at:i+1,level:step.level,command:step.action,point:step.point,
      outcome:decisions[i].outcome,changed:step.changed,model:proposal});
  }
  return {...data,counts,selected,...(answered.length&&{answered})};
}

export function compareModels(root,name,definitions=trials){
  assert(Object.hasOwn(definitions,name));
  const runs=[],cases=[],pairs=[];
  let source,fingerprint;
  for(const [tag,variant]of Object.entries(definitions[name])){
    assert.match(tag,/^U[0-9]+[a-z]+$/);
    assert.match(variant,/^[a-z]+$/);
    const policy='counted-factored'+variant;
    const dir=join(root,tag+'-development','native',policy);
    const panel=read(join(dir,'panel.json.gz'));
    assert.equal(panel.manifest.policy,policy);
    assert.equal(panel.manifest.view,'native');
    assert.deepEqual(panel.rows.map(t=>t.code).sort(),cohort);
    const sample=collect(dir);
    source??=sample.manifest.source;
    fingerprint??=sample.manifest.fingerprint;
    assert.equal(sample.manifest.source,source);
    assert.equal(sample.manifest.fingerprint,fingerprint);
    const modules=Object.values(sample.modules).flat();
    const code=codeAudit('.',source,modules);
    assert.deepEqual(code.literalMatches,[]);
    const records=sample.rows.map(t=>episode(dir,t));
    const {finished,won,levels,gestures,cpuUs,undo,reset}=sample.summary;
    const counts=aggregateOnly(sample.rows,records.length).modelAdvice;
    if(counts){
      verifyAdvice(counts,gestures,won);
      for(const [key,n] of Object.entries(counts))assert.equal(n,sum(records,r=>r.counts[key]));
      if(variant.startsWith('modelobserver'))assert.equal(counts.chosen,0);
    }
    cases.push(sample.rows);
    runs.push({tag,policy,source,records,proof:sample.proof,code,counts,
      finished,won,levels,gestures,cpuUs,undo,reset});
  }
  for(const [i,left]of runs.entries())for(const [j,right]of runs.entries())if(i<j){
    const changes=cases[i].map(x=>pairing(x,cases[j].find(y=>x.code===y.code))).filter(d=>d.first);
    const gains=sum(changes,t=>Math.max(0,t.delta)),losses=sum(changes,t=>Math.max(0,-t.delta));
    assert.equal(gains-losses,right.won-left.won);
    assert.equal(sum(changes,t=>t.gestures),right.gestures-left.gestures);
    function differences(key){
      return left.records.filter(a=>a[key]!==right.records.find(b=>a.code===b.code)[key]).map(a=>a.code);
    }
    pairs.push({left:left.tag,right:right.tag,gains,losses,changes,decisions:differences('decisions'),
      questions:differences('questions'),physical:differences('physical')});
  }
  return {name,source,fingerprint,runs,pairs,scope:'Disclosed development only. No independent claim.'};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,name,target]=process.argv.slice(2);
  const result=compareModels(root,name);
  save(target,result);
  for(const r of result.runs)console.log(r.tag,r.won,r.gestures,r.counts?.issued,r.counts?.own);
}
