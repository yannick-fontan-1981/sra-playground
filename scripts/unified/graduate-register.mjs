// A win creates a review obligation, never a reward, a new teacher or
// an input to the decision procedure. Keep the original witnessed path
// even if a later policy replaces it or fails on that universe.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {resolve,basename,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {digest,evidence,read,save,selected,matchSet} from './harness.mjs';
import {experiments} from './review-subsets.mjs';
import {verifyBatches} from './transfer-score.mjs';

export const rosterFile='docs/unified/distillation/graduate-register.json';
const prefix='docs/unified/distillation/graduates/';
// Predeclared single-switch contrasts on the full population. Accept
// no arbitrary selector, source gift, individual game or level suffix.
const reversible=Object.keys(experiments);
// One predeclared factorial comparison. It is not a single-switch contrast.
const registerAndTable='counted-factoredcoupledcheckswithouttapetrialstabletrials';
const policies=['counted-factoredquestionregistry','counted-factoredusualfocus','counted-factoredrequestedfocus','counted-factoredmeasuredfocus','counted-factoredtestedfocus','counted-factoredsimplefocus','counted-factoredobserveddenials','counted-factoredscopeddenials','counted-factoredearlydenials','counted-factoredbroaddenials','counted-factoredanchoreddenials','counted-factoredcontinueddenials','counted-factoredsustaineddenials','counted-factoredpromptdenials','counted-factoredunbounddenials','counted-factoredstateddenials','counted-factoredowneddenials','counted-factoredcheckeddenials','counted-factoredoperatordenials','counted-factoredcoupledroles','counted-factoredpassiveroles','counted-factoredunaskedroles','counted-factoredamnesicroles','counted-factoredretainedroles','counted-factoredrequestedroles','counted-factoredcomposedroles','counted-factoreddeferredroles','counted-factoredseekingroles','counted-factoredstagedroles','counted-factoredindependentroles','counted-factoredcontactobserver','counted-factoredcontactauthority','counted-factoredcontactsearch','counted-factoredcontactexclusive','counted-factoredcontactrecord','counted-factoredcontactweigh','counted-factoredcontactcarry','counted-factoredcontactjoint','counted-factoredcontactjointsearch','counted-factoredcontactlessons','counted-factoredcontactmaps','counted-factoredcontactfixedscale','counted-factoredcontactpersistence','counted-factoredcontactcorroborated','counted-factoredcontactstakes','counted-factoredcontactdisputed','counted-factoredcontacttrial','counted-factoredsurfaceobserver','counted-factoredsurfaceactive','counted-factoredsurfacerecord','counted-factoredsurfacecarry','counted-factoredsurfaceproof','counted-factoredsurfacesuffix','counted-factoredsurfacerenewed','counted-factoredsurfacechance','counted-factoredmodelobserver','counted-factoredmodelrelay','counted-factoredmodelcontinuity','counted-factoredmodeldirect','counted-factoredmodelprivate','counted-factoredmodelundated','counted-factoredmodeltrace','counted-factoredmodelinitiative','counted-factoredmodelstandards','counted-factoredmodelderivation','counted-factoredmodelindependence','counted-factoredobserverroles','counted-factoredreceivedroles','counted-factoredbriefopening','counted-factoredbriefobserver','counted-factoredbriefhandover','counted-factoredextendedopening','counted-factoredextendedobserver','counted-factoredextendedhandover','counted-factoredrenewedsigns','counted-factoredrenewedlocal','counted-factoredrenewedwait','counted-factoreddistinctsigns','counted-factoredparallelsigns','counted-factoredattestedsigns','counted-factoredreversedbinding','counted-factoredlatentbinding','counted-factoredloosebinding','counted-factoredbindingreview','counted-factoredjointbinding','counted-factoredrowbinding','counted-factorednamedbinding','counted-factoredbindinghandover','counted-factoredrelationalunverified','counted-factoredrelationalhandover','counted-factoredrelationalexchange','counted-factoredrelationalconstant','counted-factoredrelationalrebuild','counted-factoredrelationalpeers','counted-factoredrelationalreview','counted-factoredrelationalclosure','counted-factoredrelationaldirect','counted-factoredrelationalfresh','counted-factoredrelationalfixed','counted-factoredpeerdeviation','counted-factoredpeerintervention','counted-factoredpeerresolution','counted-factoredcohortreview','counted-factoredcohortprobe','counted-factoredcohortclosure','counted-factoredsharedobligations','counted-factoredsharedrecovery','counted-factoredcontinuityproof','counted-factoredoccasionread','counted-factoredoccasionuse','counted-factoredoccasionliteral','counted-factoredreturndue','counted-factoredreturncertain','counted-factoredreturnintegrated','counted-factoredreturnfrugal','counted-factoredreturnproof','counted-factoredreturninspect','counted-factoredreturnunanimous','counted-factoredreturnonce','counted-factoredreturnjoint','counted-factoredreturneffect','counted-factoredreturnquiet','counted-factoredreturnstate','counted-factoredreturnomit','counted-factoredreturncontrast','counted-factoredneedcontrast','counted-factoredneedrecord','counted-factoredneeddetour','counted-factoredneedunread','counted-factoredneedrenew','counted-factoredneedshort','counted-factoredneedtrace','counted-factoredneedplan','counted-factoredneedpassive','counted-factoredneednoinverse','counted-factoredneednomeans','counted-factoredneedforget','counted-factoredneedbreadth','counted-factoredneedlow','counted-factoredneedhigh','counted-factoredsilentparticipants','counted-factoredsharedparticipants','counted-factoredsingleparticipant','counted-factoredinquiryscope','counted-factoredinquiryfixed','counted-factoredinquiryuse','counted-factoredinquirywiden','counted-factoredscopewitness','counted-factorednonewitness','counted-factoredrequirereading','counted-factoredrecallreading','counted-factoredprojectwitness','counted-factoredstorewitness','counted-factoredreversewitness','counted-factoredstrictwitness','counted-factoredfixedwitness','counted-factoredreadpaid','counted-factoredusepaid','counted-factoredpastpaid','counted-factoredmorepaid','counted-factoredmixedpaid','counted-factoredsizepaid','counted-factoredstudyreuse','counted-factoredcontinuereuse','counted-factoredpastreuse','counted-factoredoppositereuse','counted-factoredchangedreuse','counted-factoredobservepeer','counted-factoredcreditedpeer','counted-factoredcurrentpeer','counted-factoredcombinedpeer','counted-factoredinspectrecipient','counted-factoredemergingrecipient','counted-factoredanyrecipient','counted-factoredunchangedrecipient','counted-factoredpriorrecipient','counted-factoredtraceorderplans','counted-factoredstudyorderpair','counted-factoreddecideorderpair','counted-factoredpresentorderpair','counted-factoredpossibleorderpair','counted-factoredeffectorderpair','counted-factoredstudyoperand','counted-factoredeffectoperand','counted-factoredinputoperand','counted-factoredjointoperand','counted-factoredearlyoperand','counted-factoredmixedoperand','counted-factoredwidepurpose','counted-factoredprojectpurpose','counted-factoredmarkpurpose','counted-factoredfollowpurpose','counted-factoredreadpurpose','counted-factoredpurposestudy','counted-factoredapplypurpose','counted-factoredextendpurpose','counted-factoredinventpurpose','counted-factoredinferpurpose','counted-factoredrankarguments','counted-factorednewarguments','counted-factoredargumentstudy','counted-factoredbindarguments','counted-factoredexpandarguments','counted-factoredlinkarguments','counted-factoredcreditmatch','counted-factoredcreditagreement','counted-factoredfixedsupport','counted-factoredsurfacealone','counted-factoredfullvisibility','counted-factoredmovableconditions','counted-factoredaligntests','counted-factoredverifyalignment','counted-factoredconditionalinstrument','counted-factoredcontactalternatives','counted-factoredremembercontrols','counted-factoredvariablepartners','counted-factoredtestopportunities','counted-factoredsharedvisits','counted-factoredgroupedparticipants','counted-factoreddistinctparticipants','counted-factoredreconsiderform','counted-factoredpursueopportunities','counted-factoredjointoutcomes','counted-factoredcombinedonly','counted-factoredinspectdomains','counted-factoredextendeddomains','counted-factoredforgetarrival','counted-factoredsurveyforgetting','counted-factoredsurveyafterlearning','counted-factoredinstrumentsalone','counted-factoredprojectparticipant','counted-factoredprojectrelations','counted-factoredprojectboth','counted-factoredparticipanttrial','counted-factoredscopedperiods','counted-factoredlocalperiods','counted-factoredjointperiods','counted-factoredfactorperiods','counted-factoredneutralperiods','counted-factoredrecordperiods','counted-factoredsingleperiod','counted-factoredcomposeperiods','counted-factoredconditionalperiods','counted-factoredpersistentmeans','counted-factoredpersistentsource','counted-factoreddelayedretry','counted-factoredconsistentmeans','counted-factoredconsistentorigin','counted-factoredconsistentsource','counted-factoredcalibratedsource','counted-factoredcalibratedmeans','counted-factoredcontextretry','counted-factoredrelationalmeans','counted-factoredreuseconditions','counted-factoredreusecapability','counted-factoredseekcapability','counted-factorednewcapability','counted-factoredacquirecapability','counted-factoredproberequirement','counted-factoredapplyrequirement','counted-factoredworldrequirement','counted-factoredpreservecontact','counted-factoredpreservedestination','counted-factoredpreserveactivation','counted-factoredpreservearrival','counted-factoredexamineapproach','counted-factoredfunctioncontacts','counted-factoredfunctiondestination','counted-factoredfunctionactivation','counted-factoredfunctionarrival','counted-factoredearlycontacts','counted-factoredreviewsearch','counted-factoredreviewbranches','counted-factoredreviewcontext','counted-factoredearlysearch','counted-factoredreviewdestination','counted-factoredreviewarrival','counted-factoredreviewactivation','counted-factoredwatchcontext','counted-factoredrevisecontext','counted-factoredsourcecontext','counted-factoredweighedcontext','counted-factoredpooledcontext','counted-factoredlocalcontext','counted-factoredsustainedarrival','counted-factoredsustainedvisits','counted-factoredlastingarrival','counted-factoredlastingvisits','counted-factoredinspectedsustain','counted-factoredguardedarrival','counted-factoredguardedvisits','counted-factoredinspectedguard','counted-factoredinspectedarrival','counted-factoredearlierarrival','counted-factoredearliervisits','counted-factoredaffordablearrival','counted-factoredorderedarrival','counted-factoredorderedvisits','counted-factoredrecalledarrival','counted-factoredattestedarrival','counted-factoredrecalledvisits','counted-factoredscopedarrival','counted-factoredquestionedarrival','counted-factoredquestionedvisits','counted-factoredisolatedcombined','counted-factoredshiftedarrival','counted-factoredcombinedarrival','counted-factoredcombinedvisits','counted-factoredcontinuityvisits','counted-factoredcontinuityarrival','counted-factoredpossiblearrival','counted-factoredlocalcontinuity','counted-factoredrelationalrecourse','counted-factoredstalledrecourse','counted-factoredheldarrival','counted-factoredpreparedvisits','counted-factoredrebuiltarrival','counted-factoredisolatedarrival','counted-factoredmovinggoals','counted-factoredquestiongoals','counted-factoredcompetinggoals','counted-factoredadditionalgoals','counted-factoredmixedgoals','counted-factoredchannelrecourse','counted-factoredchangingoperations','counted-factoredprojectedeffect','counted-factoredrevisedeffect','counted-factoredinvestigatedeffect','counted-factoredstalledeffect','counted-factoredrelativeeffects','counted-factoredawareframes','counted-factoredpartsrestoration','counted-factoredreceiverparts','counted-factoredcommittedrestoration','counted-factoredreceivercommitment','counted-factoredreceiverrestoration','counted-factoredreceiverquestions','counted-factoredreceiverpaths','counted-factoredanchoredcontrols','counted-factoredrepeatedrestoration','counted-factoredlearnedframe','counted-factoredinquiredframe','counted-factoredpreservedinduction','counted-factoredarchivedcontingency','counted-factoredactiverestoration','counted-factoredstaticmask','counted-factoredmovingframe','counted-factoredcomparativeboth','counted-factoredcomparativelive','counted-factoredcomparativeprior','counted-factoredjointcontrolswithoutcoverageinputs','counted-factoredarchivedactivation','counted-factoredsignalarchive','counted-factoredcontingentactivation','counted-factoredcontingentinduction','counted-factoredprefixactivation','counted-factoredprefixlocal','counted-factoredverifiedlocal','counted-factoredverifiedactivation','counted-factoredfixedfrontier','counted-factoredsilentfrontier','counted-factoredopenfrontier','counted-factoredpairedactivation','counted-factoredcircuitactivation','counted-factoredreturninduction','counted-factoredreturnactivation','counted-factoredactiveinduction','counted-factoredstudyactivation','counted-factoredtestactivation','counted-factoredadaptactivation','counted-factoredinducedactivation','counted-factoredrelativeactivation','counted-factoredsilentactivation','counted-factoredfixedactivation','counted-factoredrecoverdestination','counted-factoredinfervacancy','counted-factoredmaskdestination','counted-factoredguardedinputs','counted-factoredjointprojection','counted-factoredprojectedroles','counted-factoredprojectedinquiry','counted-factoredprojectedtransfer','counted-factoreddiscoverroles','counted-factoredprobingroles','counted-factoredreboundroles','counted-factoredpairedcontrols','counted-factoredjointcontrols','counted-factoredrolecontrols','counted-factoredcenteredrecall','counted-factoredpreferencerecall','counted-factoredoffsetcompass','counted-factoredsemanticsearch','counted-factoredroutepermission','counted-factoredroutedetours','counted-factoredearnedroute','counted-factoredimaginesurface','counted-factoredextendsupport','counted-factoredsurfaceinquiry','counted-factoreddeferredquestions','counted-factoredcontactexperiments','counted-factoredobservedcontact','counted-factoredlearnedcontact','counted-factoredprojectedchoice','counted-factoredrelativeedits','counted-factoredsweepescape','counted-factoredroutineescape','counted-factoredsharedroute','counted-factoredmeasuredroute','counted-factoredreservedarrival','counted-factoredarrivalopportunity','counted-factoredconditionalarrival','counted-factoredguardedsuccess','counted-factoredcontactintent','counted-factoredsuccessgrammar','counted-factoredeffectcontrast','counted-factoredactiontransport','counted-factoredrolecomparison','counted-factoredfunctionalunion','counted-factoredfunctionallive','counted-factoredfunctionalprior','counted-factoredfunctionalorder','counted-factoredfunctionalroles','counted-factoredlocations','counted-factoredmeaningfrozen','counted-factoredmeaningbranches','counted-factoredmeaninglocal','counted-factoredterminalboth','counted-factoredterminalgrowth','counted-factoredchoiceboth','counted-factoredchoicegrowth','counted-factoredchoiceprior','counted-factoredchoicecontrol','counted-factoredobligationtours','counted-factoredsupportplans','counted-factoredconditionalworlds','counted-factoredpossibilities','counted-factoredpartialunits','counted-factoredunitchecks',registerAndTable,'counted-factoredreturnchecks','counted-factoredcoupledchecks',...reversible.map(k=>'counted-factoredcoupledcheckswithout'+k),'counted-factoredtabletrials','counted-factoredtapetrials','counted-factoredmobilitytrials','counted-factoredsequencetrials','counted-factoredscopedprograms','counted-factoredtimeconditions','counted-factoredepisodetests','counted-factoredserviceconditions','counted-factoredvisibleprofiles','counted-factoredframecomparisonswithoutconfirmations','counted-factoredframecomparisonswithouteffortnet','counted-factoredneedchoice','counted-factoredneedstudy','counted-factoredconsumers','counted-factoredlatticeviews','counted-factoredframecomparisons','counted-factoredeffortnet','counted-factoredoperatorvisits','counted-factoredpairedroutes','counted-factoredsampling','counted-factoredliveconnections','counted-factoredretainedcredits','counted-factoredcopycredits','counted-factoredextrapolations','counted-factoredobservations','counted-factoredenclosures','counted-factoredsignaltests','counted-factoredorderedanalogies','counted-factoredlikeness','counted-factoredpulses','counted-factoredreservations','counted-factoredprecursors','counted-factoredbalances','counted-factoreddrifts','counted-factoredlicensed','counted-factoredlicensedwithoutlicensed','counted-factoredlayerlaws','counted-factoredwitnessed','counted-factoredwitnessedwithoutaccesslaws','counted-factoredsurveys','counted-factoredcontactlaws','counted-factoredstocklaws','counted-factoredrounds','counted-factoredaccesslaws','counted-factoredmarginals','counted-factoredvectors','counted-factoredsamples','counted-factoredjourneys','counted-factoredrolesets','counted-factoredexpanded','counted-factoredadaptive','counted-factoredrebindonly','counted-factoredrevisiononly','counted-factoredvariablecontrols','counted-factoredstaticcontrols','counted-factoredreadability','counted-factoredselfauditwithoutreadhistory','counted-factoredselfaudit','counted-factoredcontinuations','counted-factoredaccesschanges','counted-factoredfuturechoice','counted-factoredpossibleuses','counted-factoreddeferreduses','counted-factoredpossibleends','counted-factoredturninquiry','counted-factoredfunctioninquiry','counted-factoredrivalgoals','counted-factoredwidescope','counted-factoredsparseinputs','counted-factoredcontents','counted-factoredretestmeaning','counted-factoredmeanings','counted-factoredbranchchoices','counted-factoredobjectvotes','counted-factoredpeereffects','counted-factoredobservedbranches','counted-factoredconditionaltests','counted-factoredcontingent','counted-factoredtargetclasses','counted-factoredtestedlessons','counted-factoredactionlessons','counted-factoredresidualtests','counted-factoredlastconditions','counted-factoredpushsupports','counted-factoredocclusiontests','counted-factoredregistertests','counted-factoredcrossmotions','counted-factoredtrendtests','counted-factoredfieldtests','counted-factoredscaffold','counted-factoredfacetests','counted-factoredholdchange','counted-factoredsurvivors','counted-factoredrefocus','counted-factoredtesttimes','counted-factoredhandoverchecks','counted-factoreddetailcuts','counted-factoredallchannels','counted-factoredregistersupply','counted-factoredcontinuedsupply','counted-factoredbackwardsupply','counted-factoredpricedorders','counted-factoredreceivers','counted-factoredtotalcost','counted-factoredacquisitions','counted-factoredtrackedroles','counted-factoredresumption','counted-factoredreentries','counted-factoreddetours','counted-factoredconfigurations','counted-factoreddesignation','counted-factoredtraversals','counted-factoredprerequisites','counted-factoredhandoffs','counted-factoredreentry','counted-factoredexpenses','counted-factoredstrokes','counted-factoredperformers','counted-factoredredirection','counted-factoredrepricing','counted-factoredpriorcosts','counted-factoredpostconditions','counted-factoredbackcast','counted-factoredobligations','counted-factoredeffort','counted-factorednested','counted-factoreddials','counted-factoredwarrants','counted-factoredprecautions','counted-factoredportability','counted-factoredconduits','counted-factoredrestorations','counted-factoredinquiries','counted-factoredsuffixes','counted-factoredclauses','counted-factoredprograms','counted-factoredcomparisons','counted-factoredscope','counted-factoredintervals','counted-factoredrelays','counted-factoredhandover','counted-factoredcores','counted-factoredsafeviews','counted-factoredwindows','counted-factoredversions','counted-factoredexclusions','counted-factoredcontracts','counted-factoredregisters','counted-factoredcrossing','counted-factoredlattice','counted-factoredpolysemy','counted-factoredwitnesses','counted-factoredaliases','counted-factoredsettings','counted-factoredcommands','counted-factoredrelabel','counted-factoredaddress','counted-factoredinterchange','counted-factoredmaterial','counted-factoredreadiness','counted-factoredcovariation','counted-factoredattribution','counted-factoredexperiment','counted-factoredmorphology','counted-factoredinscription','counted-factoredgrammar','counted-factoredreveal','counted-factoredlexicon','counted-factoredcompass','counted-factoredfield','counted-factoredindication','counted-factoredrelative'];
export function enrolledPolicy(arms){
 return policies.find(p=>arms.some(a=>a.manifest.view==='native'&&a.manifest.policy===p));
}
export const supportedPolicy=p=>policies.includes(p);

