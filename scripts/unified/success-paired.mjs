// Paired comparisons on successes only. The treatment and withdrawal must
// receive the same initial observation, command budget and transferred bank.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,check,digest,matchSet,sum} from './harness.mjs';
import {inspect} from './panel.mjs';
import {successes} from './admitted-games.mjs';
const views=['native','transpose','combined'];
export const series={
  U211e:['factoredwindows','revisionhistory',['LS19','LS20','PORT','CAVA']],
  U211g:['factoredcores','localcores',['DIM6']],
  U211i:['factoredhandover','transferstance',['SS07','SS10','SS11','SS18']],
  U211p:['factoredintervals','intervalproof',['AS66','GRAV']],
  U211q:['factoredscope','scopeprobe',['FT09','DNOI','SYME']],
  U211r:['factoredcomparisons','pairedcauses',['CATR','LOGI','PIPE']],
  U211s:['factoredprograms','programproof',['CATR','LOGI','PIPE']],
  U211t:['factoredclauses','componentproof',['CATL','SEQN','MIND','LOGI']],
  U211u:['factoredsuffixes','suffixproof',['CRAF','RECR','DICO']],
  U211v:['factoredinquiries','inquiryproof',['GRIL','DICO']],
  U211w:['factoredrestorations','returnproof',['GRIL']],
  U211x:['factoredconduits','conduitproof',['HOLE']],
  U211y:['factoredportability','scopepriors',['HOLE']],
  U211ya:['factoredprecautions','warrantproof',['HOLE']],
  U211yb:['factoredwarrants','risksupport',['HOLE']],
  U211z:['factoreddials','cycleproof',['TR87']],
  U212b:['factorednested','nestproof',['HANO']],
  U212c:['factoredeffort','preparationcost',['HANO']],
  U212d:['factoredobligations','jointdemand',['HANO']],
  U212f:['factoredbackcast','fixedinputs',['GLOB']],
  U212g:['factoredpostconditions','finalrequirements',['GLOB','LP85']],
  U212h:['factoredpostconditions','finalrequirements',['GLOB','LP85']],
  U212i:['factoredpriorcosts','dualestimate',['LP85']],
  U212j:['factoredrepricing','recompute',['LP85']],
  U212k:['factoredredirection','vacancies',['SB26']],
  U212l:['factoredperformers','performerproof',['RSWP']],
  U212m:['factoredstrokes','orderproof',['SC25']],
  U212n:['factoredexpenses','availablebalance',['SC25']],
  U212p:['factoredreentry','readagain',['MEMO']],
  U212q:['factoredhandoffs','horizonrisk',['FITE']],
  U212r:['factoredprerequisites','supportrecheck',['SKBN']],
  U212s:['factoredtraversals','crosslayer',['COMB']],
  U212t:['factoreddesignation','pathtarget',['AMZE','ZIPP']],
  U213a:['factoredconfigurations','conditionedrevision',['PORT']],
  U213b:['factoreddetours','afterdetour',['LS19','LS20']],
  U213c:['factoredreentries','uncovered',['LS19','LS20']],
  U213d:['factoredresumption','suspended',['LS19','LS20']],
  U213e:['factoredtrackedroles','rolegrounding',['LS19','LS20']],
  U213f:['factoredacquisitions','independentdelivery',['LS19','LS20']],
  U213h:['factoredtotalcost','wholeorder',['LS19','LS20']],
  U213i:['factoredreceivers','aperturegroup',['LS19','LS20']],
  U213j:['factoredpricedorders','futurestock',['LS19','LS20']],
  U213k:['factoredbackwardsupply','supplybounds',['LS19','LS20']],
  U213l:['factoredcontinuedsupply','repriceorder',['LS19','LS20']],
  U213m:['factoredregistersupply','reregister',['LS19','LS20']],
  U213n:['factoredallchannels','commonprobe',['ONDE']],
  U213q:['factoreddetailcuts','rivaldetail',['REWI','MEMO']],
  U213r:['factoredhandoverchecks','reactiontime',['CONN']],
  U213s:['factoredtesttimes','datetests',['REGN']],
  U213t:['factoredrefocus','focustests',['DAME']],
  U213u:['factoredsurvivors','residualtests',['DAME']],
  U213v:['factoredholdchange','stationtests',['DAME']],
  U213x:['factoredfacetests','facetrials',['ISOS']],
  U213y:['factoredscaffold','omitprops',['ISOS']],
  U214a:['factoredfieldtests','fieldcontrasts',['SERI']],
  U214b:['factoredtrendtests','trendtrials',['SERI']],
  U214c:['factoredcrossmotions','crosstrials',['SERI']],
  U214e:['factoredregistertests','registertrials',['STCK']],
  U214f:['factoredocclusiontests','occludedparts',['STCK']],
  U214g:['factoredpushsupports','backwardcontacts',['STCK']],
  U214h:['factoredlastconditions','prefixcredits',['STCK']],
  U215a:['factoredresidualtests','additionalinputs',['RSWP','DNOI','FT09']],
  U216b:['factoredactionlessons','learnedinputs',['HANO','LP85','MIND','SB26']],
  U216c:['factoredtestedlessons','testedinputs',['HANO','LP85','MIND','SB26']],
  U216f:['factoredtargetclasses','classlessons',['HANO','LP85','MIND','SB26']],
  U217e:['factoredcontingent','replyplans',['MIND','REGN']],
  U218d:['factoredconditionaltests','antecedenttests',['HANO','LP85','MIND','SB26']],
  U220a:['factoredobservedbranches','pointbranches',['AMZE','GLOB','PIPE','REWI']],
  U220e:['factoredpeereffects','peerlessons',['AMZE','GLOB','PIPE','REWI']],
  U221d:['factoredobjectvotes','orderlessons',['AMZE','GLOB','PIPE','REWI']],
  U224c:['factoredbranchchoices','routevotes',['LS19','LS20','PORT','SKBN','SS09']],
  U225f:['factoredmeanings','inputmeaning',['AS66','FITE','PORT','SEQN','SS08','SS11','TR87']],
  U226a:['factoredretestmeaning','contradictedinputs',['AS66','FITE','PORT','SEQN','SS08','SS11','TR87']],
  U227b:['factoredcontents','movingset',['HANO','RSWP','SB26']],
  U228a:['factoredsparseinputs','coverageinputs',['AS66','FITE','PORT','SEQN','SS02','SS03','SS04','SS08','SS11','TR87']],
  U230a:['factoredwidescope','broadscope',['DNOI','FT09','SYME','LOGI','GRAV','AS66','HDLE','HDL2']],
  U233b:['factoredrivalgoals','singlegoal',['SYME','DNOI','FT09','TR87','CAVA','RLAI','RSRV']],
  U239a:['factoredfunctioninquiry','functionquestion',['DIM6','SS02','SS08','SS18','SEQN','LS20','SKBN','TR87']],
  U241a:['factoredturninquiry','turnquestion',['AS66','DIM6','SEQN','SS03','SS04','SS07','SS08','TR87']]
};
export function pack(dir,policies,cohort){
  const trials=[];
  for(const view of views)for(const policy of policies){
    const base=join(dir,view,policy);
    const {manifest,rows}=read(join(base,'panel.json.gz'));
    const {runs}=read(join(base,'checked.json.gz'));
    matchSet(rows,cohort);
    for(const row of rows){
      assert(successes.includes(row.code));
      const packet=read(join(base,row.code+'.json.gz'));
      assert.deepEqual(inspect(packet,manifest),row);
      const r=packet.receipt;
      trials.push({row,proof:runs.find(t=>t.code===row.code),memory:r.memoryDigest,
        decisions:r.unified.decisions});
    }
  }
  return trials;
}
const events=a=>Object.fromEntries(Object.entries(Object.groupBy(a,t=>t.event)).map(([k,v])=>[k,v.length]));
export function readings(a){
  const p=a.map(t=>t.modeling?.question),r=a.map(t=>t.modelReceipt);
  const shifts=p.flatMap(t=>t?.inference?.handover??[]);
  const tests=shifts.flatMap(t=>t.trials);
  const gaps=p.flatMap((t,i)=>{
    const issue=t?.inference?.protection;
    if(!issue)return [];
    return issue.tested.map(q=>({i,kind:q.kind,before:q.proof.before.peak,possible:q.proof.upper,
      lower:q.proof.lower,proven:q.proof.proven,changed:issue.replaced,
      verified:r[i]?.inference?.ok,expanded:q.proof.expanded}));
  });
  const features=r.flatMap(t=>t?.inference?.imagesTest??[]);
  const effects=r.flatMap((t,i)=>p[i]?.calculation?.facets?.locator?[t.accord?.facets?.effect]:[]);
  const targets=p.flatMap(t=>t?.calculation?.facets?.requirement??[]);
  const pairings=p.flatMap(t=>t?.spatial?.pairs??[]);
  const conditions=r.flatMap(t=>t?.accord?.facets?.conditions??[]);
  const views=r.map(t=>t?.inference?.profile).filter(Boolean);
  const stock=r.map(t=>t?.delivery?.allocation?.witness).filter(Boolean);
  return {
    ...stock.length&&{stock:{movements:stock.filter(t=>t.kind==='move').length,
      exchanges:stock.filter(t=>t.kind==='exchange').length,
      aligned:stock.filter(t=>t.mode==='aligned').length,centred:stock.filter(t=>t.mode==='centred').length,
      supported:stock.filter(t=>t.confirms).length,conflicts:stock.filter(t=>t.confirms===false).length,
      undetermined:stock.filter(t=>t.confirms==null).length}},
    ...r.some(t=>t?.keyStudy)&&{identification:{
      tests:r.filter(t=>t?.keyStudy?.pressed).length,restored:r.filter(t=>t?.keyStudy?.exact).length,
      changes:r.filter(t=>t?.keyStudy?.changed).length,failures:r.filter(t=>t?.keyStudy?.matched===false).length}},
    ...p.some(t=>t?.meaning)&&{meaning:{
      offered:p.filter(t=>t?.meaning).length,named:p.filter(t=>t?.meaning?.key).length,
      revisions:p.filter(t=>t?.meaning?.revised).length,tested:r.filter(t=>t?.naming).length}},
    ...p.some(t=>t?.branchChoice)&&{directions:{
      compared:p.filter(t=>t?.branchChoice).length,revisions:p.filter(t=>t?.branchChoice?.switch).length,
      observed:r.filter(t=>t?.branchResult).length,matched:r.filter(t=>t?.branchResult?.matched).length,
      credit:r.filter(t=>t?.branchResult?.credit).length}},
    ...p.some(t=>t?.selection)&&{orders:{
      compared:p.filter(t=>t?.selection).length,revisions:p.filter(t=>t?.selection?.switch).length,
      observed:r.filter(t=>t?.orderResult).length,changed:r.filter(t=>t?.orderResult?.respond).length,
      credit:r.filter(t=>t?.orderResult?.credit).length}},
    ...p.some(t=>t?.peerForecast)&&{siblings:{
      forecasts:p.filter(t=>t?.peerForecast).length,revised:p.filter(t=>t?.peerChoice).length,
      checked:r.filter(t=>t?.peerResult).length,active:r.filter(t=>t?.peerResult?.respond).length,
      distinct:r.filter(t=>t?.peerResult?.distinct).length,confirmed:r.filter(t=>t?.peerResult?.matched).length,
      novelConfirmed:r.filter(t=>t?.peerResult?.novelMatched).length}},
    ...p.some(t=>t?.sequence?.condition)&&{availability:{
      observed:r.filter(t=>t?.sequence?.condition).length,
      confirmed:r.filter(t=>t?.sequence?.condition?.matched).length,
      tested:p.filter(t=>t?.sequence?.condition?.label&&t.sequence.condition.label!=='unseen').length,
      reopened:p.filter(t=>t?.sequence?.condition?.reopen).length,
      dependent:p.filter(t=>t?.experiment?.stage==='together'&&t.experiment.question?.point).length}},
    ...p.some(t=>t?.inference?.contingent||t?.inference?.experiment?.contingent)&&{
      contingent:p.flatMap(t=>{
        const q=t?.inference;
        const c=q?.contingent,g=q?.experiment?.contingent;
        if(c)return [{law:q.law,alternatives:q.possible,status:c.status,price:c.plan?.worst??null,change:c.changed}];
        if(g)return [{law:q.law,alternatives:g.sample,status:g.all.status,price:g.all.plan?.worst??null,
          subset:g.subset?.plan?.support??0,change:q.experiment.preferred!==g.prior}];
        return [];
      }),replies:r.flatMap(t=>t?.inference?.branch?.supported??[])},
    ...p.some(t=>t?.classForecast)&&{classForecasts:p.filter(t=>t?.classForecast).length,
      classRevisions:p.filter(t=>t?.classLesson).length,
      classTested:r.filter(t=>t?.classResult).length,classSupported:r.filter(t=>t?.classResult?.matched).length},
    ...gaps.length&&{gaps},
    ...tests.length&&{transfers:tests.length,need:tests.filter(t=>t.needed).length,
      saved:sum(shifts,t=>t.shorter),interrupted:tests.filter(t=>t.free.status==='limit').length},
    ...features.length&&{maps:features.length,separated:features.filter(t=>t.separated).length},
    ...effects.length&&{effects:effects.length,role:effects.filter(t=>t?.axis).length,
      precise:effects.filter(t=>t?.exact).length},
    ...targets.length&&{demands:targets.length,masked:targets.filter(t=>!t.visible).length,
      fromPath:targets.filter(t=>t.returnToView).length},
    ...pairings.length&&{pairings:events(pairings)},
    ...conditions.length&&{conditions:events(conditions)},
    ...views.length&&{positions:views.length,located:views.filter(t=>t.core!=null).length,
      core:views.filter(t=>t.confirmed).length,transfers:views.filter(t=>t.transfer).length,
      transferred:views.filter(t=>t.transfer?.matched).length,
      gate:views.filter(t=>t.links.some(l=>l.shift)).length,
      appearance:views.filter(t=>t.links.some(l=>l.visible&&!l.shift)).length,
      contradiction:views.filter(t=>t.links.some(l=>l.shift!==l.want)).length}
  };
}
export function evaluate(data,policies,cohort){
  assert.equal(data.length,policies.length*views.length*cohort.length);
  const results=[];
  for(const code of cohort)for(const view of views){
    const [a,b]=policies.map(p=>data.find(t=>t.row.code===code&&t.row.view===view&&t.row.policy===p));
    assert(a&&b&&a.memory&&a.row.source);
    for(const t of [a,b]){
      check(t.row);
      assert.equal(t.row.audit,digest(t.decisions));
      assert.equal(t.proof.hash,t.row.hash);
      assert.equal(t.proof.count,t.row.steps.length);
      assert.equal(t.proof.won,t.row.won);
    }
    assert.equal(a.memory,b.memory);
    assert.equal(a.row.opening,b.row.opening);
    assert.equal(a.row.source,b.row.source);
    results.push({code,view,levels:b.row.levels,won:[a.row.won,b.row.won],
      steps:[a.row.steps.length,b.row.steps.length],cpuUs:[a.row.cpuUs,b.row.cpuUs],
      same:a.row.hash===b.row.hash,prior:readings(a.decisions),active:readings(b.decisions)});
  }
  return {source:data[0].row.source,policies,tests:data.length,
    finishes:data.filter(t=>t.row.won===t.row.levels).length,
    credits:sum(data,t=>t.row.won),gestures:sum(data,t=>t.proof.count),
    different:results.filter(t=>!t.same).length,results,chain:digest(data)};
}
if(import.meta.main){
  const [op,tag,dir]=process.argv.slice(2);
  const [name,disable,games]=series[tag];
  const path=evidence+tag+'-paired.json';
  const v='counted-'+name,policies=[v+'without'+disable,v];
  const data=op==='--write'?pack(dir,policies,games):read(path+'.gz');
  const report=evaluate(data,policies,games);
  if(op==='--write'){
    save(path+'.gz',data);save(path,report);
  }else{
    assert.equal(op,'--check');
    assert.deepEqual(report,read(path));
  }
  const {results,...counts}=report;
  console.log(counts);
}
