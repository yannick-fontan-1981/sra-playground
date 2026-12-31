// Offline examiner. Compare the entire frozen population. Only a verified
// complete solution may cross back into the development workspace.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,dirname,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
import {digest,evidence,read,save,selected,matchSet,totals} from './harness.mjs';
import {collect,joint} from './factored-results.mjs';
import {loadRegister,register,supportedPolicy} from './graduate-register.mjs';
import {verifyArm,roster} from './transfer-score.mjs';
import {trainingPacket} from './panel.mjs';
import {validate} from './replay.mjs';

const base=evidence+'U209n-milestones.json';
const git=(cwd,...args)=>execFileSync('git',args,{cwd,encoding:'utf8',windowsHide:true,maxBuffer:32e6}).trim();
export function outcomes(reference,rows,prior){
  const history=new Set(prior.map(t=>t.code));
  const candidates=[],recovered=[],enrolled=[];
  const old=new Map(reference.map(t=>[t.code,t]));
  matchSet(rows,[...old.keys()]);
  assert.equal(reference.length,rows.length);
  let lostGames=0,lostLevels=0;
  for(const r of rows){
    const v=old.get(r.code);
    assert.equal(r.levels,v.levels);
    assert.equal(r.finished,r.won===r.levels);
    assert.equal(r.finished,r.state==='WIN');
    if(v.won>r.won)lostLevels+=v.won-r.won;
    if((v.won===v.levels||history.has(v.code))&&!r.finished)lostGames++;
    if(!r.finished||v.won===v.levels||history.has(v.code))continue;
    if(!v.teacher)enrolled.push(v.code);
    const known=v.teacher||[v.AN753,v.U59x,v.U134t,v.U182p].includes(v.levels);
    (known?recovered:candidates).push(v.code);
  }
  return {candidates:candidates.sort(),recovered:recovered.sort(),enrolled:enrolled.sort(),lostGames,lostLevels};
}
// No target identity in the loaded policy. A literal scan is a check,
// never proof that the development was independent of earlier panels.
export function codeAudit(cwd,sha,modules){
  assert.match(sha,/^[0-9a-f]{40}$/);
  const names=[...new Set(modules)].sort();
  assert(names.includes('gsa/factors/agent.mjs'));
  assert(names.every(p=>/^(?:gsa|logos-engine)\/[\w./-]+$/.test(p)&&!p.includes('..')));
  const input=names.map(p=>sha+':src/'+p+'\n').join('');
  const bytes=execFileSync('git',['cat-file','--batch'],{cwd,input,windowsHide:true,maxBuffer:32e6});
  let cursor=0;const identifiers=new Set(),files=[];
  const codes=new Set(selected.all);
  for(const name of names){
    const line=bytes.indexOf(10,cursor);
    assert(line>=0);
    const [blob,kind,size]=bytes.toString('ascii',cursor,line).split(' ');
    assert.equal(kind,'blob');files.push([name,blob]);
    const src=bytes.toString('utf8',line+1,line+1+Number(size));
    cursor=line+Number(size)+2;
    for(const [,code] of src.matchAll(/['"`]([a-zA-Z0-9]{4})['"`]/g))
      if(codes.has(code.toUpperCase()))identifiers.add(code);
  }
  assert.equal(bytes.length,cursor);
  return {files:names.length,manifest:digest(files),literalMatches:[...identifiers].sort()};
}
// Explicit projection of a complete arm, never a prefix, cohort or
// per-case trace. Names, nested values and vector counters cannot be
// smuggled into a verdict through diagnostic fields.
const measurements=[
  ['modelAdvice','modelAdvice','observations absent unbound open limited unsupported repeated offers complete partial reconstructed held asks paired confirmed disagreed nominations agreements eligible withheld protected chosen issued displaced missed restored received outside aligned revised continued credits own solved inferences checks expansions transitions walks queries inferenceLimited measured crossed released obscured corrected'],
  ['surfaceAdvice','surfaceAdvice','considered absent proposed consultation agree withheld protected accepted issued substituted bypassed observations outside moved expected refused lost credits forecast credited own resumed signalled association revised corrected developments limited'],
  ['contactInheritance','contactInheritance','stored requested recognized changedScale mobileOnly arrangement experiments published selected effective displaced contradicted revoked repeatCredit forecastCredit'],
  ['contactAdvice','contactAdvice','considered absent proposed probe inquiry placement undo reset consulted competing same withheld protected offered selected issued substituted failed restored matched thirdParty credits ownCredit complete learned discoveries narrowed contradictions unobserved'],
  ['coupled','coupled','begun missed framed constructed ambiguous limited solved plans attempted tests projected predictions clear contrasts offered used approved selected approached asked read confirmed refused eliminated fixed reopened missing ended forgotten resumed broken observed foreign contributed tentative repeated goal onPlan inherited restored rivals replaced recalibrated renewed deferred blocked explicit exposed partial branches composed merged splits mixed opportunities covered needed unavailable mismatch seeking approachedCondition formulated performed competing imagined recovered propagated unexpected relaunched openedGoal'],
  ['intentReadings','intentReadings','prepared stated none unidentified judged held mixed refuted oldOpen oldMixed recovered contrary silent challenged disputed limited offers eligible tried rejected solved changed paid live proved forecast correct alarm recognized accurate measured'],
  ['denials','denials','inspected proposed denied held expiring diverted invoked avoided interrupted noPeer shorter total issued unmeasured contradicted silent distinct supported win changed kept reopened sustained knownBindings eligibleBindings stableBindings sameAlternative changedAlternative alternateOnly localOnly together stale expired'],
  ['effectQuestions','effectQuestions','decisions available historical missing mixed absent unasked requested sparse conflicted fitted composed truncated forecast divided supported protected compared alternatives comparable useful agreed vetoed passive suggested switched issued observed unresolved measured accurate majority recent corrected worsened split refuted hits missed changedRead changedHit changedMiss changedCredit credit occupied learned revisited retested decisive decisiveRight decisiveWrong unseen'],
  ['guardedLearning','guardedLearning','windows opened watched received altered partial exact wrong lost closed exhausted available accepted used fromOther denied transferred'],
  ['distantSigns','distantSigns','inspected drained parsed capped offered pending recorded unresponsive invalid duplicate predicted mismatched bounded reappeared retained'],
  ['meaningAssignment','meaningAssignment','calls examined aligned latent refused capacity conflicts screened guaranteed possible rejected costed evaluated capped checks binding uncertain selected verified active learned suspended'],
  ['jointPurpose','jointPurpose','started examples inherited regular guarded passive agreed overruled acted paid proposed plans simulated checked begun reconsidered changed shared wrong correct span failures unknown verified early completed insufficient invalid capped cycles lost transferred renewed diverted learned constructed reviews attempts avoided transitions'],
  ['peerPurpose','peerPurpose','examined formed strong ambiguous skipped guarded agreed different authorized acted overruled investigated known witnessed remote disproportionate stable refuted completed early repeated rejected capped restored expired insufficient'],
  ['cohortPurpose','cohortPurpose','formed generated protected agreed authorized acted different overruled paid changed validated inconsistent refuted ambiguous unexplained completed premature continued attempted interrupted rejected stale exceeded simulated skipped'],
  ['occasionStudy','occasionStudy','observations ends studies unresolved interrupted tested options oversize repeated proposed agreed guarded changed issued confirmed denied lost restores'],
  ['returnDelay','returnDelay','scheduled approached arrived stale forbidden expired checked peak accepted rejected'],
  ['returnLaw','returnLaw','considered checks peak cut sensitive added removed closed unresolved declined retained'],
  ['functionalReturn','functionalReturn','questions original offers answers projected branches reused refused damaged cyclic stale joined substituted sufficient reduced limits peak routes unqualified capped alternatives installed chosen changed verified denied continued credits'],
  ['possibleRefusal','possibleRefusal','questioned refuted ambiguous detours robust alternatives forecasts predicted changes attempts charged declined exhausted observations contradicted continued recomputed'],
  ['demand','demand','attempts direct obligations guarded tested considered rejected projected prepared combined breadth links forecast matched resumed invalidated forgotten verified credit open cuts developed peak auxiliary maxAuxiliary reviews reviewCost reviewCuts replaced avoided'],
  ['participantStudy','participantStudy','transitions available queries alternatives proposed first covered protected eligible compared useful switched repeated monitored executed interrupted response readings tracked missing stationary shifted fresh freshActions beforeAndAfter mobileActions next nextCredit immediate credited attempts moved newlyActive restored stale'],
  ['scopeResearch','scopeResearch','monitored reversals eligible triggered prepared held changed contexts references laws informative departures consequences proposed deferred protected attempts moves blocked verified measurements challenged conditional claims retained returned undone abandoned finished credit'],
  ['scopes','scopes','asked predicted right wrong unobserved learned refined conditional recalled unforeseen aliases suspended alternatives'],
  ['witnesses','witnesses','predictions joint claims overlaps predicted readings compatible confirmed contradict uncertain partial covered created continued revealed unfinished'],
  ['paidInquiry','paidInquiry','observed assessed previous earlier blocked allowed protected duplicate same cross candidates untried covered predicted exact unknown approved available shifted unchanged used interrupted checked credited visible quiet outcome followed reset'],
  ['reuse','reuse','observed prior protected considered measured mobile reused preferred agreed disputed suggested added skipped used switches repeats confirmed stalled changed credit later next checked interrupted restored'],
  ['peerPreferences','peerPreferences','opportunities repeated self outside uniform revisions options groups credits learned ready changed joint onlyLocal onlyFixed neither consensus used beforeCredit'],
  ['links','links','decisions known offered filtered blocked protected cool pairs groups formerly unique repeated improved tied eligible emerging available selected checked visible silent immediate interrupted later continued laterCredit credit observed reset'],
  ['orderPair','orderPair','decisions ordinary protected short challenged pairs ambiguous drawings priors simulations changed contents conflicting prepared supported issued tried disrupted silent response instant pending measured traces exact imperfect opposite unforeseen later follows laterCredit both restored observed credits'],
  ['operands','operands','decisions available guarded ordinary exhausted immediate failures signal consulted offered unsupported tied consensus incompatible duplicate accepted stepped silent visible earned later laterCredit interrupted restored observed credit'],
  ['purpose','purpose','seen cold warm admitted protected requests computed generated active before opportunity alternative matched refused silence withheld offered projected issued different same interrupted asserted contradicted succeeded prepared second followed delivered unknown lost restored verified credited'],
  ['arguments','arguments','seen point prior exhausted idle repeated ordinary protected requests history candidates alternatives joint unchanged outside refused selected dormant issued replaced responsive still credited interrupted next follow nextCredit restored'],
  ['creditAgreement','creditAgreement','observed credited cold warm available protected choices ties matches changed challenged admitted compared approved refused issued tried confirmed denied idle unavailable restored'],
  ['placement','placement','claims evidence candidates simulations expanded plans transported gestures inputs verified turns substitutions overlaps contradicted missing terminal credited'],
  ['alignment','alignment','candidates projected expanded planned positions moves assumed denied aligned restored changed paired tests confirmations missing conflicts'],
  ['instruments','instruments','surveys matched assignments experiments approaches lit idle affected pairs predicted agreements determined rejected missing controls changed'],
  ['boundaries','boundaries','learned considered proposals examined ambiguous rejected revised confirmed wrong cut'],
  ['projectedSupport','projectedSupport','projects predicted influence inferred independent alternatives calls expanded plans shifted blocked suggestions confirmed moves credited opportunities novel conflicts stale sealed'],
  ['participation','participation','seen families inputs sampled translations steady contacts counterfactual restored changes compared confirmed conflicts missing idle'],
  ['temporal','temporal','claimed explored same reorders ignored siblings varied channels aliases partial readings repeated forecasts confirmed conflicts plans combined composed bounded simulations expanded steps shifted inferred blocked changed verified credited abandoned'],
  ['substitution','substitution','inactive changes considered possible demands simulations expanded cut plans composed exploratory approaches tests verified stationary different'],
  ['acquisition','acquisition','sought inscriptions investigations approaches visits novelties unchanged adopted measured subsequent unsure expanded'],
  ['prerequisites','prerequisites','considered bindings probes local remote changedSites plans joint transitions predicted verified contradicted terminations credited missing expired invalidated cutoffs expansions transferred'],
  ['commitment','commitment','considered specified ordinary previouslyEntered unavailable excluded expired hazard evaluated withdrew trusted repeat issued confirmed overturned unanswered'],
  ['nearContact','nearContact','due missing protected unavailable recoded far attempted refused absent unsupported risk short retained released'],
  ['functionContacts','functionContacts','windows paths impending distant selected offered redirected continued declined changed issued missed approaches arrived tested ambiguous predicted supported refuted unknown remote credit losses revised joint local'],
  ['recoveryWindow','recoveryWindow','episodes decisions checked returned released either signaled openings allowed menus blocked changed executed interrupted progress restored credits afterChange'],
  ['contextTrials','contextTrials','frames free protected available candidates choices excluded multiple matched informative expected issued interrupted counterfactual shaped saved retrievable unseen measured closer worse equal flip liveLoss conditionalLoss applied decisive ranked reranked displaced chosen supported contradicted'],
  ['contextLenses','contextLenses','decisions assessed contextual singleton ensemble incomplete disagreement ambiguous nonprefix reused revised ignored proposed selected correct contrary missing carried achieved blocked interrupted'],
  ['visitContinuity','visitContinuity','eligible followed carried broken absent changed diverted shifted slowed confirmed continuation protected competing closed proposed executed interrupted credited'],
  ['interference','interference','considered matched timed imminent ambiguous alternatives isolated known predicted contradicted proposed issued interrupted moved maintained revised unavailable rewarded'],
  ['tripOrder','tripOrder','surveys paired feasible disjoint shared unreachable unresolved aligned compete protected timely critical deferred favorable proposed issued diverted supported stalled credited'],
  ['recalledSites','recalledSites','frames active ready missing registered compared hidden references connections supporting matching newSites skipped inherited candidates projected offered selected approach denied ended credited disconfirmed'],
  ['scopeBranches','scopeBranches','observations conflicts incompatible candidates children invoked decided disputed unknown unresolved offered selected reached confirmed refused'],
  ['sharedMotion','sharedMotion','asked available missing ambiguous mapped predictions forecasts plans shortened proposed issued confirmed contradicted unobserved intervened'],
  ['surfaceTrials','surfaceTrials','missing tested estimated reachable proposed needed single issued crossed stopped displaced unresolved suppressed'],
  ['approach','approach','considered familiar opposed admitted aligned omitted separated selected interrupted progress novel credit ineffective defeated'],
  ['preparedVisits','preparedVisits','frames scanned ready comparisons changed variation coincident released opposite proposals conflicted blocked estimated offered observed carried selected moves stayed missed entered supported refused credit inherited narrowed eliminated contradicted interrupted detected'],
  ['movingGoals','movingGoals','read offered projected qualified selected alternatives retained visits proposed claimed confirmed tested insufficient changed reopened exhausted interrupted supports dormant'],
  ['encounterTests','encounterTests','observations bound partial direct projected activation unknown learners contradictions considered stalled options blocked tied tested programs distinct variants adapted opposed inquiries proposed selected altered interrupted progress nearby outside other unchanged repeated credit loss refuted verified unseen asked held carried evidence refused studied retracted transfers changes useful fruitless uncertain'],
  ['receiverPaths','receiverPaths','checked missing ready isolated explored proposed cases expanded accessible choices aligned alternative active conflicts probes deferred taken avoided interrupted moves blocked shifted absent reached refused terminal loss revised observations questions recalibrated invalid waiting continued overlap retained'],
  ['operationEvidence','operationEvidence','available failed unsettled fulfilled postponed'],
  ['motifs','motifs','retained repeated considered compatible absent competing proposed changed scaled accepted tested matched refuted selected predicted fulfilled premature credits'],
  ['motionView','motionView','eligible missing attempted displaced established aligned distinct reused revealed ambiguous projected scenes invalid chosen expected granted contrary matches failed credits alternatives complementary'],
  ['pairComparisons','pairComparisons','opportunities actions compared applied terms disputes live used changes selected reached avoided chosen denied advances novel repeats losses credits conditions pairs opposed repeated conflicts withdrawn'],
  ['signalChecks','signalChecks','stored checked unbound shifted same steps agrees complete partial impossible'],
  ['contingencies','contingencies','called blocked laws refuted duplicates searched expanded solved plans simulated supported robust chosen selected paid granted denied credited'],
  ['prefixChecks','prefixChecks','studied common agreed earlier other missing unsafe different carried steps'],
  ['conditionChecks','conditionChecks','predicted distinct passed failed challenged proven compared retained both neither'],
  ['frontier','frontier','asked empty connected reachable points transitions distinct inferred disputes probed selected changed travel restores confirmed failed paid newState same loss credited'],
  ['pairedActivation','pairedActivation','eligible extended variants truncated predicted revised reused'],
  ['circuitActivation','circuitActivation','combined viable offered preferred started'],
  ['returnActivation','returnActivation','considered proposed started reverse interrupted opening recovered failed'],
  ['conditionTests','conditionTests','opportunities blocked expanded guarded candidates questions conflicts separated proposals selected cycles expected adverse credited'],
  ['dependency','dependency','frames seen missing clash changes contexts parents candidates refuted disputes unresolved offered accurate missed falseAlarm repaired broken revised withdrawn timed reused credited'],
  ['vacancies','vacancies','audits withheld tried alternatives ambiguous assigned plural reused decisions expected observed credits'],
  ['planGuard','planGuard','observations owned satisfied refuted incidental withheld inspected'],
  ['projectedControls','projectedControls','offered simulated shared incompatible unobserved missing passed displaced probes attempts transfers recalled late withdrawn invalidated verified measured unknown inferred corroborated disputed'],
  ['roleControls','roleControls','investigations choices determined unchanged invoked reused revoked support cancelled separated separating uninformative estimates'],
  ['pairedControls','pairedControls','observations disagreements disputed requested pressed verified lost named implied reused withdrawn observed fulfilled diverted ended confirmed'],
  ['preferenceRecall','preferenceRecall','observations credits learnable options compared candidates ranked aliases distinct useful shared ties switches sustained interrupted fresh duplicate won lost protected noAgreement'],
  ['offsetCompass','offsetCompass','examined existing suggested absent ambiguous grounded transformed'],
  ['semanticSearch','semanticSearch','decisions observed positive grounded candidates compared enumerated merged evaluated fit choices alternatives simple pair triple disputed cut work adaptive guarded agreeing unsupported changed executed interrupted contradictions fresh retry credits failed'],
  ['routePermission','routePermission','considered unproven invalidated admitted direct continued'],
  ['detours','detours','considered systems checked proposed protected single multiple dependent composed paired both recoverable rerouted shortened interrupted'],
  ['routeAuthority','routeAuthority','proposals likely demonstrated both unsupported ambiguous single recognized unverified advanced aligned rival frozen ready competing stale prohibited remapped protected proposed switched executed denied missed arrived incomplete introduced pending earned other stopped alternate'],
  ['terrain','terrain','considered regions imagined feasible different protected split issued chosen matched passed contradicted undecided before credited'],
  ['extensions','extensions','compared preserved added blocked allowed reopened withdrawn'],
  ['surfaces','surfaces','points observations departures entries projected mixed plans proposals selected agreed arrived stayed other contacts credits'],
  ['questionOrder','questionOrder','asked scheduled opened changed tests cuts places cost continued'],
  ['contactExperiments','contactExperiments','observed models origins searches cells cuts edges proposed planned switches alternatives inferred tried disputed stopped measured moved turned learned revised transferred selected paid sustained tested rejected mixed discoveries credited direct newGoal'],
  ['debate','debate','considered alternatives opportunities local incomplete equal guarded suggested acted interrupted novel repeated credited failed'],
  ['situated','situated','issued overlap disagree inherited local measured precise partial wrong complete transmitted returned novel stopped correct revised newLocal oldLocal sampled noCamera processed'],
  ['localized','localized','learned repeated discarded gestures read tested possible groups issued ambiguous distinct rotated renamed translated revisited goal visible precise partial wrong writes correct unexpected veto revised transfers transferredHits'],
  ['circuits','circuits','evaluated repeats same drift excluded exact cycles restricted different options questioned verified unresolved inferred selected distinct unchanged failed interrupted credited revisited'],
  ['parallelReadings','parallelReadings','offered chosen aligned opposed changedKey correct contradicted unknown won missed terminal otherCredit divergentCredit trials aided denied followed trusted abandoned cumulative projected'],
  ['preparation','preparation','opened recipients joint distinct before repeated examined proposed travel choices generated refuted impossible cut expanded selected arrivals attempts branches changed unchanged unseen revisits learned active outcomes completed'],
  ['intentStudy','intentStudy','observed inferred credited transferable continuing grounded offered selected queried unique supports rivals conflicts empty reachable projected reached confirmed contradicted rejected preserved replanned expanded vanished denied'],
  ['successGrammar','successGrammar','read considered familiar proposed promoted retained cyclic ignored learned antecedents continued confirmed contradicted asked issued won positive refused cold started partial'],
  ['actionTransport','actionTransport','opened observed candidates charts anchored portraits grouped axes changed declined contradictory applicable projected consistent denied unresolved offered predictions refusals linked planned expanded proposed selected tested matched mistaken ended credited advanced disputed unknown rejected reconsidered avoided distinct sampled confirmed disproved'],
  ['functionalOrder','functionalOrder','evaluated familiar inherited learned rivals unique checked correct comparisons successes reversals joined introduced useful blocked credited responses actions repeated unseen realPairs conflicting'],
  ['functionalRoles','functionalRoles','governed guessed responded effects invoked choices rivals exact displaced incomplete passed confirmed contradicted selected earned'],
  ['addresses','addresses','asked available common extended groups totals activated issued credits effective unaffected interrupted withheld replacements holes midpoint corners neighbors spans interiors learned'],
  ['meaningBranches','meaningBranches','steps models bound recognized alternatives roots learned branches forecasts inherited local inheritedRight localRight available tested verified contradicted child displaced conflicts proposed selected won localChanges remoteChanges repeated interrupted prior uses frozen adjustments protected first'],
  ['terminalChoices','terminalChoices','calls warm considered eligible partial wide tested laws votes competing disputed altered helped early failed delayed observed wins matched repeated rejected unknown'],
  ['responses','responses','observations hypotheses invented split paired progressive local calls alternatives predicted correct fixed fixedRight adapted adaptedRight cold coldRight priorChanged liveChanged proposed selected newStates repeats unsafe terminal interrupted gains losses'],
  ['obligationStudy','obligationStudy','proposals frames grounded multiples hypotheses planned expanded cut visited revisited retained disputed offered selected achieved credited hit missed pruned learned abstained'],
  ['maskStudy','maskStudy','offers fields addressed fits updates rivals eligible plans computed selected commands matched contradicted exhausted wrongGoals credit remote taught'],
  ['conditionals','conditionals','issued forecasts measured correct majority gained lost newSituations newCorrect compared commands profiles independent backed changed positive negative credited fewer interrupted noResult'],
  ['possibilities','possibilities','issued measured former generated distinct included newIncluded inherited novel newFormer newHit hit topThree topTen retained improved impaired reorders missing ungraded learned priorCases priorExact'],
  ['partialUnits','partialUnits','proposed compared marked ambiguous recovered overturned'],
  ['unitChecks','unitChecks','inspections splits unresolved revised marked calibrated refuted proposals selected accepted failed compared recovered overturned witnessed acquired contradicted invalidated credit'],
  ['returnChecks','returnChecks','opportunities alternatives admissible redirected abstained bounded uncertain examined chosen observed consistent contrary credit'],
  ['profiles','profiles','directtotal directsupport directchanged directcorrect directgained directlost directfresh directnewRight directnewGained directnewLost countstotal countssupport countschanged countscorrect countsgained countslost countsfresh countsnewRight countsnewGained countsnewLost jointtotal jointsupport jointchanged jointcorrect jointgained jointlost jointfresh jointnewRight jointnewGained jointnewLost relativetotal relativesupport relativechanged relativecorrect relativegained relativelost relativefresh relativenewRight relativenewGained relativenewLost relativeJointtotal relativeJointsupport relativeJointchanged relativeJointcorrect relativeJointgained relativeJointlost relativeJointfresh relativeJointnewRight relativeJointnewGained relativeJointnewLost'],
  ['confirmations','confirmations','retained discarded reevaluated'],
  ['needs','needs','forecasts distinct focus translated answered opposite right wrong changed unforeseen claimed novel novelRight rescued priorCorrect alternatives contrasted priced influenced sensitive selected higher lower revision'],
  ['consumerCounts','consumerCounts','plans compared redirected states changed contrary unresolved excluded partial alternatives restored temporary prerequisites lost reordered chosen confirmed expected matched'],
  ['curve','curve','pairs5 supported5 covered5 first5 simple5 gained5 lost5 newCases5 newCovered5 newFirst5 newSimple5 answers5 different5 more5 less5 pairs10 supported10 covered10 first10 simple10 gained10 lost10 newCases10 newCovered10 newFirst10 newSimple10 answers10 different10 more10 less10 pairs25 supported25 covered25 first25 simple25 gained25 lost25 newCases25 newCovered25 newFirst25 newSimple25 answers25 different25 more25 less25 pairs50 supported50 covered50 first50 simple50 gained50 lost50 newCases50 newCovered50 newFirst50 newSimple50 answers50 different50 more50 less50 pairs75 supported75 covered75 first75 simple75 gained75 lost75 newCases75 newCovered75 newFirst75 newSimple75 answers75 different75 more75 less75 pairs100 supported100 covered100 first100 simple100 gained100 lost100 newCases100 newCovered100 newFirst100 newSimple100 answers100 different100 more100 less100'],
  ['frameSeries','frameSeries','originalpairs originalcovered originalfirst originalanswers originalnovel originalavailable originalnewFirst originalchanged originalgain originalloss originaladded originalnewAdded exchangedpairs exchangedcovered exchangedfirst exchangedanswers exchangednovel exchangedavailable exchangednewFirst exchangedchanged exchangedgain exchangedloss exchangedadded exchangednewAdded invertedpairs invertedcovered invertedfirst invertedanswers invertednovel invertedavailable invertednewFirst invertedchanged invertedgain invertedloss invertedadded invertednewAdded squarepairs squarecovered squarefirst squareanswers squarenovel squareavailable squarenewFirst squarechanged squaregain squareloss squareadded squarenewAdded signedpairs signedcovered signedfirst signedanswers signednovel signedavailable signednewFirst signedchanged signedgain signedloss signedadded signednewAdded scalespairs scalescovered scalesfirst scalesanswers scalesnovel scalesavailable scalesnewFirst scaleschanged scalesgain scalesloss scalesadded scalesnewAdded togetherpairs togethercovered togetherfirst togetheranswers togethernovel togetheravailable togethernewFirst togetherchanged togethergain togetherloss togetheradded togethernewAdded'],
  ['latticeViews','latticeViews','charts cropped ambiguous rectangles valid remapped rejected admitted requested obscured observed separate unknown terminal reordered cut restored unseen exchanged distinct'],
  ['jointEffort','jointEffort','asked filtered pivotal directional predicted experiments selected chosen terminal supported denied uncertain uncovered mistaken'],
  ['paired','paired','contacts shared formed investigations alternatives same diverged overlong unconfirmed compatible shorter clearer equal offers selected changed reviewed matched missed unread credit'],
  ['rechecks','rechecks','examined ambiguous known reassigned returned applied plans issued one both none checked verified rejected incomplete'],
  ['retained','retained','stored overlap considered contradicted predicted absent avoided borrowed selected used location amount joint disproved unknown disjoint partial locked opposite'],
  ['visitCopies','visitCopies','tried matched ambiguous previous early failed recovered counters issued forecasts checked exact wrong withheld transferred tested agreed disallowed skipped repeated adjacent'],
  ['extrapolations','extrapolations','encounters misses distant paired blocked local invalid hypotheses alternatives disagreed compatible installed plans immediate usedMeasured usedProposed checked correct wrong testReverse yesReverse noReverse credit unknown'],
  ['activity','activity','called first empty prior records present gap ready stable varied original repeatedReady repeatedStable recovered eligible room menu aligned alternative fresh cheap nominated valuable allowed chosen protected protectedMatch protectedMeasured protectedCorrect promoted presented offeredVarying observedVarying liveVarying choiceVarying couldExplain toLearn outside unseen tested correct stableSimple repeat rightMore lostMore altered unmeasured'],
  ['enclosures','enclosures','proposed nested inferred checks alternatives revised scopes expired survived reduced changed verified refuted unread credit'],
  ['signalTests','signalTests','offered changed flat issued learned declined read unread rival neutral other correct simple missing novel newCorrect flatRead flatRival flatNeutral flatOther flatChanged switchedRival switchedNeutral switchedOther credit'],
  ['analogyOrder','analogyOrder','first newValue measured novel right newRight simple simpleNew earned lost baselineOnly rankChanged learned'],
  ['likeness','likeness','observed conflicts matched proposed selected switched repeated disputed measured correct alternative outside better worse tied unread interrupted credit distinctScales'],
  ['pulse','pulse','pairs eligible issued novel contested switched pulse still unknown distinct isolated separated rejected continued interrupted credit'],
  ['reservations','reservations','examined alternatives replaced fragments assignments trials reassigned delayed compared decisive'],
  ['precursors','precursors','evaluated inferred plans selected stable changed unexpected credit'],
  ['capacityStudy','capacityStudy','seen retained debits offered selected consistent rejected credit'],
  ['phases','phases','tried fitted rejected qualified proposals selected confirmed contradicted credit'],
  ['permission','permission','ordinary broader early partial variable'],
  ['ownership','ownership','observed moved other'],
  ['layers','layers','steps mixed onlyPoint contrast exposed uncertain endurance remote rechecked delayed exhausted credit'],
  ['surveys','surveys','asked commits restored transient rebound returned attested informed rejected credit'],
  ['contacts','contacts','selected extended partial revised offers lost gained credit'],
  ['stocks','stocks','attempted resumed recyclable immediate delayed reductions reversed removed credit'],
  ['rounds','rounds','offers expanded selected forced changed cut groups reopened credit'],
  ['visitLaws','visitLaws','selected tested models shared scoped returned conditional credit'],
  ['marginals','marginals','paths orientations indirect credit'],
  ['vectors','vectors','models reopened aligned tested revisions scoped offers checked credit'],
  ['samples','samples','classified extended distinguished visual jump selected credited'],
  ['journeys','journeys','fields proposed verified prices repriced reviews alternatives expanded cut redirected fallback credited'],
  ['fieldReview','fieldReview','runs models disagreement variants expanded replaced issued verified'],
  ['fieldExpansion','fieldExpansion','models reviews tried checked refuted cut offered used verified credit'],
  ['participants','participants','learned fields attempts expanded relaxed cut direct prepared joint reused selected switched checked contradicted revised interrupted credit'],
  ['continuations','continuations','states peers edges conflicts repeated offered selected rerouted prepared restored broken cancelled tested different same unknown credit'],
  ['readability','readability','observed silent changes unknown frequency discounted persistence alternation phase'],
  ['selfAudit','selfAudit','portfolios branches losses absent attempted expensive revised bypassed noAlternative recovered sameQuestion otherQuestion unavailableEvidence learned reranked redirected restored worsened abstained'],
  ['accessChanges','accessChanges','initiated rerouted immediate interrupted unavailable continued reordered credit unreadable measured unchanged sequence consequences reused'],
  ['activity','conjectures','chosen temporal realized refuted credit unknown'],
  ['future','deferred','proposed established mismatch incomplete atTerm successor creditAtTerm creditEarly broken'],
  ['opportunity','opportunities','prepared established mismatch unknown early unavailable interrupted followed reordered predicted contradicted unreadable credit'],
  ['interaction','interaction','selected matched missed unknown early interrupted changed followed reordered verified refuted missing credit']
];
export function materialTotals(records){
  const fields=['compatible','exclusive','confirmed','altered'];
  const totals=Array.from({length:14},()=>Object.fromEntries(fields.map(k=>[k,0])));
  for(const record of records)for(const k of fields)
    assert(Array.isArray(record[k])&&record[k].length===1400&&record[k].every(t=>t===0||t===1));
  for(let i=0;i<1400;i++){
    for(const t of records){
      assert(t.altered[i]<=t.exclusive[i]&&t.confirmed[i]<=t.exclusive[i]&&t.exclusive[i]<=t.compatible[i]);
    }
    for(const k of fields)totals[Math.floor(i/100)][k]+=Number(records.some(t=>t[k][i]===1));
  }
  return totals;
}
export function aggregateOnly(rows,expected){
  assert(Number.isSafeInteger(expected)&&expected>1&&rows.length===expected);
  const answer={};
  const usage=rows.map(t=>t.learning.projectionUsage).filter(Boolean);
  if(usage.length){
    assert.equal(usage.length,expected);
    answer.projections=materialTotals(usage);
  }
  for(const [target,source,names] of measurements){
    const raw=rows.map(t=>t.learning[source]).filter(Boolean);
    if(!raw.length)continue;
    const totals={};
    for(const name of names.split(' ')){
      let sum=0;
      for(const record of raw){
        const v=record[name];
        assert(Number.isSafeInteger(v)&&v>=0);
        const maximum=target==='demand'&&(name==='peak'||name==='maxAuxiliary')||
          (target==='functionalReturn'||target==='returnLaw'||target==='returnDelay')&&name==='peak';
        sum=maximum?Math.max(sum,v):sum+v;
      }
      assert(Number.isSafeInteger(sum));
      totals[name]=sum;
    }
    answer[target]=totals;
  }
  return answer;
}
// Two aggregate fingerprints. Neither exports a command, a state or
// a score for an individual game. Exclude policy and wall-clock fields.
export function panelFingerprints(rows){
  const entries=rows.slice().sort((a,b)=>a.code<b.code?-1:a.code>b.code?1:0);
  assert.equal(entries.length,new Set(entries.map(r=>r.code)).size);
  const results=[],runs=[];
  for(const r of entries){
    assert(Array.isArray(r.steps));
    assert.equal(digest(r.steps),r.hash);
    results.push([r.code,r.won]);
    runs.push([r.code,r.hash]);
  }
  return {footprint:digest(results),trajectory:digest(runs)};
}
export const pairedPolicy=policy=>['counted-factoredmeasuredfocus','counted-factoredtestedfocus'].includes(policy)?
  'counted-factoredrequestedfocus':undefined;
function quiet(cwd,args,families=false){
  const env={...process.env};
  delete env.SRA_FAMILY_METER;
  if(families)env.SRA_FAMILY_METER='1';
  execFileSync(process.execPath,args,{cwd,windowsHide:true,stdio:'ignore',env});
}
export async function evaluate(cwd,policy,tag,workers=3,families=false,session){
  cwd=resolve(cwd);
  assert((/^U\d+[a-z]+$/.test(tag)||['counted-factoredselfauditwithoutreadhistory','counted-factoredselfaudit','counted-factoredreadability'].includes(policy)&&/^M\d+$/.test(tag))&&supportedPolicy(policy));
  assert(Number.isInteger(workers)&&workers>=1&&workers<=16);
  const source=git(cwd,'rev-parse','HEAD');
  const frozen=()=>assert.equal(git(cwd,'status','--porcelain','--untracked-files=all'),'');
  frozen();
  const file=evidence+tag+'-results.json.gz',log=evidence+tag+'-verdict.json';
  assert(!existsSync(log)&&!existsSync(file));
  const ref=read(base),prior=loadRegister();
  const roles=roster(read(evidence+'U60-mentors.json.gz'),read(evidence+'U28-bank.json.gz'),
    read(evidence+'U83-analogy.json.gz'));
  for(const r of ref.rows)assert.equal(r.teacher,roles.get(r.code).demonstrated);
  const scratch=resolve(mkdtempSync(join(tmpdir(),'gsa-outcome-')));
  assert.equal(dirname(scratch),resolve(tmpdir()));
  assert.match(basename(scratch),/^gsa-outcome-[a-z0-9]{6}$/i);
  let stage='execution';
  try{
    const folder=join(scratch,'native',policy);
    if(families)quiet(cwd,['scripts/unified/compile-family-spans.mjs']);
    quiet(cwd,['scripts/unified/panel.mjs',scratch,policy,'native','all',String(workers)],families);
    stage='replay';
    quiet(cwd,['scripts/unified/replay.mjs',join(folder,'panel.json.gz'),join(folder,'checked.json.gz')]);
    frozen();assert.equal(git(cwd,'rev-parse','HEAD'),source);
    stage='verification';
    const rec=collect(folder);
    const [arm]=joint([rec]).arms;
    assert.equal(arm.manifest.source,source);assert.equal(arm.manifest.policy,policy);
    const checked=verifyArm(arm);
    for(const r of checked.values()){
      assert.equal(digest(await trainingPacket(policy,r.code)),r.memoryDigest);
      assert.equal(digest(arm.modules[r.modules]),r.modules);
    }
    stage='sources';
    const code=codeAudit(cwd,source,Object.values(arm.modules).flat());
    assert.equal(code.literalMatches.length,0);
    const diagnostics=aggregateOnly(arm.rows,ref.rows.length);
    if(families){
      stage='aggregate';
      const {wholePanel}=await import('./family-activity.mjs');
      const {bindings}=await import('./compile-family-spans.mjs');
      diagnostics.families=wholePanel(folder,arm.rows,bindings());
    }
    if(diagnostics.effectQuestions||diagnostics.denials){
      stage='comparison';
      const {passivePolicy,maskedDenials}=await import('./denial-attribution.mjs');
      const compareScope=diagnostics.denials?.diverted&&passivePolicy(policy);
      const compareQuestions=diagnostics.effectQuestions?.switched&&pairedPolicy(policy);
      assert(!(compareScope&&compareQuestions));
      const paired=compareScope||compareQuestions;
      let control;
      if(paired){
        // Rerun every member, including the cases whose actions coincide.
        // No names from a particular outcome or trace enter the command.
        const target=join(scratch,'native',paired);
        quiet(cwd,['scripts/unified/panel.mjs',scratch,paired,'native','all',String(workers)],families);
        quiet(cwd,['scripts/unified/replay.mjs',join(target,'panel.json.gz'),join(target,'checked.json.gz')]);
        frozen();assert.equal(git(cwd,'rev-parse','HEAD'),source);
        [control]=joint([collect(target)]).arms;
        assert.equal(control.manifest.source,source);
        assert.equal(control.manifest.policy,paired);
        assert.equal(control.manifest.fingerprint,arm.manifest.fingerprint);
        const records=verifyArm(control);
        for(const r of records.values()){
          assert.equal(digest(await trainingPacket(paired,r.code)),r.memoryDigest);
          assert.equal(digest(control.modules[r.modules]),r.modules);
        }
        const audit=codeAudit(cwd,source,Object.values(control.modules).flat());
        assert.equal(audit.literalMatches.length,0);
        diagnostics[compareScope?'denialControl':'questionControl']={policy:paired,source,code:audit,examined:records.size,
          replay:control.proof,...panelFingerprints(control.rows),totals:totals(control.rows),
          cost:{cpuUs:control.summary.cpuUs,undo:control.summary.undo,reset:control.summary.reset}};
      }
      if(compareScope)diagnostics.denialPair=maskedDenials(arm.rows,control.rows);
      if(diagnostics.effectQuestions){
        const {examine}=await import('./effect-acquisition.mjs');
        diagnostics.acquisition=examine(arm.rows,compareQuestions?control.rows:undefined,session);
      }
    }
    const result=outcomes(ref.rows,arm.rows,prior);
    assert.equal(digest(loadRegister()),digest(prior));
    stage='registration';
    const wins=arm.rows.filter(r=>result.enrolled.includes(r.code));
    if(wins.length){
      // Recreate a standalone receipt from a second native replay of winners only.
      const proof=await validate(wins);
      const archive=joint([{...rec,rows:wins,proof:digest(proof),summary:totals(wins)}]);
      save(file,archive);
      const q=register(file,archive);
      assert.deepEqual(q.added.sort(),result.enrolled);
    }
    const verdict={source,policy,...diagnostics,cost:{cpuUs:arm.summary.cpuUs,undo:arm.summary.undo,
      reset:arm.summary.reset},recordedAt:new Date().toISOString(),reference:digest(ref),prior:digest(prior),code,
      // Whole-panel equality only. Identical sums can hide opposite
      // changes in two worlds. Do not export per-game scores.
      ...panelFingerprints(arm.rows),
      totals:totals(arm.rows),
      scope:'previously open panel, only completed trajectories returned',
      independentGeneralization:'not established',replay:arm.proof,examined:checked.size,...result};
    if(session){
      const {compareArms}=await import('./factorial-floor.mjs');
      const {auditAdditions}=await import('./audit-additions.mjs');
      if(session.anchor==='U447z'){
        // Authenticate the original pilot, snapshot and credit vector
        // exactly once. Keep the comparison fixed for every candidate.
        const {compareBaseline}=await import('./compare-baseline.mjs');
        const anchor=read(evidence+'U447z-verdict.json');
        verdict.baseline={key:'U447z',...compareBaseline(verdict,arm.rows,anchor,session)};
        const exposed=read('docs/unified/distillation/active-hid.json').rows.map(r=>r.code);
        verdict.qualification=auditAdditions(verdict.baseline,exposed);
      }else{
        verdict.baseline=compareArms(verdict,arm.rows,read(evidence+'U340z-verdict.json'),session,tag);
        verdict.qualification=auditAdditions(verdict.baseline);
      }
    }
    save(log,verdict);
    return verdict;
  }catch{
    console.error('No conclusion at stage '+stage);
    throw Error('Masked evaluation incomplete');
  }finally{
    // This is the unique temporary directory created by this invocation.
    rmSync(scratch,{recursive:true,force:true,maxRetries:3});
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [cwd,policy,tag,n,extra]=process.argv.slice(2);
  try{
    assert(extra==null||extra==='--families');
    const v=await evaluate(cwd,policy,tag,n?Number(n):undefined,extra==='--families');
    const {examined,candidates,recovered,enrolled,lostGames,lostLevels,independentGeneralization}=v;
    console.log({examined,candidates,recovered,enrolled,lostGames,lostLevels,independentGeneralization});
  }catch{
    // Errors can contain a code, a partial score or observations.
    console.error('Incomplete evaluation. No result. Check the runner on solved examples.');
    process.exitCode=1;
  }
}