export function partition(){
 const {rows}=read(evidence+'U146s-inventory.json');
 matchSet(rows,selected.all);
 const initial=read(evidence+'U60-mentors.json.gz');
 matchSet(initial,rows.filter(r=>r.teacher).map(r=>r.code));
 return {teachers:digest(initial),roles:new Map(rows.map(r=>[r.code,r]))};
}
export function enroll(old,records,wave,roles){
 const entries=new Map(old.map(e=>[e.code,e]));
 assert.equal(entries.size,old.length);
 const added=[];
 for(const record of records){
   const {code,levels,won,finished,hash,steps,opening}=record;
   const role=roles.get(code);
   assert(role);assert.equal(levels,role.levels);
   assert.equal(finished,won===levels);
   if(role.teacher||!finished)continue;
   const existing=entries.get(code);
   if(existing){
     assert.equal(existing.levels,levels);
     assert.equal(existing.opening,opening);
     if(existing.tag===wave.tag){
       assert.equal(existing.hash,hash);
       assert.equal(existing.source,wave.source);
     }
     continue;
   }
   const entry={code,kinship:role.kinship,levels,steps:steps.length,hash,opening,...wave};
   entries.set(code,entry);
   added.push(code);
 }
 return {added,entries:[...entries.values()].sort((a,b)=>a.code.localeCompare(b.code,'en'))};
}
export function loadRegister(){
 const {entries,teachers,proof}=read(rosterFile);
 assert.equal(proof,digest([teachers,entries]));
 const fixed=partition();
 assert.equal(teachers,fixed.teachers);
 for(const e of entries){
   const r=fixed.roles.get(e.code);
   assert(r&&!r.teacher&&r.levels===e.levels&&r.kinship===e.kinship);
 }
 matchSet(entries,entries.map(e=>e.code));
 return entries;
}
// pending() tracks the historical single-anchor dossiers only.
// File presence is triage. The HID ledger validates the ordered entries.
export function missingJournals(entries) {
 return entries.filter(t=>!existsSync('docs/unified/distillation/hid/'+t.code+'.jsonl')).map(t=>t.code);
}
export function pending(entries){
 return entries.filter(t=>!existsSync(prefix+t.code+'.json')).map(t=>t.code);
}
export function register(out,panel,batches,at=new Date().toISOString()){
 const code=/^(U[0-9]+[a-zA-Z0-9-]*|M[0-9]+)-results\.json\.gz$/.exec(basename(out));
 if(!code||resolve(dirname(out))!==resolve(evidence))return;
 const policy=enrolledPolicy(panel.arms);
 if(!policy)return;
 const arm=panel.arms.find(a=>a.manifest.view==='native'&&a.manifest.policy===policy);
 if(!arm)return;
 const {roles,teachers}=partition();
 const grouped=batches??[arm.rows.map(r=>r.code)];
 verifyBatches(arm,grouped);
 const old=existsSync(rosterFile)?loadRegister():[];
 const next=enroll(old,arm.rows,{tag:code[1],recordedAt:new Date(at).toISOString(),
   source:arm.manifest.source,policy,receipt:digest(arm.proof),batchSizes:grouped.map(t=>t.length)},roles);
 if(next.added.length){
   const {entries}=next;
   save(rosterFile,{teachers,entries,proof:digest([teachers,entries])});
 }
 return {added:next.added,registered:next.entries.length,awaitingReview:pending(next.entries),awaitingHIDJournal:missingJournals(next.entries)};
}
export function verifiedSources(entries=loadRegister()){
 const records=new Map();
 for(const [tag,group]of Object.entries(Object.groupBy(entries,r=>r.tag))){
   const panel=read(evidence+tag+'-results.json.gz');
   const arm=panel.arms.find(a=>a.manifest.policy===group[0].policy&&a.manifest.view==='native');
   let i=0;
   const batches=group[0].batchSizes.map(n=>arm.rows.slice(i,i+=n).map(r=>r.code));
   const lookup=verifyBatches(arm,batches);
   for(const e of group){
     const r=lookup.get(e.code);
     assert(r.finished&&r.state==='WIN');
     assert.equal(e.receipt,digest(arm.proof));
     assert.equal(r.intents.length,r.steps.length);
     assert.equal(r.steps.length,e.steps);
     for(const key of ['policy','levels','hash','opening','source'])assert.equal(e[key],r[key]);
     records.set(r.code,r);
   }
 }
 return entries.map(t=>records.get(t.code));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [file,at]=process.argv.slice(2);
 if(file){
   const result=register(file,read(file),undefined,at);
   assert(result,'Expected a checked native common-pilot archive under evidence/');
   console.log(result);
 }else{
   const entries=loadRegister(),records=verifiedSources(entries);
   console.log({registered:records.length,awaitingReview:pending(entries),awaitingHIDJournal:missingJournals(entries)});
 }
}
