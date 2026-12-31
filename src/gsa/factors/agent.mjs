// A clean decision entry. No programme registry, definition of a level,
// preset recognizer or fallback decision engine is loaded on this path.
import {reference,inFrame,release,offsetReference} from './reference-frame.mjs';
import {consumerCounts} from './consumer-relations.mjs';
import {ProjectedChoice} from './forecast-debate.mjs';
import {RelativeEdits} from './relative-edits.mjs';
import {PreferenceRecall} from './preference-recall.mjs';
import {boundaryCounts} from './domain-transfer.mjs';
import {supportCounts} from './participant-support.mjs';
import {participationCounts} from './participation-experiment.mjs';
import {peerCounts} from './peer-preferences.mjs';
import {PaidInquiry,offerCounts as paidCounts} from './paid-inquiry.mjs';
import {ParticipantStudy,participantCounts} from './participant-study.mjs';
import {ConditionalReuse,reuseCounts} from './conditional-reuse.mjs';
import {ConnectPlans,linkCounts} from './connect-plans.mjs';
import {PlanInventory} from './plan-inventory.mjs';
import {ComparativeOrder,priorityCounts} from './compare-order.mjs';
import {ReadEffect,responseArgumentCounts} from './read-effect.mjs';
import {ApplyPurpose,purposeCounts} from './apply-purpose.mjs';
import {OpenArgument,argumentCounts} from './open-argument.mjs';
import {distantViews,updateSigns,signCounts} from './distant-signs.mjs';
import {MeaningAssignment,concur} from './assignment-questions.mjs';
import {assignmentCounts as roleFitCounts} from './meaning-assignment.mjs';
import {RelationalPurpose,obligationCounts,proposalWindow,witnessCounts} from './relational-purpose.mjs';
import {PeerPurpose,peerCounts as peerPurposeCounts} from './peer-purpose.mjs';
import {CohortPurpose,purposeCounts as cohortCounts} from './cohort-purpose.mjs';
import {OccasionStudy,occasionCounts} from './occasion-study.mjs';
import {CreditAgreement,agreementCounts} from './credit-agreement.mjs';
import {placementCounts} from './placement-control.mjs';
import {proofCounts} from './projected-witnesses.mjs';
import {scopeCounts} from './witness-scope.mjs';
import {ActiveSurvey,studyCounts} from './active-survey.mjs';
import {alignmentCounts} from './relative-alignment.mjs';
import {instrumentCounts} from './instrument-conditions.mjs';
import {temporalCounts} from './temporal-uses.mjs';
import {substitutionCounts} from './conditional-means.mjs';
import {acquisitionCounts} from './instrument-discovery.mjs';
import {Prerequisites,prerequisiteCounts} from './prerequisites.mjs';
import {commitmentCounts} from './experiment-memory.mjs';
import {nearCounts} from './receiver-approach.mjs';
import {contactCounts} from './contact-functions.mjs';
import {DenialScope,scopeCounts as denialCounts} from './denial-scope.mjs';
import {IntentObserver,intentCounts,promised} from './intent-observer.mjs';
import {RecoveryWindow,counts as reviewCounts} from './recovery-window.mjs';
import {SemanticSearch} from './semantic-search.mjs';
import {RouteAuthority} from './route-authority.mjs';
import {RecurringPaths} from './recurring-paths.mjs';
import {useCounts} from './effect-relevance.mjs';
import {profileCounts} from './visible-profiles.mjs';
import {readings as measurableEffects} from './conditions.mjs';
import {PossibleEnds} from './possible-ends.mjs';
import {ContinuationTests,testCounts} from './continuation-tests.mjs';
import {Readability,readCounts} from './readability.mjs';
import {SelfAudit,auditCounts} from './self-audit.mjs';
import {AccessChanges,inquiryCounts} from './access-changes.mjs';
import {frameCounts} from './contrast-frames.mjs';
import {orderCounts} from './functional-order.mjs';
import {AddressSpace,addressCounts} from './possible-addresses.mjs';
import {recallCounts} from './success-grammar.mjs';
import {trialCounts as contextTrialCounts} from './context-trials.mjs';
import {lensCounts} from './projected-context.mjs';
import {MeaningChoice,meaningCounts} from './meaning-choice.mjs';
import {TerminalChoice,terminalCounts} from './terminal-choice.mjs';
import {ResponseLearning,checkLesson,learningCounts} from './response-learning.mjs';
import {PairAdvice,comparisonCounts as pairCounts} from './pair-advice.mjs';
import {ReceiverInquiry} from './receiver-route.mjs';
import {EffectInquiry} from './effect-inquiry.mjs';
import {validatePrior as checkReception} from './receptions.mjs';
import {receiverPrior} from './receiver-attributes.mjs';
import {validated as checkedComparisons} from './paired-preferences.mjs';
import {ConditionalActions,conditionCounts} from './conditional-actions.mjs';
import {EffectPossibilities,possibilityCounts} from './effect-possibilities.mjs';
import {curveCounts} from './exposure-curve.mjs';
import {MaterialAnalogies,comparisonCounts,materialCoverage,arbitrationCounts} from './variations/situations.mjs';
import {InputStudy,inputCounts,activityCounts} from './variations/input-study.mjs';
import {PulseStudy,pulseCounts} from './variations/pulse.mjs';
import {FutureChoice,decisionCounts} from './future-choice.mjs';
import {Opportunities,identity as useIdentity,opportunityCounts} from './possible-uses.mjs';
import {DeferredUses} from './deferred-uses.mjs';
import {ClassEvidence,validateBank} from './target-classes.mjs';
import {predicates as changePredicates,ResponseHistory} from './action-evidence.mjs';
import {checkIdentity} from './tracking.mjs';
import {Inferences} from './inferences.mjs';
import {Courses} from './courses.mjs';
import {reconsider} from './joint-tasks.mjs';
import {Pursuit} from './pursuit.mjs';
import {checkEntry} from './landings.mjs';
import {checkCoupling} from './couplings.mjs';
import {Companions} from './companion.mjs';
import {cheaper} from './collective-goals.mjs';
import {Permutations,bindDistribution} from './allocation.mjs';
import {checkTransport} from './permutation.mjs';
import {Appraisal} from './appraisal.mjs';
import {anticipate,bindTime} from './progression.mjs';
import {validateSequence} from './credence.mjs';
import {bindValue,report} from './missing.mjs';
import {bind as bindOptions,observe as observeOptions} from './topology.mjs';
import {validateLocality,inspect as inspectField,observe as observeField} from './autonomy.mjs';
import {forecastInventory,reviseInventory} from './inventory.mjs';
import {bindIntervention,reflect,remaining} from './insets.mjs';
import {bindClassification} from './examples.mjs';
import {Contacts} from './comparisons.mjs';
import {Atlas} from './atlas.mjs';
import {Accord,bindTransformation} from './accord.mjs';
import {Knowledge} from '../knowledge.mjs';
import {scan,representation,move,key,unit,at,displacements} from './scene.mjs';
import {checkPrior,readings,predict,checkTree} from './induction.mjs';
import {recordAgreement,bindMatch,correspondences} from './figures.mjs';
import {assessDisruption,decompose} from './supports.mjs';
import {Response} from './reaction.mjs';
import {PassageEvidence,expected,positionResponse,truth} from './permission.mjs';
import {bindRegistration,retained,checkReference,intentions,bindGoals} from './alignment.mjs';
import {Analogy} from './affordance.mjs';
import {Transactions} from './transactions.mjs';
import {Revision} from './revision.mjs';
import {Delivery} from './delivery.mjs';
import {edition,withdrawals} from './editions.mjs';
import {Dependencies} from './dependencies.mjs';
import {Omission,response} from './omission.mjs';
import {observers} from './paired-witness.mjs';
import {validatePrecedence,validateConditions,Sequence} from './precedence.mjs';
import {checkPurposes} from './purposes.mjs';
import {checkSites} from './site-roles.mjs';
import {Prospects} from './prospects.mjs';
import {Spatial} from './spatial.mjs';
import {Forecaster} from './forecaster.mjs';
import {EffectQuestions,questionCounts as effectQuestionCounts} from './effect-questions.mjs';
import {ContactAdvisor,advisoryCounts} from './contact-advisor.mjs';
import {SurfaceAdvisor,surfaceCounts} from './surface-advisor.mjs';
import {transition} from './changes.mjs';
import {bindRepair,reviewRepair,repairControl,afterReturn} from './restoration.mjs';
import {family,vocabulary} from './interaction.mjs';
import {add,assimilate,episode,opKey} from './effects.mjs';
import {propose,pointRole,accessPlan} from './relations.mjs';
import {Access} from './access.mjs';
import {Frontier} from './frontier.mjs';
import {frontierCounts} from './frontier-effects.mjs';
import {ControlStudy,readCommand} from './control-study.mjs';
import {PairedControls} from './paired-controls.mjs';
import {RoleControls} from './role-controls.mjs';
import {ProjectedControls} from './projected-controls.mjs';
import {counts as planCounts,reviewMotion,controlEvidence} from './plan-evidence.mjs';
import {Meanings,directions as axes} from './control-alphabet.mjs';
import {BranchChoice} from './branch-choice.mjs';
import {ObjectPreference} from './object-preference.mjs';
import {PeerEffects} from './peer-effects.mjs';

export function configuration(policy){
  const [name]=policy.split('without'),cut=withdrawals(policy);
  const checkpoint=edition(name);
  if(!checkpoint.shared&&!['factored','factoredraw','factoredroles','factoredverbs','factoredlocal','factoredteach','factoredbroad',
       'factoredsilent','factoredreactive','factoredforward'].includes(name))
    throw Error('Unknown experiment');
  const withholdProposal=cut.find(k=>k.startsWith('nomination'))?.slice('nomination'.length);
  return {...withholdProposal&&{withholdProposal},relays:checkpoint.relays&&!cut.includes('custodians')&&!cut.includes('transferstance'),
    handover:checkpoint.handover&&!cut.includes('transferstance'),
    cores:checkpoint.cores&&!cut.includes('localcores'),
    safeViews:checkpoint.safeViews&&!cut.includes('viewmargin')&&!cut.includes('activewindows')&&!cut.includes('revisionhistory'),
    windows:checkpoint.windows&&!cut.includes('activewindows')&&!cut.includes('revisionhistory'),
    versions:checkpoint.versions&&!cut.includes('revisionhistory'),
    exclusions:checkpoint.exclusions&&!cut.includes('pathexclusions'),controls:checkpoint.controls&&!cut.includes('controls'),
    noGridFrames:cut.includes('gridframes'),
    noTileOrigin:cut.includes('tileorigin'),noDepartureOrigin:cut.includes('departureorigin'),
    frameCut:(cut.includes('primaryframes')?1:0)+(cut.includes('secondaryframes')?2:0),
    noRegional:cut.includes('regional'),noConjunction:cut.includes('coincident'),noBridgeRelay:cut.includes('relay'),
    noLanding:cut.includes('landing'),noVacated:cut.includes('vacated'),
    noDirectContest:cut.includes('directcontest'),noOriented:cut.includes('oriented'),
    noSingleImage:cut.includes('singleimage'),noFragments:cut.includes('fragments'),
    noLayerPrediction:cut.includes('layerprediction'),noChains:cut.includes('obligations'),
    noRegionFrames:cut.includes('framecontest'),noRecoveryContest:cut.includes('recoverycontest'),noSustain:cut.includes('sustain'),noRecompose:cut.includes('recompose'),
      noOccluded:cut.includes('occluded'),noExposed:cut.includes('exposed'),noParallelSource:cut.includes('parallelsource'),
      noInterlock:cut.includes('interlock'),noOpposition:cut.includes('opposition'),noMarkedSites:cut.includes('markedsites'),
      noJointRefusal:cut.includes('jointrefusal'),noApproach:cut.includes('approach'),
      noTransportCut:cut.includes('transportcut'),noRelayExchange:cut.includes('relayexchange'),noContributions:cut.includes('contributions'),
      noCoverOrder:cut.includes('coverorder'),noCalibration:cut.includes('calibration'),
    noDiscriminants:cut.includes('discriminants'),noJointTasks:cut.includes('jointtasks'),noFlow:cut.includes('flow'),noNetwork:cut.includes('network'),noSignalRecall:cut.includes('signalrecall'),noSignalAgreement:cut.includes('signalagreement'),
    noControlMemory:cut.includes('controlmemory'),noRolesAtControls:cut.includes('controlrank'),
    glyphs:checkpoint.glyphs&&!cut.includes('glyphs'),
    noPrefixes:cut.includes('prefixes'),noRecallTask:cut.includes('antecedents'),noLetterTransfer:cut.includes('lettertransfer'),noFormTransfer:cut.includes('formtransfer'),strictRecall:cut.includes('glyphorbit'),holdPrefixes:cut.includes('interruption'),
    exemplar:checkpoint.exemplar&&!cut.includes('exemplar'),
    noFilmEvidence:cut.includes('filmevidence'),
    access:checkpoint.access&&!cut.includes('access'),
    noLinkedAccess:cut.includes('linkedaccess'),noAccessControl:cut.includes('accesscontrol'),
    noAccessBudget:cut.includes('accessbudget'),
    noProbeValue:cut.includes('probevalue'),noCounterLimit:cut.includes('counterlimit'),
    exactSides:checkpoint.exactSides,inferences:checkpoint.inferences,syntax:checkpoint.syntax,relative:checkpoint.relative,
    compass:checkpoint.compass&&!cut.includes('compass'),
    lexicon:checkpoint.lexicon&&!cut.includes('lexicon'),noPrefixMemory:cut.includes('prefixmemory'),
    glyphStudy:{commandShifts:checkpoint.commands&&!cut.includes('commandshift'),
      revise:checkpoint.relabel&&!cut.includes('signcontext'),noRevisionProbe:cut.includes('revisionprobe'),
      links:checkpoint.address&&!cut.includes('rolelinks'),argumentOrder:checkpoint.interchange&&!cut.includes('roleexchange'),
      literal:cut.includes('fixedpigment'),parts:!cut.includes('wholeglyph'),stableOnly:cut.includes('glyphfilm'),
      experiments:checkpoint.experiments&&!cut.includes('rivalmeanings'),
      discrimination:checkpoint.readiness&&!cut.includes('discrimrank'),
      covariation:checkpoint.covariation&&!cut.includes('visualfactors'),
      separate:checkpoint.attribution&&!cut.includes('individualeffects'),
      noEquations:cut.includes('jointobservations'),observeOnly:cut.includes('experimentvote'),
      morphology:checkpoint.morphology&&!cut.includes('profilelaw'),
      noAgreement:cut.includes('profileagreement'),
      grammar:checkpoint.grammar&&!cut.includes('wordbreaks')&&!cut.includes('wholeglyph'),
      unitCue:checkpoint.grammar&&!cut.includes('unitcue')&&!cut.includes('wholeglyph')},
    sharedTrials:checkpoint.witnesses&&!cut.includes('sharedtrials'),
    forecastCost:checkpoint.registers&&!cut.includes('forecastcost'),
    registers:checkpoint.registers&&!cut.includes('registerplan'),
    registerStudy:{noCarry:cut.includes('registermemory'),noResponses:cut.includes('otherturns'),
      noRisks:cut.includes('terrainloss'),...cut.includes('programreuse')&&{maxCalls:1,maxStages:1}},
    crossing:checkpoint.crossing&&!cut.includes('crossingplan'),
    crossingStudy:{contracts:checkpoint.contracts&&!cut.includes('framedcounts'),
      cardinal:cut.includes('phaseaxes'),allAxes:cut.includes('phaseconstraint'),
      shortOnly:cut.includes('extendedcontacts'),noPairs:cut.includes('pairedsites'),
      noPaint:cut.includes('arrivalattribute'),noGoal:cut.includes('attributeaim')},
    lattice:checkpoint.lattice&&!cut.includes('latticebuild'),
    latticeStudy:{unique:cut.includes('depthindex'),sizes:cut.includes('scalesearch')?[1]:undefined},
    settings:checkpoint.settings,
    settingsStudy:{aliases:checkpoint.aliases&&!cut.includes('settingaliases'),
      contexts:checkpoint.polysemy&&!cut.includes('aliascontext'),
      sameInk:cut.includes('settinglinks'),noTransfer:cut.includes('settingmemory'),
      myopic:cut.includes('settingplan'),serial:cut.includes('settingbatch'),
      opaque:cut.includes('settingroles'),noCover:cut.includes('settingcover')},
    material:checkpoint.material&&!cut.includes('printedrules'),
    flowStudy:{residualTests:checkpoint.residualTests&&!cut.includes('suffixproof'),argumentOrder:checkpoint.interchange&&!cut.includes('roleexchange'),
      oneProduct:cut.includes('jointproducts'),noSplit:cut.includes('splitrules'),
      noJoin:cut.includes('joinrules'),immediate:cut.includes('chainrules'),fixed:cut.includes('moveledger')},
    inscription:checkpoint.inscription&&!cut.includes('diagraminput'),
    writing:{noRecall:cut.includes('diagramrecall'),noPlan:cut.includes('diagramplan'),
      noInverse:cut.includes('diagraminverse'),noAnchor:cut.includes('diagramanchor'),
      noObstruction:cut.includes('diagramobstruction')},
    reveal:checkpoint.reveal&&!cut.includes('partialfigures'),
    sight:{returnTests:checkpoint.returnTests&&!cut.includes('returnproof'),inquiryTests:checkpoint.inquiryTests&&!cut.includes('inquiryproof'),ignoreDepth:cut.includes('depthstudy'),noTree:cut.includes('querytree'),
      forget:cut.includes('sightmemory'),noRank:cut.includes('exposureplan'),
      noReveal:cut.includes('disambiguation'),positiveOnly:cut.includes('blankevidence')},
    field:checkpoint.field&&!cut.includes('field'),
    cellField:{...checkpoint.prospectiveFields&&!cut.includes('preflight')&&{preflight:true},...checkpoint.expand&&!cut.includes('dynamicfields')&&{expand:true},intervals:checkpoint.intervals&&!cut.includes('intervalproof'),noSettle:cut.includes('settle'),noRetain:cut.includes('retention'),
      noWrap:cut.includes('seamspace'),noClock:cut.includes('driftclock'),
      noTransmission:cut.includes('crossing'),noRelease:cut.includes('releaseforce'),noRecall:cut.includes('fieldrecall')},
    indication:checkpoint.indication&&!cut.includes('indication'),noDiagnosis:cut.includes('diagnosis'),
    noAssignmentOrder:cut.includes('assignmentorder'),
    balance:checkpoint.balance&&!cut.includes('balance'),
    noPortAgreement:cut.includes('portagreement'),noMargins:cut.includes('marginals'),
    itinerary:checkpoint.itinerary&&!cut.includes('itinerary'),
    noCourseLearning:cut.includes('confidencepath'),noProduct:cut.includes('product'),
    noCover:cut.includes('visitall'),noRays:cut.includes('ray'),
    reinterpret:checkpoint.remap&&!cut.includes('rebind'),
    consensus:checkpoint.remap&&!cut.includes('planvote'),
    tally:checkpoint.capacity&&!cut.includes('tally'),noRollover:cut.includes('rollover'),
    noMultiplicity:cut.includes('multiplicity'),noInventoryReturn:cut.includes('returns'),
    combineConditions:checkpoint.conditions&&!cut.includes('preconditions'),
    noRequirement:cut.includes('coverrule'),noConversion:cut.includes('conversion'),
    noReassign:cut.includes('reassign'),noBypass:cut.includes('bypass'),
    noClearing:cut.includes('clearing'),noSegments:cut.includes('segments'),
    pursue:checkpoint.pursuit&&!cut.includes('pursuit'),
    noHistory:cut.includes('trackcredit'),noExpected:cut.includes('trackestimate'),
    noObservationProof:cut.includes('trackproof'),observePursuit:cut.includes('trackweight'),
    entryEnabled:checkpoint.entries&&!cut.includes('entries'),
    noRelay:cut.includes('propagation'),noRelayTransfer:cut.includes('transfermotion'),
    dependent:checkpoint.coupled&&!cut.includes('dependent'),
    noRecallCompanion:cut.includes('carrymotion'),noResizeMotion:cut.includes('resizemotion'),
    noSurfaceRecall:cut.includes('groundmotion'),noRemoteAccess:cut.includes('remoteaccess'),
    noHazardReturn:cut.includes('deadends'),relaxAssignment:cut.includes('motionbound'),
    referenceSharing:checkpoint.association&&!cut.includes('association'),
    suspendRanking:checkpoint.association&&!cut.includes('suspension'),
    noEqual:cut.includes('equivalence'),noReciprocal:cut.includes('reciprocal'),
    resimulate:checkpoint.revision&&!cut.includes('resimulation'),
    flexible:checkpoint.revision&&!cut.includes('deferral'),
    attainment:checkpoint.revision&&!cut.includes('attainment'),
    strictBoundary:checkpoint.revision&&cut.includes('lateness'),
    conditionalEffects:checkpoint.context&&!cut.includes('contingencies'),
    informative:checkpoint.context&&!cut.includes('information'),
    probeByRole:checkpoint.context&&!cut.includes('roleprobe'),
    noContexts:cut.includes('contexts'),noTracking:cut.includes('tracking'),
    noAliases:cut.includes('aliases'),noContextPlan:cut.includes('contextplan'),
    enclosures:checkpoint.centres&&!cut.includes('centred'),
    generalChannels:checkpoint.centres&&!cut.includes('commands'),
    demonstratedChange:checkpoint.centres&&!cut.includes('tangible'),
    noFamiliarity:cut.includes('familiarity'),
    permutations:checkpoint.permutations&&!cut.includes('permutations'),
    noArrange:cut.includes('arrange'),noOpposite:cut.includes('opposite'),
    noIntersection:cut.includes('intersection'),noDistributionSharing:cut.includes('distribution'),
    noDiscovery:cut.includes('discovercontrols'),noPooling:cut.includes('pooling'),noShift:cut.includes('ordinal'),
    poolReasons:cut.includes('maximal'),
    orientGoals:checkpoint.orientGoals&&!cut.includes('goals'),noConsilience:cut.includes('consilience'),
    noRings:cut.includes('rings'),noOrientChoice:cut.includes('orientchoice'),
    appraisal:checkpoint.calibrated&&!cut.includes('appraisal'),
    completion:checkpoint.completion&&!cut.includes('completion'),noEquations:cut.includes('equations'),
    noGap:cut.includes('gaps'),noTime:cut.includes('quantities'),noRate:cut.includes('rate'),noRing:cut.includes('perimeter'),
    noSharing:cut.includes('sharing'),literalOnly:cut.includes('orbit'),noSynthesis:cut.includes('synthesis'),noCompose:cut.includes('composition'),
    noInverse:cut.includes('inverse'),noReciprocity:cut.includes('reciprocity'),noTurns:cut.includes('turns'),
    noMapping:cut.includes('mapping'),noFactor:cut.includes('factor'),noCarrySymbols:cut.includes('operators'),
    comparisons:checkpoint.comparisons&&!cut.includes('pairedcauses'),
    programTests:checkpoint.programTests&&!cut.includes('programproof'),
    componentTests:checkpoint.componentTests&&!cut.includes('componentproof'),
    residualTests:checkpoint.residualTests&&!cut.includes('suffixproof'),
    inquiryTests:checkpoint.inquiryTests&&!cut.includes('inquiryproof'),
    returnTests:checkpoint.returnTests&&!cut.includes('returnproof'),
    relayTrials:checkpoint.relayTrials&&!cut.includes('conduitproof'),
    transferTests:checkpoint.transferTests&&!cut.includes('scopepriors'),
    warrantTests:checkpoint.warrantTests&&!cut.includes('warrantproof'),
    directedEvidence:checkpoint.directedEvidence&&!cut.includes('risksupport'),
    calendarTests:checkpoint.calendarTests&&!cut.includes('cycleproof'),
    nestTests:checkpoint.nestTests&&!cut.includes('nestproof'),
    liftTests:checkpoint.liftTests&&!cut.includes('preparationcost'),
    scopeTests:checkpoint.scopeTests&&!cut.includes('jointdemand'),
    prescribedTests:checkpoint.prescribedTests&&!cut.includes('fixedinputs'),
    jointTests:checkpoint.jointTests&&!cut.includes('finalrequirements'),
    pairCosts:checkpoint.pairCosts&&!cut.includes('dualestimate'),
    reuseCosts:checkpoint.reuseCosts&&!cut.includes('recompute'),
    exchangeTests:checkpoint.exchangeTests&&!cut.includes('vacancies'),
    performerTests:checkpoint.performerTests&&!cut.includes('performerproof'),
    strokeTests:checkpoint.strokeTests&&!cut.includes('orderproof'),
    financeTests:checkpoint.financeTests&&!cut.includes('availablebalance'),
    reentryTests:checkpoint.reentryTests&&!cut.includes('readagain'),
    intervalTests:checkpoint.intervalTests&&!cut.includes('horizonrisk'),
    supportTests:checkpoint.supportTests&&!cut.includes('supportrecheck'),
    traversalTests:checkpoint.traversalTests&&!cut.includes('crosslayer'),
    channelTests:checkpoint.channelTests&&!cut.includes('pathtarget'),
    configurationTests:checkpoint.configurationTests&&!cut.includes('conditionedrevision'),
    detourTests:checkpoint.detourTests&&!cut.includes('afterdetour'),
    uncoverTests:checkpoint.uncoverTests&&!cut.includes('uncovered'),
    resumeTests:checkpoint.resumeTests&&!cut.includes('suspended'),
    correspondenceTests:checkpoint.correspondenceTests&&!cut.includes('rolegrounding'),
    acquisitionTests:checkpoint.acquisitionTests&&!cut.includes('independentdelivery'),
    scheduleTests:checkpoint.scheduleTests&&!cut.includes('wholeorder'),
    receiverTests:checkpoint.receiverTests&&!cut.includes('aperturegroup'),
    reserveTests:checkpoint.reserveTests&&!cut.includes('futurestock'),
    reverseTests:checkpoint.reverseTests&&!cut.includes('supplybounds'),
    continuityTests:checkpoint.continuityTests&&!cut.includes('repriceorder'),
    registrationTests:checkpoint.registrationTests&&!cut.includes('reregister')&&!cut.includes('observationlink'),
    indirectOrderTests:checkpoint.registrationTests&&!cut.includes('reregister')&&!cut.includes('indirectorder'),
    sharedChannelTests:checkpoint.sharedChannelTests&&!cut.includes('commonprobe'),
    detailTests:checkpoint.detailTests&&!cut.includes('rivaldetail'),
    handoverTests:checkpoint.handoverTests&&!cut.includes('reactiontime'),
    checkpointTests:checkpoint.checkpointTests&&!cut.includes('datetests'),
    focusTests:checkpoint.focusTests&&!cut.includes('focustests'),
    attritionTests:checkpoint.attritionTests&&!cut.includes('residualtests'),
    stationTests:checkpoint.stationTests&&!cut.includes('stationtests'),
    faceTests:checkpoint.faceTests&&!cut.includes('facetrials'),
    scaffolds:checkpoint.scaffolds&&!cut.includes('omitprops'),
    fieldTests:checkpoint.fieldTests&&!cut.includes('fieldcontrasts'),
    trendTests:checkpoint.trendTests&&!cut.includes('trendtrials'),
    crossingTests:checkpoint.crossingTests&&!cut.includes('crosstrials'),
    registerTests:checkpoint.registerTests&&!cut.includes('registertrials'),
    occlusionTests:checkpoint.occlusionTests&&!cut.includes('occludedparts'),
    backwardPush:checkpoint.backwardPush&&!cut.includes('backwardcontacts'),
    suffixTests:checkpoint.suffixTests&&!cut.includes('prefixcredits'),
    correctionTests:checkpoint.correctionTests&&!cut.includes('additionalinputs'),
    actionLessons:checkpoint.actionLessons&&!cut.includes('learnedinputs'),
    responseTests:checkpoint.responseTests&&!cut.includes('testedinputs'),
    targetClasses:checkpoint.targetClasses&&!cut.includes('classlessons'),
    contingent:checkpoint.contingent&&!cut.includes('replyplans'),
    conditionalTests:checkpoint.conditionalTests&&!cut.includes('antecedenttests'),
    branchAccess:checkpoint.branchAccess&&!cut.includes('pointbranches'),
    peerEffects:checkpoint.peerEffects&&!cut.includes('peerlessons'),
    priorityVotes:checkpoint.priorityVotes&&!cut.includes('orderlessons'),
    branchChoices:checkpoint.branchChoices&&!cut.includes('routevotes'),
    meanings:checkpoint.meanings&&!cut.includes('inputmeaning'),
    testMeanings:checkpoint.testMeanings&&!cut.includes('contradictedinputs'),
    trackContents:checkpoint.trackContents&&!cut.includes('movingset'),
    sparseInputs:checkpoint.sparseInputs&&!cut.includes('coverageinputs'),
    scopeRevision:checkpoint.scopeRevision&&!cut.includes('broadscope'),
    rivalGoals:checkpoint.rivalGoals&&!cut.includes('singlegoal'),
    functionInquiry:checkpoint.functionInquiry&&!cut.includes('functionquestion'),
    turnInquiry:checkpoint.turnInquiry&&!cut.includes('turnquestion'),
    possibleEnds:checkpoint.possibleEnds&&!cut.includes('goalgrammar'),
    journeys:!!checkpoint.journeys&&!cut.includes('journeys'),
    sampleLaws:!!checkpoint.sampleLaws&&!cut.includes('samples'),
    vectorLaws:!!checkpoint.vectorLaws&&!cut.includes('vectors'),
    ...checkpoint.continueDistribution&&!cut.includes('resumewitness')&&{continueDistribution:true},
    ...checkpoint.exclusive&&!cut.includes('exclusive')&&{exclusive:{prefer:!cut.includes('rankproof'),rankRoute:!!checkpoint.rankRoute&&!cut.includes('rankproof')}},
    networkLaws:!!checkpoint.networkLaws&&!cut.includes('compoundlimits'),
    visitLaws:!!checkpoint.visitLaws&&!cut.includes('accesslaws'),
    roundLaws:!!checkpoint.roundLaws&&!cut.includes('rounds'),
    stockLaws:!!checkpoint.stockLaws&&!cut.includes('stocklaws'),
    contactLaws:!!checkpoint.contactLaws&&!cut.includes('contactlaws'),
    surveyLaws:!!checkpoint.surveyLaws&&!cut.includes('surveys'),
    scopedOffers:!!checkpoint.scopedOffers&&!cut.includes('witnessed'),
    layerLaws:!!checkpoint.layerLaws&&!cut.includes('layerlaws'),
    licenseAccess:!!checkpoint.licenseAccess&&!cut.includes('licensed'),
    phaseLaws:!!checkpoint.phaseLaws&&!cut.includes('drifts'),
    capacityLaws:!!checkpoint.capacityLaws&&!cut.includes('balances'),
    eventLaws:!!checkpoint.eventLaws&&!cut.includes('precursors'),
    reservationLaws:!!checkpoint.reservationLaws&&!cut.includes('reservations'),
    pulseLaws:!!checkpoint.pulseLaws&&!cut.includes('pulses'),
    materialAnalogies:!!checkpoint.materialAnalogies&&!cut.includes('likeness'),
    analogyOrder:!!checkpoint.analogyOrder&&!cut.includes('orderedanalogies'),
    signalTests:!!checkpoint.signalTests&&!cut.includes('signaltests'),
    enclosureLaws:!!checkpoint.enclosureLaws&&!cut.includes('enclosures'),
    noPriorEvidence:cut.includes('priorevidence'),noExitTest:cut.includes('directionalexit'),
    noCreditExport:cut.includes('creditexport'),
    asymmetric:cut.includes('reversals'),
    observeStages:!!checkpoint.observeStages&&!cut.includes('diagnosticcounts'),
    roleTests:!!checkpoint.roleTests&&!cut.includes('extrapolations'),
    distinctCopies:!!checkpoint.distinctCopies&&!cut.includes('copycredits'),
    retainedCredits:!!checkpoint.retainedCredits&&!cut.includes('retainedcredits'),
    revisitRules:!!checkpoint.revisitRules&&!cut.includes('liveconnections'),
    passivePairs:cut.includes('pairchoice'),
    curveTest:!!checkpoint.curveTest&&!cut.includes('sampling'),
    compareRoutes:!!checkpoint.compareRoutes&&!cut.includes('pairedroutes'),
    operatorVisits:!!checkpoint.operatorVisits&&!cut.includes('operatorvisits'),
    distributedContacts:!!checkpoint.distributedContacts&&!cut.includes('effortnet'),
    preserveConfirmation:!!checkpoint.distributedContacts&&!cut.includes('effortnet')&&!cut.includes('confirmations'),
    frameComparisons:!!checkpoint.frameComparisons&&!cut.includes('framecomparisons'),
    latticeViews:!!checkpoint.latticeViews&&!cut.includes('latticeviews'),
    consumerTests:!!checkpoint.consumerTests&&!cut.includes('consumers'),
    studyNeeds:!!checkpoint.studyNeeds&&!cut.includes('needstudy'),
    useNeeds:!!checkpoint.useNeeds&&!cut.includes('needchoice'),
    visibleProfiles:!!checkpoint.visibleProfiles&&!cut.includes('visibleprofiles'),
    serviceTests:!!checkpoint.serviceTests&&!cut.includes('serviceconditions'),
    episodeTests:!!checkpoint.episodeTests&&!cut.includes('episodetests'),
    timeTests:!!checkpoint.timeTests&&!cut.includes('timeconditions'),
    scopedPrograms:!!checkpoint.scopedPrograms&&!cut.includes('scopedprograms'),
    sequenceTrials:!!checkpoint.sequenceTrials&&!cut.includes('sequencetrials'),
    mobilityTrials:!!checkpoint.mobilityTrials&&!cut.includes('mobilitytrials'),
    tapeTests:!!checkpoint.tapeTests&&!cut.includes('tapetrials'),
    tableTrials:!!checkpoint.tableTrials&&!cut.includes('tabletrials'),
    coupledChecks:!!checkpoint.coupledChecks&&!cut.includes('coupledchecks'),
    returnChecks:!!checkpoint.returnChecks&&!cut.includes('returnchecks'),
    unitChecks:!!checkpoint.unitChecks&&!cut.includes('unitchecks'),
    partialUnits:!!checkpoint.partialUnits&&!cut.includes('partialunits'),
    monitorEffect:!!checkpoint.monitorEffect&&!cut.includes('monitoreffect'),
    seekEffect:!!checkpoint.seekEffect&&!cut.includes('seekeffect'),
    expandEffect:!!checkpoint.expandEffect&&!cut.includes('expandeffect'),
    actEffect:!!checkpoint.actEffect&&!cut.includes('acteffect'),
    exploreEffect:!!checkpoint.exploreEffect&&!cut.includes('exploreeffect'),
    singleEffect:!!checkpoint.singleEffect&&!cut.includes('singleeffect'),
    constructMeans:!!checkpoint.constructMeans&&!cut.includes('constructmeans'),
    ...(checkpoint.bindShortfall&&!cut.includes('bindshortfall')&&{bindShortfall:true}),
    ...(checkpoint.reviseArrival&&!cut.includes('revisearrival')&&{reviseArrival:true}),
    ...(checkpoint.interpretEffects&&!cut.includes('interpreteffects')&&{interpretEffects:true}),
    ...(checkpoint.reserveChoice&&!cut.includes('reservechoice')&&
      {reserveChoice:true,...(checkpoint.skipReuseTest&&{skipReuseTest:true})}),
    ...(checkpoint.carryArrival&&{carryArrival:true}),
    ...(checkpoint.trackDischarge&&{trackDischarge:true}),
    ...(checkpoint.addressMode&&{addressMode:true,noAddressProtection:!!checkpoint.noAddressProtection,
      noAddressConditions:!!checkpoint.noAddressConditions,noAddressReuse:!!checkpoint.noAddressReuse}),
    ...(checkpoint.fieldMode&&{fieldMode:checkpoint.fieldMode,holdField:!!checkpoint.holdField,
      dropFieldEvidence:!!checkpoint.dropFieldEvidence}),
    ...(checkpoint.peerEvidence&&!cut.includes('peerevidence')&&{
      peerEvidence:true,anyPeer:!!checkpoint.anyPeer,observePeer:!!checkpoint.observePeer}),
    ...(checkpoint.compareProjectsByGoal&&!cut.includes('compareprojectsbygoal')&&{compareProjectsByGoal:true,
      allowFresh:!!checkpoint.allowFresh,retainIncumbent:!!checkpoint.retainIncumbent,
      matchOnly:!!checkpoint.matchOnly,consensusOnly:!!checkpoint.consensusOnly}),
    silentRelay:!!checkpoint.silentRelay&&!cut.includes('silentrelay'),
    forgetModel:!!checkpoint.forgetModel&&!cut.includes('forgetmodel'),
    rigidModel:!!checkpoint.rigidModel&&!cut.includes('rigidmodel'),
    relinkMeans:!!checkpoint.relinkMeans&&!cut.includes('relinkmeans'),
    groundInquiry:!!checkpoint.groundInquiry&&!cut.includes('groundinquiry'),
    compareClaims:!!checkpoint.compareClaims&&!cut.includes('compareclaims'),
    compareProjects:!!checkpoint.compareProjects&&!cut.includes('compareprojects'),
    explainProbe:!!checkpoint.explainProbe&&!cut.includes('explainprobe'),
    reconsiderModel:!!checkpoint.reconsiderModel&&!cut.includes('reconsidermodel'),
    honourModel:!!checkpoint.honourModel&&!cut.includes('honourmodel'),
    renewModel:!!checkpoint.renewModel&&!cut.includes('renewmodel'),
    testModel:!!checkpoint.testModel&&!cut.includes('testmodel'),
    recordModel:!!checkpoint.recordModel&&!cut.includes('recordmodel'),
    openModel:!!checkpoint.openModel&&!cut.includes('openmodel'),
    deriveModel:!!checkpoint.deriveModel&&!cut.includes('derivemodel'),
    readModel:!!checkpoint.readModel&&!cut.includes('readmodel'),
    actModel:!!checkpoint.actModel&&!cut.includes('actmodel'),
    preferModel:!!checkpoint.preferModel&&!cut.includes('prefermodel'),
    directModel:!!checkpoint.directModel&&!cut.includes('directmodel'),
    privateModel:!!checkpoint.privateModel&&!cut.includes('privatemodel'),
    undatedModel:!!checkpoint.undatedModel&&!cut.includes('undatedmodel'),
    checkDelivery:!!checkpoint.checkDelivery&&!cut.includes('checkdelivery'),
    checkSurface:!!checkpoint.checkSurface&&!cut.includes('checksurface'),
    surfaceAlternative:!!checkpoint.surfaceAlternative&&!cut.includes('surfacealternative'),
    recordSurface:!!checkpoint.recordSurface&&!cut.includes('recordsurface'),
    continueSurface:!!checkpoint.continueSurface&&!cut.includes('continuesurface'),
    readSurface:!!checkpoint.readSurface&&!cut.includes('readsurface'),
    actSurface:!!checkpoint.actSurface&&!cut.includes('actsurface'),
    compareStakes:!!checkpoint.compareStakes&&!cut.includes('comparestakes'),
    requireSplit:!!checkpoint.requireSplit&&!cut.includes('requiresplit'),
    corroborateContact:!!checkpoint.corroborateContact&&!cut.includes('corroboratecontact'),
    borrowContacts:!!checkpoint.borrowContacts&&!cut.includes('borrowcontacts'),
    passMarksOnly:!!checkpoint.passMarksOnly&&!cut.includes('passmarksonly'),
    fixedContact:!!checkpoint.fixedContact&&!cut.includes('fixedcontact'),
    recordContact:!!checkpoint.recordContact&&!cut.includes('recordcontact'),
    weighSequence:!!checkpoint.weighSequence&&!cut.includes('weighsequence'),
    pursueContact:!!checkpoint.pursueContact&&!cut.includes('pursuecontact'),
    readContact:!!checkpoint.readContact&&!cut.includes('readcontact'),
    actContact:!!checkpoint.actContact&&!cut.includes('actcontact'),
    tryContact:!!checkpoint.tryContact&&!cut.includes('trycontact'),
    soleGround:!!checkpoint.soleGround&&!cut.includes('soleground'),
    seekCondition:!!checkpoint.seekCondition&&!cut.includes('seekcondition'),
    retryCondition:!!checkpoint.retryCondition&&!cut.includes('retrycondition'),
    stageCondition:!!checkpoint.stageCondition&&!cut.includes('stagecondition'),
    unconditionalRole:!!checkpoint.unconditionalRole&&!cut.includes('unconditionalrole'),
    reviseRoles:!!checkpoint.reviseRoles&&!cut.includes('reviseroles'),
    keepRoles:!!checkpoint.keepRoles&&!cut.includes('keeproles'),
    requestRoles:!!checkpoint.requestRoles&&!cut.includes('requestroles'),
    composeRoles:!!checkpoint.composeRoles&&!cut.includes('composeroles'),
    deferRoles:!!checkpoint.deferRoles&&!cut.includes('deferroles'),
    rolePrograms:!!checkpoint.rolePrograms&&!cut.includes('roleprograms'),
    readOnlyRoles:!!checkpoint.readOnlyRoles&&!cut.includes('readonlyroles'),
    unaskedRoles:!!checkpoint.unaskedRoles&&!cut.includes('unaskedroles'),
    forgetRoles:!!checkpoint.forgetRoles&&!cut.includes('forgetroles'),
    keepOperator:!!checkpoint.keepOperator&&!cut.includes('keepoperator'),
    readIntent:!!checkpoint.readIntent&&!cut.includes('readintent'),
    useIntent:!!checkpoint.useIntent&&!cut.includes('useintent'),
    retryIntent:!!checkpoint.retryIntent&&!cut.includes('retryintent'),
    anchorDenials:!!checkpoint.anchorDenials&&!cut.includes('anchordenials'),
    followAlternatives:!!checkpoint.followAlternatives&&!cut.includes('followalternatives'),
    readDenials:!!checkpoint.readDenials&&!cut.includes('readdenials'),
    bindDenials:!!checkpoint.bindDenials&&!cut.includes('binddenials'),
    useDenials:!!checkpoint.useDenials&&!cut.includes('usedenials'),
    oneDenial:!!checkpoint.oneDenial&&!cut.includes('onedenial'),
    readAssignmentGate:!!checkpoint.readAssignmentGate&&!cut.includes('readassignmentgate'),
    learnProtected:!!checkpoint.learnProtected&&!cut.includes('learnprotected'),
    retainProtected:!!checkpoint.retainProtected&&!cut.includes('retainprotected'),
    initialProposal:!!checkpoint.initialProposal&&!cut.includes('initialproposal'),
    longerWindow:!!checkpoint.longerWindow&&!cut.includes('longerwindow'),
    retainSigns:!!checkpoint.retainSigns&&!cut.includes('retainsigns'),
    disjointSigns:!!checkpoint.disjointSigns&&!cut.includes('disjointsigns'),
    waitForSigns:!!checkpoint.waitForSigns&&!cut.includes('waitforsigns'),
    reverseAlphabet:!!checkpoint.reverseAlphabet&&!cut.includes('reversealphabet'),
    anonymousRoles:!!checkpoint.anonymousRoles&&!cut.includes('anonymousroles'),
    studyAssignment:!!checkpoint.studyAssignment&&!cut.includes('studyassignment'),
    useAssignment:!!checkpoint.useAssignment&&!cut.includes('useassignment'),
    independentEdges:!!checkpoint.independentEdges&&!cut.includes('independentedges'),
    namedEdges:!!checkpoint.namedEdges&&!cut.includes('namededges'),
    bypassCheck:!!checkpoint.bypassCheck&&!cut.includes('bypasscheck'),
    shareEdits:!!checkpoint.shareEdits&&!cut.includes('shareedits'),
    readObligation:!!checkpoint.readObligation&&!cut.includes('readobligation'),
    useObligation:!!checkpoint.useObligation&&!cut.includes('useobligation'),
    testExamples:!!checkpoint.testExamples&&!cut.includes('testexamples'),
    updateScope:!!checkpoint.updateScope&&!cut.includes('updatescope'),
    resumeEffects:!!checkpoint.resumeEffects&&!cut.includes('resumeeffects'),
    studyPeers:!!checkpoint.studyPeers&&!cut.includes('studypeers'),
    applyPeers:!!checkpoint.applyPeers&&!cut.includes('applypeers'),
    continuePeers:!!checkpoint.continuePeers&&!cut.includes('continuepeers'),
    studyCohort:!!checkpoint.studyCohort&&!cut.includes('studycohort'),
    applyCohort:!!checkpoint.applyCohort&&!cut.includes('applycohort'),
    followCohort:!!checkpoint.followCohort&&!cut.includes('followcohort'),
    readOccasion:!!checkpoint.readOccasion&&!cut.includes('readoccasion'),
    useOccasion:!!checkpoint.useOccasion&&!cut.includes('useoccasion'),
    onlyPresence:!!checkpoint.onlyPresence&&!cut.includes('onlypresence'),
    deferReturn:!!checkpoint.deferReturn&&!cut.includes('deferreturn'),
    verifyReturn:!!checkpoint.verifyReturn&&!cut.includes('verifyreturn'),
    recordReturn:!!checkpoint.recordReturn&&!cut.includes('recordreturn'),
    unanimousReturn:!!checkpoint.unanimousReturn&&!cut.includes('unanimousreturn'),
    singleReturn:!!checkpoint.singleReturn&&!cut.includes('singlereturn'),
    resumeEffect:!!checkpoint.resumeEffect&&!cut.includes('resumeeffect'),
    resumeExact:!!checkpoint.resumeExact&&!cut.includes('resumeexact'),
    resumeQuiet:!!checkpoint.resumeQuiet&&!cut.includes('resumequiet'),
    resumeDrop:!!checkpoint.resumeDrop&&!cut.includes('resumedrop'),
    compareRefusal:!!checkpoint.compareRefusal&&!cut.includes('comparerefusal'),
    quietScope:!!checkpoint.quietScope&&!cut.includes('quietscope'),
    onlyDetour:!!checkpoint.onlyDetour&&!cut.includes('onlydetour'),
    ignoreReading:!!checkpoint.ignoreReading&&!cut.includes('ignorereading'),
    reviewReturn:!!checkpoint.reviewReturn&&!cut.includes('reviewreturn'),
    strictReserve:!!checkpoint.strictReserve&&!cut.includes('strictreserve'),
    needTrace:!!checkpoint.needTrace&&!cut.includes('needtrace'),
    needDrive:!!checkpoint.needDrive&&!cut.includes('needdrive'),
    needPassive:!!checkpoint.needPassive&&!cut.includes('needpassive'),
    omitInversion:!!checkpoint.omitInversion&&!cut.includes('omitinversion'),
    omitMeans:!!checkpoint.omitMeans&&!cut.includes('omitmeans'),
    forgetSuffix:!!checkpoint.forgetSuffix&&!cut.includes('forgetsuffix'),
    blindBreadth:!!checkpoint.blindBreadth&&!cut.includes('blindbreadth'),
    smallerSearch:!!checkpoint.smallerSearch&&!cut.includes('smallersearch'),
    largerSearch:!!checkpoint.largerSearch&&!cut.includes('largersearch'),
    forecastParticipants:!!checkpoint.forecastParticipants&&!cut.includes('forecastparticipants'),
    applyParticipants:!!checkpoint.applyParticipants&&!cut.includes('applyparticipants'),
    singleParticipant:!!checkpoint.singleParticipant&&!cut.includes('singleparticipant'),
    surveyScope:!!checkpoint.surveyScope&&!cut.includes('surveyscope'),
    fixedSurvey:!!checkpoint.fixedSurvey&&!cut.includes('fixedsurvey'),
    useSurvey:!!checkpoint.useSurvey&&!cut.includes('usesurvey'),
    widenSurvey:!!checkpoint.widenSurvey&&!cut.includes('widensurvey'),
    scopeWitness:!!checkpoint.scopeWitness&&!cut.includes('scopewitness'),
    noneWitness:!!checkpoint.noneWitness&&!cut.includes('nonewitness'),
    requireReading:!!checkpoint.requireReading&&!cut.includes('requirereading'),
    recallReading:!!checkpoint.recallReading&&!cut.includes('recallreading'),
    projectWitness:!!checkpoint.projectWitness&&!cut.includes('projectwitness'),
    storeWitness:!!checkpoint.storeWitness&&!cut.includes('storewitness'),
    reverseWitness:!!checkpoint.reverseWitness&&!cut.includes('reversewitness'),
    strictWitness:!!checkpoint.strictWitness&&!cut.includes('strictwitness'),
    fixedWitness:!!checkpoint.fixedWitness&&!cut.includes('fixedwitness'),
    readPaid:!!checkpoint.readPaid&&!cut.includes('readpaid'),
    usePaid:!!checkpoint.usePaid&&!cut.includes('usepaid'),
    priorPaid:!!checkpoint.priorPaid&&!cut.includes('priorpaid'),
    freePaid:!!checkpoint.freePaid&&!cut.includes('freepaid'),
    mixedPaid:!!checkpoint.mixedPaid&&!cut.includes('mixedpaid'),
    sizePaid:!!checkpoint.sizePaid&&!cut.includes('sizepaid'),
    forecastReuse:!!checkpoint.forecastReuse&&!cut.includes('forecastreuse'),
    allowReuse:!!checkpoint.allowReuse&&!cut.includes('allowreuse'),
    pastReuse:!!checkpoint.pastReuse&&!cut.includes('pastreuse'),
    oppositeReuse:!!checkpoint.oppositeReuse&&!cut.includes('oppositereuse'),
    changedReuse:!!checkpoint.changedReuse&&!cut.includes('changedreuse'),
    learnRecipient:!!checkpoint.learnRecipient&&!cut.includes('learnrecipient'),
    continuousRecipient:!!checkpoint.continuousRecipient&&!cut.includes('continuousrecipient'),
    transferRecipient:!!checkpoint.transferRecipient&&!cut.includes('transferrecipient'),
    connectPlans:!!checkpoint.connectPlans&&!cut.includes('connectplans'),
    useRecipient:!!checkpoint.useRecipient&&!cut.includes('userecipient'),
    anyRecipient:!!checkpoint.anyRecipient&&!cut.includes('anyrecipient'),
    flatRecipient:!!checkpoint.flatRecipient&&!cut.includes('flatrecipient'),
    priorRecipient:!!checkpoint.priorRecipient&&!cut.includes('priorrecipient'),
    traceOrderPlans:!!checkpoint.traceOrderPlans&&!cut.includes('traceorderplans'),
    compareOrderPairs:!!checkpoint.compareOrderPairs&&!cut.includes('compareorderpairs'),
    useOrderPairs:!!checkpoint.useOrderPairs&&!cut.includes('useorderpairs'),
    presentPair:!!checkpoint.presentPair&&!cut.includes('presentpair'),
    possiblePair:!!checkpoint.possiblePair&&!cut.includes('possiblepair'),
    effectPair:!!checkpoint.effectPair&&!cut.includes('effectpair'),
    studyOperand:!!checkpoint.studyOperand&&!cut.includes('studyoperand'),
    applyOperand:!!checkpoint.applyOperand&&!cut.includes('applyoperand'),
    inputOperand:!!checkpoint.inputOperand&&!cut.includes('inputoperand'),
    agreeOperand:!!checkpoint.agreeOperand&&!cut.includes('agreeoperand'),
    earlyOperand:!!checkpoint.earlyOperand&&!cut.includes('earlyoperand'),
    widePurpose:!!checkpoint.widePurpose&&!cut.includes('widepurpose'),
    projectPurpose:!!checkpoint.projectPurpose&&!cut.includes('projectpurpose'),
    markerPurpose:!!checkpoint.markerPurpose&&!cut.includes('markerpurpose'),
    purposeStudy:!!checkpoint.purposeStudy&&!cut.includes('purposestudy'),
    applyPurpose:!!checkpoint.applyPurpose&&!cut.includes('applypurpose'),
    unrestrictedPurpose:!!checkpoint.unrestrictedPurpose&&!cut.includes('unrestrictedpurpose'),
    bootstrapPurpose:!!checkpoint.bootstrapPurpose&&!cut.includes('bootstrappurpose'),
    onlyRepresentatives:!!checkpoint.onlyRepresentatives&&!cut.includes('onlyrepresentatives'),
    onlyExtensions:!!checkpoint.onlyExtensions&&!cut.includes('onlyextensions'),
    argumentStudy:!!checkpoint.argumentStudy&&!cut.includes('argumentstudy'),
    applyArguments:!!checkpoint.applyArguments&&!cut.includes('applyarguments'),
    expandArguments:!!checkpoint.expandArguments&&!cut.includes('expandarguments'),
    linkArguments:!!checkpoint.linkArguments&&!cut.includes('linkarguments'),
    recallCredit:!!checkpoint.recallCredit&&!cut.includes('recallcredit'),
    applyCredit:!!checkpoint.applyCredit&&!cut.includes('applycredit'),
    checkContribution:!!checkpoint.checkContribution&&!cut.includes('checkcontribution'),
    placeSupport:!!checkpoint.placeSupport&&!cut.includes('placesupport'),
    includeOverlay:!!checkpoint.includeOverlay&&!cut.includes('includeoverlay'),
    testPositions:!!checkpoint.testPositions&&!cut.includes('testpositions'),
    preserveActor:!!checkpoint.preserveActor&&!cut.includes('preserveactor'),
    alignHoles:!!checkpoint.alignHoles&&!cut.includes('alignholes'),
    testAlignment:!!checkpoint.testAlignment&&!cut.includes('testalignment'),
    compareContacts:!!checkpoint.compareContacts&&!cut.includes('comparecontacts'),
    discriminateAxes:!!checkpoint.discriminateAxes&&!cut.includes('discriminateaxes'),
    knownControls:!!checkpoint.knownControls&&!cut.includes('knowncontrols'),
    variablePartners:!!checkpoint.variablePartners&&!cut.includes('variablepartners'),
    moreQuestions:!!checkpoint.moreQuestions&&!cut.includes('morequestions'),
    shareArrivals:!!checkpoint.shareArrivals&&!cut.includes('sharearrivals'),
    groupSubjects:!!checkpoint.groupSubjects&&!cut.includes('groupsubjects'),
    reviseAppearance:!!checkpoint.reviseAppearance&&!cut.includes('reviseappearance'),
    renewMeans:!!checkpoint.renewMeans&&!cut.includes('renewmeans'),
    jointEffects:!!checkpoint.jointEffects&&!cut.includes('jointeffects'),
    rememberDomain:!!checkpoint.rememberDomain&&!cut.includes('rememberdomain'),
    adaptDomain:!!checkpoint.adaptDomain&&!cut.includes('adaptdomain'),
    forgetVisit:!!checkpoint.forgetVisit&&!cut.includes('forgetvisit'),
    resurvey:!!checkpoint.resurvey&&!cut.includes('resurvey'),
    projectSupport:!!checkpoint.projectSupport&&!cut.includes('projectsupport'),
    usePartner:!!checkpoint.usePartner&&!cut.includes('usepartner'),
    joinTransfers:!!checkpoint.joinTransfers&&!cut.includes('jointransfers'),
    participantTrial:!!checkpoint.participantTrial&&!cut.includes('participanttrial'),
    scopeBlocks:!!checkpoint.scopeBlocks&&!cut.includes('scopeblocks'),
    keepMembership:!!checkpoint.keepMembership&&!cut.includes('keepmembership'),
    trackPeriods:!!checkpoint.trackPeriods&&!cut.includes('trackperiods'),
    testPeers:!!checkpoint.testPeers&&!cut.includes('testpeers'),
    composePeriods:!!checkpoint.composePeriods&&!cut.includes('composeperiods'),
    inferMaterial:!!checkpoint.inferMaterial&&!cut.includes('infermaterial'),
    checkHistory:!!checkpoint.checkHistory&&!cut.includes('checkhistory'),
    avoidRepeat:!!checkpoint.avoidRepeat&&!cut.includes('avoidrepeat'),
    checkPersistence:!!checkpoint.checkPersistence&&!cut.includes('checkpersistence'),
    checkCalibration:!!checkpoint.checkCalibration&&!cut.includes('checkcalibration'),
    reopenContext:!!checkpoint.reopenContext&&!cut.includes('reopencontext'),
    imagineMeans:!!checkpoint.imagineMeans&&!cut.includes('imaginemeans'),
    reuseCompletion:!!checkpoint.reuseCompletion&&!cut.includes('reusecompletion'),
    seekCapability:!!checkpoint.seekCapability&&!cut.includes('seekcapability'),
    acquireCapability:!!checkpoint.acquireCapability&&!cut.includes('acquirecapability'),
    discoverPreconditions:!!checkpoint.discoverPreconditions&&!cut.includes('discoverpreconditions'),
    composePreconditions:!!checkpoint.composePreconditions&&!cut.includes('composepreconditions'),
    rememberExperiment:!!checkpoint.rememberExperiment&&!cut.includes('rememberexperiment'),
    examineApproach:!!checkpoint.examineApproach&&!cut.includes('examineapproach'),
    functionContacts:!!checkpoint.functionContacts&&!cut.includes('functioncontacts'),
    reviewCourse:!!checkpoint.reviewCourse&&!cut.includes('reviewcourse'),
    earlyReview:!!checkpoint.earlyReview&&!cut.includes('earlyreview'),
    contextTrials:!!checkpoint.contextTrials&&!cut.includes('contexttrials'),
    applyContext:!!checkpoint.applyContext&&!cut.includes('applycontext'),
    contextLenses:!!checkpoint.contextLenses&&!cut.includes('contextlenses'),
    equalContext:!!checkpoint.equalContext&&!cut.includes('equalcontext'),
    carryVisit:!!checkpoint.carryVisit&&!cut.includes('carryvisit'),
    guardCondition:!!checkpoint.guardCondition&&!cut.includes('guardcondition'),
    inspectVisits:!!checkpoint.inspectVisits&&!cut.includes('inspectvisits'),
    contrastProgress:!!checkpoint.contrastProgress&&!cut.includes('contrastprogress'),
    tripOrder:!!checkpoint.tripOrder&&!cut.includes('triporder'),
    compareOrder:!!checkpoint.compareOrder&&!cut.includes('compareorder'),
    recalledSites:!!checkpoint.recalledSites&&!cut.includes('recalledsites'),
    directRecall:!!checkpoint.directRecall&&!cut.includes('directrecall'),
    reviseScope:!!checkpoint.reviseScope&&!cut.includes('revisescope'),
    askScope:!!checkpoint.askScope&&!cut.includes('askscope'),
    sharedMotion:!!checkpoint.sharedMotion&&!cut.includes('sharedmotion'),
    inferSurface:!!checkpoint.inferSurface&&!cut.includes('infersurface'),
    unrestrictedSurface:!!checkpoint.unrestrictedSurface&&!cut.includes('unrestrictedsurface'),
    approachChoice:!!checkpoint.approachChoice&&!cut.includes('approachchoice'),
    stalledApproach:!!checkpoint.stalledApproach&&!cut.includes('stalledapproach'),
    preparedVisits:!!checkpoint.preparedVisits&&!cut.includes('preparedvisits'),
    hideArrival:!!checkpoint.hideArrival&&!cut.includes('hidearrival'),
    isolateVisits:!!checkpoint.isolateVisits&&!cut.includes('isolatevisits'),
    movingGoals:!!checkpoint.movingGoals&&!cut.includes('movinggoals'),
    questionSites:!!checkpoint.questionSites&&!cut.includes('questionsites'),
    effectChannels:!!checkpoint.effectChannels&&!cut.includes('effectchannels'),
    effectInquiry:!!checkpoint.effectInquiry&&!cut.includes('effectinquiry'),
    effectRevision:!!checkpoint.effectRevision&&!cut.includes('effectrevision'),
    effectTests:!!checkpoint.effectTests&&!cut.includes('effecttests'),
    effectStuck:!!checkpoint.effectStuck&&!cut.includes('effectstuck'),
    receiverParts:!!checkpoint.receiverParts&&!cut.includes('receiverparts'),
    receiverCommitment:!!checkpoint.receiverCommitment&&!cut.includes('receivercommitment'),
    receiverQuestions:!!checkpoint.receiverQuestions&&!cut.includes('receiverquestions'),
    receiverPaths:!!checkpoint.receiverPaths&&!cut.includes('receiverpaths'),
    operationEvidence:!!checkpoint.operationEvidence&&!cut.includes('operationevidence'),
    recurrentRole:!!checkpoint.recurrentRole&&!cut.includes('recurrentrole'),
    hideActor:!!checkpoint.hideActor&&!cut.includes('hideactor'),
    motionView:!!checkpoint.motionView&&!cut.includes('motionview'),
    pairedLive:!!checkpoint.pairedLive&&!cut.includes('pairedlive'),
    pairedPrior:!!checkpoint.pairedPrior&&!cut.includes('pairedprior'),
    archiveActivation:!!checkpoint.archiveActivation&&!cut.includes('archiveactivation'),
    contingentActivation:!!checkpoint.contingentActivation&&!cut.includes('contingentactivation'),
    prefixActivation:!!checkpoint.prefixActivation&&!cut.includes('prefixactivation'),
    verifyActivation:!!checkpoint.verifyActivation&&!cut.includes('verifyactivation'),
    frontierOrder:!!checkpoint.frontierOrder&&!cut.includes('frontierorder'),
    frontierPassive:!!checkpoint.frontierPassive&&!cut.includes('frontierpassive'),
    frontierInquiry:!!checkpoint.frontierInquiry&&!cut.includes('frontierinquiry'),
    pairedActivation:!!checkpoint.pairedActivation&&!cut.includes('pairedactivation'),
    circuitActivation:!!checkpoint.circuitActivation&&!cut.includes('circuitactivation'),
    returnActivation:!!checkpoint.returnActivation&&!cut.includes('returnactivation'),
    testActivation:!!checkpoint.testActivation&&!cut.includes('testactivation'),
    reviseActivation:!!checkpoint.reviseActivation&&!cut.includes('reviseactivation'),
    maskActivation:!!checkpoint.maskActivation&&!cut.includes('maskactivation'),
    fixedActivation:!!checkpoint.fixedActivation&&!cut.includes('fixedactivation'),
    inferVacancy:!!checkpoint.inferVacancy&&!cut.includes('infervacancy'),
    maskDestination:!!checkpoint.maskDestination&&!cut.includes('maskdestination'),
    planGuard:!!checkpoint.planGuard&&!cut.includes('planguard'),
    projectedInquiry:!!checkpoint.projectedInquiry&&!cut.includes('projectedinquiry'),
    projectedTransfer:!!checkpoint.projectedTransfer&&!cut.includes('projectedtransfer'),
    roleInquiry:!!checkpoint.roleInquiry&&!cut.includes('roleinquiry'),
    roleTransfer:!!checkpoint.roleTransfer&&!cut.includes('roletransfer'),
    pairedControls:!!checkpoint.pairedControls&&!cut.includes('pairedcontrols'),
    centeredRecall:!!checkpoint.centeredRecall&&!cut.includes('centeredrecall'),
    preferenceRecall:!!checkpoint.preferenceRecall&&!cut.includes('preferencerecall'),
    offsetCompass:!!checkpoint.offsetCompass&&!cut.includes('offsetcompass'),
    semanticSearch:!!checkpoint.semanticSearch&&!cut.includes('semanticsearch'),
    routePermission:!!checkpoint.routePermission&&!cut.includes('routepermission'),
    routeDetours:!!checkpoint.routeDetours&&!cut.includes('routedetours'),
    earnedRoute:!!checkpoint.earnedRoute&&!cut.includes('earnedroute'),
    imagineSurface:!!checkpoint.imagineSurface&&!cut.includes('imaginesurface'),
    extendSupport:!!checkpoint.extendSupport&&!cut.includes('extendsupport'),
    surfaceInquiry:!!checkpoint.surfaceInquiry&&!cut.includes('surfaceinquiry'),
    deferredQuestions:!!checkpoint.deferredQuestions&&!cut.includes('deferredquestions'),
    contactExperiments:!!checkpoint.contactExperiments&&!cut.includes('contactexperiments'),
    projectedChoice:!!checkpoint.projectedChoice&&!cut.includes('projectedchoice'),
    relativeEdits:!!checkpoint.relativeEdits&&!cut.includes('relativeedits'),
    sweepEscape:!!checkpoint.sweepEscape&&!cut.includes('sweepescape'),
    routineEscape:!!checkpoint.routineEscape&&!cut.includes('routineescape'),
    learnRoute:!!checkpoint.learnRoute&&!cut.includes('learnroute'),
    measureRoute:!!checkpoint.measureRoute&&!cut.includes('measureroute'),
    reserveArrival:!!checkpoint.reserveArrival&&!cut.includes('reservearrival'),
    arrivalOpportunity:!!checkpoint.arrivalOpportunity&&!cut.includes('arrivalopportunity'),
    conditionalArrival:!!checkpoint.conditionalArrival&&!cut.includes('conditionalarrival'),
    guardedRecall:!!checkpoint.guardedRecall&&!cut.includes('guardedrecall'),
    contactIntent:!!checkpoint.contactIntent&&!cut.includes('contactintent'),
    successGrammar:!!checkpoint.successGrammar&&!cut.includes('successgrammar'),
    effectContrast:!!checkpoint.effectContrast&&!cut.includes('effectcontrast'),
    actionTransport:!!checkpoint.actionTransport&&!cut.includes('actiontransport'),
    roleComparison:!!checkpoint.roleComparison&&!cut.includes('rolecomparison'),
    functionalOrder:!!checkpoint.functionalOrder&&!cut.includes('functionalorder'),
    functionalRoles:!!checkpoint.functionalRoles&&!cut.includes('functionalroles')&&!(checkpoint.successGrammar&&cut.includes('successgrammar')),
    addressSpace:!!checkpoint.addressSpace&&!cut.includes('addressspace'),
    meaningFrozen:!!checkpoint.meaningFrozen&&!cut.includes('meaningfrozen'),
    meaningPrior:!!checkpoint.meaningPrior&&!cut.includes('meaningprior')&&
      !(checkpoint.contextLenses&&cut.includes('contextlenses')),
    meaningBranches:!!checkpoint.meaningBranches&&!cut.includes('meaningbranches')&&!(checkpoint.successGrammar&&cut.includes('successgrammar')),
    terminalGrowth:!!checkpoint.terminalGrowth&&!cut.includes('terminalgrowth'),
    responseDynamic:!!checkpoint.responseDynamic&&!cut.includes('responsedynamic'),
    responsePrior:!!checkpoint.responsePrior&&!cut.includes('responseprior'),
    responseLearning:!!checkpoint.responseLearning&&!cut.includes('responselearning'),
    obligationTours:!!checkpoint.obligationTours&&!cut.includes('obligationtours'),
    supportPlans:!!checkpoint.supportPlans&&!cut.includes('supportplans'),
    conditionalWorlds:!!checkpoint.conditionalWorlds&&!cut.includes('conditionalworlds'),
    possibilities:!!checkpoint.possibilities&&!cut.includes('possibilities'),
    offerTargets:!!checkpoint.offerTargets&&!cut.includes('rolebinding'),
    variableControls:checkpoint.variableControls&&!cut.includes('adaptivegroups'),
    staticControls:checkpoint.staticControls&&!cut.includes('adaptivegroups'),
    fixedResponses:!!checkpoint.fixedResponses&&!cut.includes('adaptivegroups'),
    fixedRoles:!!checkpoint.fixedRoles&&!cut.includes('adaptivegroups'),
    continuationTests:checkpoint.continuationTests&&!cut.includes('continuationtrials'),
    readability:!!checkpoint.readability&&!cut.some(k=>['readability','selfaudit','accesscontrast'].includes(k)),
    forgetCoverage:!!checkpoint.selfAudit&&(!!checkpoint.forgetCoverage||cut.includes('readhistory')),
    selfAudit:!!checkpoint.selfAudit&&!cut.includes('selfaudit')&&!cut.includes('accesscontrast'),
    accessChanges:checkpoint.accessChanges&&!cut.includes('accesscontrast'),
    futureChoice:checkpoint.futureChoice&&!cut.includes('projectiontrial'),
    possibleUses:checkpoint.possibleUses&&!cut.includes('futureuses'),
    deferredUses:checkpoint.deferredUses&&!cut.includes('delayedends'),
    allowPose:!cut.includes('motionpose'),allowChallenge:!cut.includes('inquiryguard'),
    noKeyRestart:cut.includes('inputrestart'),
    meaningSource:cut.includes('localmeaning')?'checkedLocal':cut.includes('priormeaning')?'checkedPrior':'contrast',
    localDirections:cut.includes('localdirections'),
    orderPrior:cut.includes('localorders')?'local':cut.includes('imageorders')?'image':cut.includes('previousorders')?'previous':'experience',
    scopeInquiry:checkpoint.scopeInquiry&&!cut.includes('scopeprobe'),
    regular:checkpoint.regular&&!cut.includes('regularity'),
    noPreserve:cut.includes('preserve'),noPeriod:cut.includes('period'),noReflection:cut.includes('reflections'),
    noClosureOfGroup:cut.includes('subgroup'),noMask:cut.includes('outliers'),noCarry:cut.includes('carry'),
    discrimination:checkpoint.discrimination&&!cut.includes('discrimination'),
    keepFrequency:cut.includes('correctedchoice')||checkpoint.regular&&!cut.includes('reservation'),
    comparable:checkpoint.discrimination&&!cut.includes('peers'),anyPurpose:cut.includes('taskmatch'),
    contacts:checkpoint.contacts&&!cut.includes('contacts'),
    absoluteScale:cut.includes('relativeunit'),observationOnly:checkpoint.discrimination||cut.includes('contactchoice'),
    onlyShape:cut.includes('contextterms'),onlyStructure:cut.includes('shapeterms'),allowConflict:cut.includes('corroboration'),
    nonTrivial:checkpoint.correspond&&!cut.includes('tautology'),
    correspond:checkpoint.correspond&&!cut.includes('assignment'),
    noClosure:cut.includes('closure'),noInterior:cut.includes('interior'),noBridge:cut.includes('bridges'),
    interpret:checkpoint.interpret&&!cut.includes('examples'),
    noPanel:cut.includes('enclosure'),noPersist:cut.includes('persist'),
    noNeighborhood:cut.includes('neighborhoods'),noInherit:cut.includes('inherit'),
    noVocabulary:cut.includes('vocabulary'),noCoupling:cut.includes('coupling'),
    noSpread:cut.includes('spread'),noMarkLink:cut.includes('linkage'),noSplit:cut.includes('split'),
    cases:checkpoint.cases&&!cut.includes('cases'),localCases:cut.includes('judges'),
    noExemplars:cut.includes('exemplars'),noCounterparts:cut.includes('counterparts'),
    noJoin:cut.includes('conjunction'),noOrder:cut.includes('ordering'),noToken:cut.includes('literals'),noCardinality:cut.includes('cardinality'),
    undamped:cut.includes('prudence'),observeCases:cut.includes('decision'),
    survey:checkpoint.survey&&!cut.includes('survey'),noRebuild:cut.includes('rebuild'),
    noSeek:cut.includes('seek'),noAperture:cut.includes('aperture'),noInterval:cut.includes('interval'),
    noSupportFilter:cut.includes('supportshape'),noFunctionalTarget:cut.includes('functional'),
    noUnlocated:cut.includes('unlocated'),noPreferAction:cut.includes('preferaction'),
    timed:checkpoint.timed&&!cut.includes('rhythm'),plainClock:cut.includes('phaseproof'),
    noContrast:cut.includes('independent'),noActor:cut.includes('actor'),noReserve:cut.includes('reserve'),
    noUrgency:cut.includes('urgency'),noGating:cut.includes('gating'),unconditional:cut.includes('clocks'),
    recruit:checkpoint.composition&&!cut.includes('structure'),
    noNovel:cut.includes('novel'),noSubstitute:cut.includes('transport'),noGuide:cut.includes('guide'),
    noWidth:cut.includes('width'),noEstimate:cut.includes('estimate'),
    noCourse:cut.includes('course'),noConserve:cut.includes('retain'),noRim:cut.includes('rim'),
    conforms:checkpoint.conforms&&!cut.includes('accord'),
    noAmount:cut.includes('amount'),noMargin:cut.includes('margin'),
    noVariants:cut.includes('variants'),isolateProperties:cut.includes('property'),
    noCarryLaw:cut.includes('law'),noDrift:cut.includes('drift'),
    motion:checkpoint.motion,untrimmed:cut.includes('trim'),
    fixedMotion:cut.includes('motionhistory'),silentResponse:cut.includes('influence'),
    chains:checkpoint.chains,barePartners:cut.includes('linkshape'),flatNeed:cut.includes('flatten'),
    noChainGuard:cut.includes('chaincare'),combine:checkpoint.chains&&!cut.includes('combine'),
    plainPartners:cut.includes('unweighted'),noTie:cut.includes('tiebreak'),
    repair:checkpoint.repair&&!cut.includes('repair'),noIsolate:cut.includes('isolate'),noRenewal:cut.includes('renewal'),
    invariant:checkpoint.invariant,diffuse:cut.includes('precise'),exactAnalogy:cut.includes('learnt'),registration:checkpoint.registration&&!cut.includes('registration'),
    fixedExpectations:cut.includes('conditioning'),bound:checkpoint.registration,unprotect:cut.includes('protection'),noCounterpart:cut.includes('counterpart'),
    exclude:['reaction','momentum','tendency'].flatMap((name,i)=>cut.includes(name)?[['response','preserved','preferred'][i]]:[]),
    noProjection:cut.includes('projection'),noFrame:cut.includes('consistent'),noRecode:cut.includes('recode'),noContext:cut.includes('neighbour'),transactions:checkpoint.transactions&&!cut.includes('transactions'),noReturn:cut.includes('retrace'),initiative:checkpoint.initiative&&!cut.includes('initiative'),plainVote:cut.includes('opportunity'),
    noOrigin:cut.includes('origin'),noReception:cut.includes('reception'),noChangeRole:cut.includes('revisionrole'),
    global:cut.includes('stability')||cut.includes('guard'),free:cut.includes('guard'),noExperience:cut.includes('experience'),noNecessity:cut.includes('necessity'),noPairing:cut.includes('pairing'),observing:cut.includes('vote'),noExposure:cut.includes('exposure'),noReliability:cut.includes('reliability'),noAxes:cut.includes('axes'),noCaution:cut.includes('caution'),noExchange:cut.includes('exchange'),noRedirect:cut.includes('redirect'),noDepletion:cut.includes('depletion'),
    spatial:checkpoint.spatial,purpose:checkpoint.purpose,
    probe:checkpoint.probe&&!cut.includes('experiments')&&!cut.includes('order'),
    reference:checkpoint.reference&&!cut.includes('reference'),noSubstitution:cut.includes('substitution'),
    noTiming:cut.includes('timing'),noPreview:cut.includes('preview'),noConfirmation:cut.includes('confirmation'),
    noCycle:cut.includes('cycle'),noRivals:cut.includes('rivals'),
    noAllocation:cut.includes('allocation'),noConstraints:cut.includes('constraints'),unbound:cut.includes('binding'),
    noLocal:cut.includes('locality'),noRecipient:cut.includes('recipient'),noSelect:cut.includes('selection'),noPractice:cut.includes('practice'),noRecall:cut.includes('recall'),noWitness:cut.includes('witness'),noConsensus:cut.includes('consensus'),noRevision:cut.includes('revision'),noSupport:cut.includes('support'),
    noBlend:cut.includes('blend'),noJoint:cut.includes('joint'),noWalk:cut.includes('walk'),noMaterials:cut.includes('materials'),noMarks:cut.includes('marks'),noForms:cut.includes('forms'),noParts:cut.includes('parts'),
    silent:name==='factoredsilent',noPlan:name==='factoredreactive',noRecovery:name==='factoredforward',fresh:name==='factoredraw'};
}
// Use the same allowlist for checking and passing anonymous lessons.
// Preserve the positional constructor used by existing clients.
const lessonFields=[
  'conditions','sites','purposes','precedence','delivery','rewrite','recurrence','pair','layout',
  'partners','mobility','effects','relationship','judges','contacts','discrimination','autonomy',
  'credence','orientation','transport','coupling','entry','identity','inferences','change','classes','preconditions','peers','votes','directions','meanings','responsePrior','meaningPrior','pairedPrior','receiving','destinations','encounters','approaches','contributions','orderWeights','recipientWeights','reuseTrees','roleMenus','participantPrior'
];
export function agent(options,examples=[]){
  if(examples.length!==(options.fresh?0:1))throw Error('Expected one anonymous role model or an empty control');
  const packet=examples[0]??{};
  if(Object.keys(packet).some(k=>k!=='roles'&&k!=='methods'&&!lessonFields.includes(k)))
    throw Error('Unexpected lesson');
  return new Reasoner(checkPrior(packet.roles??{}),options,
    packet.methods&&checkTree(packet.methods,vocabulary),...lessonFields.map(k=>packet[k]));
}

const action=c=>({action_ref:'ACTION'+c.d,data:c.p?{x:c.p[0],y:c.p[1]}:{}});
export const tag=s=>s.objects.filter(t=>t.margin>0).map(t=>[t.color,t.area,t.x,t.y]).join('/');
function justification(models,t){
  const clauses=[];
  for(const [name,tree] of Object.entries(models)){
    const guards=[],belief=predict(tree,t.facts,guards);
    if(belief!==.5)clauses.push({role:name,guards,belief});
  }
  return {id:t.i,box:t.bbox,clauses,...t.assumed&&{assumed:true}};
}
export class Reasoner{
  constructor(models,options={},methods,conditions,prior,purposes,precedence,delivery,rewrite,recurrence,pair,layout,partners,mobility,effects,relationship,judges,contacts,discrimination,autonomy,credence,orientation,transport,coupling,entry,identity,inferences,change,classes,preconditions,peers,votes,directions,meanings,responsePrior,meaningPrior,pairedPrior,receiving,destinations,encounters,approaches,contributions,orderWeights,recipientWeights,reuseTrees,roleMenus,participantPrior){
    if(options.reservationLaws)options={...options,reservations:{
      examined:0,alternatives:0,replaced:0,fragments:0,assignments:0,trials:0,reassigned:0,
      delayed:0,compared:0,decisive:0}};
    if(options.pairedPrior)this.pairedPrior=checkedComparisons(pairedPrior);
    if(options.pairedLive)this.pairedLive=new Map();
    if(options.responsePrior){
      if(!responsePrior)throw Error('Missing held-out response model');
      this.responsePrior=checkLesson(responsePrior);
    }
    if(options.meanings&&meanings)this.meanings=new Meanings(meanings,options.meaningSource,{partial:options.sparseInputs});
    if(options.testMeanings&&this.meanings){
      const Study=options.projectedTransfer||options.projectedInquiry?ProjectedControls:
        options.roleTransfer||options.roleInquiry?RoleControls:options.pairedControls?PairedControls:ControlStudy;
      this.keyStudy=new Study(this.meanings,{restart:!options.noKeyRestart,functions:options.functionInquiry,
        roleTransfer:options.roleTransfer,roleInquiry:options.roleInquiry,
        projectedTransfer:options.projectedTransfer,projectedInquiry:options.projectedInquiry,
        pose:options.turnInquiry&&options.allowPose,challenge:options.turnInquiry&&options.allowChallenge});
    }
    if(options.branchChoices&&directions)this.directions=new BranchChoice(directions,options);
    if(options.priorityVotes&&votes)this.selector=new ObjectPreference(votes,options.orderPrior);
    if(options.peerEffects&&peers)this.peers=new PeerEffects(peers);
    if(classes!==undefined){
      validateBank(classes);
      if(options.targetClasses)this.classes=new ClassEvidence(classes);
    }
    if(change!==undefined){
      const tree=checkTree(change,changePredicates);
      if(options.actionLessons)this.change=tree;
    }
    if(options.movingGoals||options.preparedVisits)options={...options,movingPriors:{
      receiving:checkReception(receiving),destinations:receiverPrior(destinations)}};
    if(options.inferences)this.inferences=new Inferences(inferences??[],options);
    else if(inferences!=null)throw Error('Unexpected inferences');
    if(identity)this.identity=checkIdentity(identity);
    if(entry)this.entry=checkEntry(entry);
    if(coupling)this.coupling=checkCoupling(coupling);
    if(transport)this.transport=checkTransport(transport);
    if(orientation)this.orientation=checkReference(orientation);
    if(options.appraisal)this.appraisal=new Appraisal();
    if(credence)this.credence=validateSequence(credence);
    if(autonomy)this.autonomy=validateLocality(autonomy);
    if(options.contacts)this.contacts=new Contacts(contacts,options);
    if(options.motion)this.response=new Response(effects,options);
    if(options.motion)this.mobility=new PassageEvidence(mobility,options);
    if(options.conforms)this.accord=new Accord(options,relationship);
    if(partners)this.dependencies=new Dependencies(partners,options);
    if(options.transactions&&!options.noProjection)this.transactions=new Transactions(options);
    if(rewrite)this.revision=new Revision(rewrite,options);
    if(delivery)this.delivery=new Delivery(delivery,options);
    if(preconditions!==undefined)validateConditions(preconditions);
    if(precedence)this.sequence=new Sequence(validatePrecedence(precedence),options,preconditions);
    if(options.probe)this.study=new Omission(options);
    if(prior)checkSites(prior);
    if(purposes)checkPurposes(purposes);
    if(options.spatial)this.space=new Spatial(prior,purposes,options);
    this.predictor=new Forecaster(conditions,recurrence,options,judges,discrimination);
    if(pair||layout)this.predictor.analogy=new Analogy(pair,layout,options);
    this.models=models;this.options=options;this.methods=methods;this.evidence=new Map();this.hostControls=true;
    this.memory=new Knowledge();this.prospects=new Prospects(this.memory);this.credits=new Map();
    this.stats={made:0,yes:0,no:0,unknown:0,restored:0,scenes:0,operations:{}};
    if(options.readSurface)this.surfaceAdvisor=new SurfaceAdvisor(options,this.stats.surfaceAdvice=surfaceCounts());
    if(options.readContact)this.contactAdvisor=new ContactAdvisor(options,this.stats.contactAdvice=advisoryCounts());
    if(this.contactAdvisor?.inheritance)this.stats.contactInheritance=this.contactAdvisor.inheritance.totals;
    if(options.monitorEffect&&this.predictor.experiments)
      this.effectQuestions=new EffectQuestions(this.stats.effectQuestions=effectQuestionCounts(),
        {generate:options.seekEffect,expand:options.expandEffect,single:options.singleEffect,
          act:options.actEffect,explore:options.exploreEffect});
    if(options.forecastParticipants)this.participantStudy=new ParticipantStudy({tree:participantPrior,
      stats:this.stats.participantStudy=participantCounts(),apply:options.applyParticipants,individual:options.singleParticipant});
    if(options.readPaid)this.paid=new PaidInquiry({models:roleMenus,stats:this.stats.paidInquiry=paidCounts(),
      apply:options.usePaid,control:options.priorPaid,broad:options.mixedPaid,count:options.sizePaid,free:options.freePaid});
    if(options.forecastReuse)this.reuse=new ConditionalReuse({trees:reuseTrees,stats:this.stats.reuse=reuseCounts(),
      apply:options.allowReuse,control:options.pastReuse,reverse:options.oppositeReuse,dispute:options.changedReuse});
    if(options.connectPlans)this.links=new ConnectPlans({models:recipientWeights,stats:this.stats.links=linkCounts(),
      learn:options.learnRecipient,continuous:options.continuousRecipient,transmit:options.transferRecipient,
      tracking:options.learnRecipient?(this.stats.peerPreferences=peerCounts()):undefined,
      apply:options.useRecipient,unchanged:options.flatRecipient,any:options.anyRecipient,previous:options.priorRecipient});
    if(options.traceOrderPlans)this.planInventory=new PlanInventory();
    if(options.compareOrderPairs)this.orderPair=new ComparativeOrder({models:orderWeights,stats:this.stats.orderPair=priorityCounts(),
      apply:options.useOrderPairs,present:options.presentPair,permission:options.possiblePair,requireChange:options.effectPair});
    if(options.studyOperand)this.operand=new ReadEffect({counts:this.stats.operands=responseArgumentCounts(),
      apply:options.applyOperand,command:options.inputOperand,consensus:options.agreeOperand,early:options.earlyOperand});
    if(options.purposeStudy)this.purpose=new ApplyPurpose({counts:this.stats.purpose=purposeCounts(),
      apply:options.applyPurpose,bootstrap:options.bootstrapPurpose,unrestricted:options.unrestrictedPurpose,
      extended:options.widePurpose,project:options.projectPurpose,marker:options.markerPurpose});
    if(options.argumentStudy)this.argument=new OpenArgument({counts:this.stats.arguments=argumentCounts(),
      apply:options.applyArguments,early:options.expandArguments,query:options.linkArguments,
      onlyRepresentatives:options.onlyRepresentatives,onlyExtensions:options.onlyExtensions});
    if(options.recallCredit)this.creditAgreement=new CreditAgreement({
      counts:this.stats.creditAgreement=agreementCounts(),weights:contributions,
      confirm:options.checkContribution,apply:options.applyCredit});
    if(options.studyAssignment)this.roleFit=new MeaningAssignment(this.stats.meaningAssignment=roleFitCounts(),
      {inspect:options.readAssignmentGate,active:options.useAssignment,identity:options.namedEdges,joint:!options.independentEdges,unbound:options.anonymousRoles,
        reverse:options.reverseAlphabet,signs:options.disjointSigns&&(this.stats.distantSigns=signCounts())});
    if(options.readObligation)this.cohort=new RelationalPurpose(this.stats.jointPurpose=obligationCounts(),
      {active:options.useObligation,examples:options.testExamples,revise:options.updateScope,reuse:options.resumeEffects,listen:options.shareEdits,
        witness:options.learnProtected&&(this.stats.guardedLearning=witnessCounts()),carry:options.retainProtected,
        bypass:options.bypassCheck});
    else if(options.studyPeers)this.cohort=new PeerPurpose(this.stats.peerPurpose=peerPurposeCounts(),
      {active:options.applyPeers,continueAfter:options.continuePeers});
    else if(options.studyCohort)this.cohort=new CohortPurpose(this.stats.cohortPurpose=cohortCounts(),
      {active:options.applyCohort,continueAfter:options.followCohort});
    if(options.readOccasion&&this.creditAgreement)this.occasions=new OccasionStudy(
      this.creditAgreement.memory,this.stats.occasionStudy=occasionCounts(),
      {active:options.useOccasion,unsigned:options.onlyPresence});
    if(options.surveyScope&&options.scopeWitness&&options.projectWitness)this.survey=new ActiveSurvey(
      this.stats.scopeResearch=studyCounts(),options.widenSurvey?'explore':options.useSurvey?'useful':
        options.fixedSurvey?'same':'record');
    if(options.discoverPreconditions||options.composePreconditions)this.prerequisites=new Prerequisites({
      counts:this.stats.prerequisites=prerequisiteCounts(),probe:options.discoverPreconditions,compose:options.composePreconditions,
      appearance:options.reviseAppearance,renew:options.renewMeans,trackVisits:options.shareArrivals,
      simultaneous:options.jointEffects,resurvey:options.resurvey,
      domains:options.rememberDomain&&(this.stats.boundaries=boundaryCounts()),adopt:options.adaptDomain,
      support:options.projectSupport&&(this.stats.projectedSupport=supportCounts()),
      sharing:{coupled:options.usePartner,substitution:options.joinTransfers,retain:!options.forgetVisit},
      participation:options.participantTrial&&(this.stats.participation=participationCounts()),
      instruments:options.compareContacts&&(this.stats.instruments=instrumentCounts()),
      discriminate:options.discriminateAxes,
      placement:options.placeSupport&&(this.stats.placement=placementCounts()),
      positioning:{positions:options.testPositions,cover:options.includeOverlay,recover:options.preserveActor&&!options.projectWitness,
        reader:options.projectWitness&&(this.stats.witnesses=proofCounts()),
        scope:options.projectWitness&&options.scopeWitness&&(this.stats.scopes=scopeCounts()),
        study:this.survey,
        policy:options.noneWitness?'empty':options.recallReading?'recall':options.requireReading?'require':'learn',
        mode:options.strictWitness?'strict':options.fixedWitness?'fixed':options.reverseWitness?'reverse':
          options.storeWitness?'keep':'infer'},
      align:options.alignHoles&&(this.stats.alignment=alignmentCounts()),paired:options.testAlignment,
      temporal:options.trackPeriods&&(this.stats.temporal=temporalCounts()),
      timing:{relations:options.variablePartners,distinct:options.knownControls,informative:options.moreQuestions,
        group:options.groupSubjects,scopeBlocks:options.scopeBlocks,reclassify:options.keepMembership,other:options.testPeers,compose:options.composePeriods,induce:options.inferMaterial},
      substitution:(options.reopenContext||options.imagineMeans)&&(this.stats.substitution=substitutionCounts()),
      avoidRepeat:options.avoidRepeat,
      checkHistory:options.checkHistory,
      checkPersistence:options.checkPersistence,
      imagine:options.imagineMeans,checkCalibration:options.checkCalibration,
      visit:options.seekCapability,rebind:options.acquireCapability,reuse:options.reuseCompletion,
      acquisition:(options.seekCapability||options.acquireCapability)&&(this.stats.acquisition=acquisitionCounts())
    });
    if(options.effectInquiry){
      this.encounters=new EffectInquiry(encounters,{local:options.effectRevision,test:options.effectTests,channels:options.effectChannels,
        stalledOnly:options.effectStuck,
        ...options.approachChoice&&{approaches,stalled:options.stalledApproach}});
      if(this.encounters.approach)this.stats.approach=this.encounters.approach.counts;
      this.stats.encounterTests=this.encounters.counts;
    }
    if(options.receiverPaths){
      if(options.functionContacts)this.stats.functionContacts=contactCounts();
      this.receiver=new ReceiverInquiry(checkReception(receiving),receiverPrior(destinations),options.receiverQuestions,options.receiverCommitment,options.receiverParts,this.stats.functionContacts,
        options.rememberExperiment&&(this.stats.commitment=commitmentCounts()));
      this.stats.receiverPaths=this.receiver.counts;
      if(options.examineApproach)this.receiver.nextStats=this.stats.nearContact=nearCounts();
    }
    if(this.keyStudy?.counts)this.stats.pairedControls=this.keyStudy.counts;
    if(this.keyStudy?.tallies)this.stats.roleControls=this.keyStudy.tallies;
    if(this.keyStudy?.metrics)this.stats.projectedControls=this.keyStudy.metrics;
    if(options.planGuard)this.stats.planGuard=planCounts();
    if(options.readIntent)this.intentObserver=new IntentObserver(this.stats.intentReadings=intentCounts(),
      {use:options.useIntent,retest:options.retryIntent});
    if(options.operationEvidence)this.stats.operationEvidence={available:0,failed:0,unsettled:0,fulfilled:0,postponed:0};
    if(options.offsetCompass)this.stats.offsetCompass={
      examined:0,existing:0,suggested:0,absent:0,ambiguous:0,grounded:0,transformed:0};
    if(options.projectedChoice){
      this.debate=new ProjectedChoice(this.responsePrior);
      this.stats.debate=this.debate.counts;
      this.stats.situated=this.debate.actions.counts;
    }
    if(options.relativeEdits){
      this.edits=new RelativeEdits();this.stats.localized=this.edits.counts;
    }
    if(options.preferenceRecall){
      this.recall=new PreferenceRecall(this.responsePrior,options.centeredRecall);
      this.stats.preferenceRecall=this.recall.counts;
    }
    if(options.reviewCourse)this.recoveryWindow=new RecoveryWindow(this.stats.recoveryWindow=reviewCounts(),options.earlyReview);
    if(options.semanticSearch){
      this.semanticSearch=new SemanticSearch();
      this.stats.semanticSearch=this.semanticSearch.counts;
    }
    if(options.earnedRoute){
      this.authority=new RouteAuthority('demonstrated');
      this.stats.routeAuthority=this.authority.counts;
      if(options.routePermission&&this.inferences){
        const a=this.stats.routePermission={considered:0,unproven:0,invalidated:0,admitted:0,direct:0,continued:0};
        this.inferences.admitRoute=(study,menu)=>this.authority.admit(study,menu,a);
      }
    }
    if(options.routineEscape){
      this.circuits=new RecurringPaths({flow:options.sweepEscape});
      this.stats.circuits=this.circuits.counts;
    }
    if(options.addressSpace)this.addresses=new AddressSpace(this.stats.addresses=addressCounts());
    if(options.meaningBranches){
      if(options.meaningPrior&&!meaningPrior)throw Error('Missing anonymous role paths');
      this.meaningChoice=new MeaningChoice(options.meaningPrior?meaningPrior:[],
        this.stats.meaningBranches=meaningCounts(),{frozen:!!options.meaningFrozen,
          context:options.contextLenses&&(this.stats.contextLenses=lensCounts()),
          pooling:options.equalContext,
          trials:options.contextTrials&&(this.stats.contextTrials=contextTrialCounts()),
          applyCorrections:options.applyContext,
          guard:options.guardedRecall,
          grammar:options.successGrammar&&(this.stats.successGrammar=recallCounts()),
          order:options.functionalOrder&&(this.stats.functionalOrder=orderCounts()),
          roles:options.functionalRoles&&(this.stats.functionalRoles=Object.fromEntries(
            'governed guessed responded effects invoked choices rivals exact displaced incomplete passed confirmed contradicted selected earned'.split(' ').map(k=>[k,0])))});
    }
  }
  boundary(){
    this.transactions?.boundary();this.revision?.boundary();this.predictor.boundary();this.effectQuestions?.boundary();this.space?.boundary();this.sequence?.boundary();this.delivery?.boundary();this.study?.boundary();
    this.circuits?.boundary();
    this.edits?.boundary();
    this.debate?.boundary();
    this.authority?.boundary();
    this.semanticSearch?.boundary();
    this.recall?.boundary();this.receiver?.boundary();this.encounters?.boundary();
    this.world=episode();
    this.intentObserver?.boundary();
    if(this.options.readDenials)this.world.denials=new DenialScope(this.stats.denials??=denialCounts(),{
      active:this.options.useDenials,bind:this.options.bindDenials,one:this.options.oneDenial,
      keepOperator:this.options.keepOperator,
      local:this.options.anchorDenials,continue:this.options.followAlternatives,observer:this.intentObserver
    });
    this.prerequisites?.boundary();this.creditAgreement?.interrupt();this.occasions?.interrupt();this.cohort?.interrupt();this.roleFit?.interrupt();this.argument?.boundary();this.purpose?.boundary();this.operand?.boundary();this.orderPair?.interrupt();this.planInventory?.clear();this.links?.clear();this.reuse?.clear();this.paid?.clear();this.participantStudy?.clear();
    this.addresses?.boundary();
    this.meaningChoice?.boundary();
    this.recoveryWindow?.boundary();
    if(this.options.terminalGrowth){
      this.terminalChoice??=new TerminalChoice(this.responsePrior,this.stats.terminalChoices??=terminalCounts());
      this.terminalChoice.boundary();
    }
    if(this.options.responseLearning)this.world.responseLearning=new ResponseLearning(
      this.responsePrior,!!this.options.responseDynamic,this.stats.responses??=learningCounts());
    if(this.world.responseLearning&&(this.pairedPrior||this.pairedLive))
      this.world.responseLearning.comparisons=new PairAdvice(this.pairedPrior,this.pairedLive,
        this.stats.pairComparisons??=pairCounts());
    if(this.options.conditionalWorlds)this.world.conditional=new ConditionalActions(
      this.stats.conditionals??=conditionCounts());
    if(this.inferences?.returnCounts)this.stats.returnChecks=this.inferences.returnCounts;
    if(this.inferences?.vacancyCounts)this.stats.vacancies=this.inferences.vacancyCounts;
    if(this.inferences?.motionView)this.stats.motionView=this.inferences.motionView;
    if(this.inferences?.movingCounts)this.stats.movingGoals=this.inferences.movingCounts;
    if(this.inferences?.visits)this.stats.preparedVisits=this.inferences.visits.counts;
    if(this.inferences?.visits?.surface)this.stats.surfaceTrials=this.inferences.visits.surface;
    if(this.inferences?.visits?.motion)this.stats.sharedMotion=this.inferences.visits.motion;
    if(this.inferences?.visits?.branches)this.stats.scopeBranches=this.inferences.visits.branches;
    if(this.inferences?.visits?.recall)this.stats.recalledSites=this.inferences.visits.recall.counts;
    if(this.inferences?.visits?.order)this.stats.tripOrder=this.inferences.visits.order;
    if(this.inferences?.visits?.continuity)this.stats.visitContinuity=this.inferences.visits.continuity.counts;
    if(this.inferences?.visits?.interference)this.stats.interference=this.inferences.visits.interference;
    if(this.inferences?.motifs)this.stats.motifs=this.inferences.motifs;
    if(this.inferences?.activationCounts)this.stats.dependency=this.inferences.activationCounts;
    if(this.inferences?.queryCounts)this.stats.conditionTests=this.inferences.queryCounts;
    if(this.inferences?.routeStudy)this.stats.returnActivation=this.inferences.routeStudy;
    if(this.inferences?.circuitStudy)this.stats.circuitActivation=this.inferences.circuitStudy;
    if(this.inferences?.pairStudy)this.stats.pairedActivation=this.inferences.pairStudy;
    if(this.inferences?.conditionChecks)this.stats.conditionChecks=this.inferences.conditionChecks;
    if(this.inferences?.prefixStudy)this.stats.prefixChecks=this.inferences.prefixStudy;
    if(this.inferences?.signalStudy)this.stats.signalChecks=this.inferences.signalStudy;
    if(this.inferences?.contingencies)this.stats.contingencies=this.inferences.contingencies;
    if(this.inferences?.resumption)this.stats.functionalReturn=this.inferences.resumption.counts;
    if(this.inferences?.resumption?.comparisons)this.stats.returnLaw=this.inferences.resumption.comparisons;
    if(this.inferences?.resumption?.delay)this.stats.returnDelay=this.inferences.resumption.delay;
    if(this.inferences?.unitCounts)this.stats.unitChecks=this.inferences.unitCounts;
    if(this.inferences?.partialCounts)this.stats.partialUnits=this.inferences.partialCounts;
    if(this.inferences?.contactExperiments)this.stats.contactExperiments=this.inferences.contactExperiments.counts;
    if(this.options.deferredQuestions&&this.inferences?.contactExperiments)
      this.stats.questionOrder=this.inferences.contactExperiments.tours;
    if(this.inferences?.contactExperiments?.surfaces)
      this.stats.surfaces=this.inferences.contactExperiments.surfaces;
    if(this.inferences?.contactExperiments?.extensions)
      this.stats.extensions=this.inferences.contactExperiments.extensions;
    if(this.inferences?.contactExperiments?.terrain)
      this.stats.terrain=this.inferences.contactExperiments.terrain;
    if(this.inferences?.contactExperiments?.detours)
      this.stats.detours=this.inferences.contactExperiments.detours;
    if(this.inferences?.intentStudy)this.stats.intentStudy=this.inferences.intentStudy.counts;
    if(this.inferences?.readings)this.stats.parallelReadings=this.inferences.readings.counts;
    if(this.inferences?.intentStudy?.preparation)this.stats.preparation=this.inferences.intentStudy.preparation;
    if(this.inferences?.actionTransport)this.stats.actionTransport=this.inferences.actionTransport.counts;
    if(this.inferences?.obligationStudy)this.stats.obligationStudy=this.inferences.obligationStudy.counts;
    if(this.inferences?.maskStudy)this.stats.maskStudy=this.inferences.maskStudy.counts;
    if(this.inferences?.views)this.stats.latticeViews=this.inferences.views;
    if(this.inferences?.distribution)this.stats.jointEffort=this.inferences.distribution;
    if(this.inferences?.confirmations)this.stats.confirmations=this.inferences.confirmations;
    if(this.space?.extrapolations)this.stats.extrapolations=this.space.extrapolations;
    if(this.space?.rechecks)this.stats.rechecks=this.space.rechecks;
    if(this.space?.paired)this.stats.paired=this.space.paired;
    if(this.space?.copies)this.stats.visitCopies=this.space.copies;
    if(this.space?.retention)this.stats.retained=this.space.retention;
    if(this.options.materialAnalogies)this.world.likeness=new MaterialAnalogies(
      this.stats.likeness??=comparisonCounts(),this.analogyEvidence??=new Map(),
      undefined,this.stats.projectionUsage??=materialCoverage(),
      this.options.analogyOrder?(this.stats.analogyOrder??=arbitrationCounts()):undefined);
    if(this.world.likeness&&this.options.visibleProfiles)
      this.world.likeness.profiles=this.stats.profiles??=profileCounts();
    if(this.world.likeness&&this.options.studyNeeds){
      this.world.likeness.studyNeeds=this.stats.needs??=useCounts();
      this.world.likeness.useNeeds=this.options.useNeeds;
    }
    if(this.world.likeness&&this.options.frameComparisons)
      this.world.likeness.frames=this.stats.frameSeries??=frameCounts();
    if(this.world.likeness&&this.options.possibilities)
      this.world.likeness.possibilities=new EffectPossibilities(this.stats.possibilities??=possibilityCounts());
    if(this.world.likeness&&this.options.curveTest)
      this.world.likeness.curve=this.stats.curve??=curveCounts();
    if(this.options.signalTests&&this.world.likeness)this.world.signalTests=new InputStudy(
      this.world.likeness,this.stats.signalTests??=inputCounts(),this.signalLearning??=new Map());
    if(this.options.observeStages&&this.world.signalTests)
      this.world.signalTests.activity=this.stats.activity??=activityCounts();
    if(this.options.pulseLaws)this.world.pulse=new PulseStudy(this.stats.pulse??=pulseCounts());
    if(this.options.eventLaws)
      this.world.precursors=this.stats.precursors??={evaluated:0,inferred:0,plans:0,selected:0,stable:0,changed:0,unexpected:0,credit:0};
    if(this.options.enclosureLaws)this.world.enclosures=this.stats.enclosures??={proposed:0,nested:0,inferred:0,checks:0,alternatives:0,revised:0,scopes:0,expired:0,survived:0,reduced:0,changed:0,verified:0,refuted:0,unread:0,credit:0};
    if(this.options.capacityLaws)
      this.world.capacityStudy=this.stats.capacityStudy??={seen:0,retained:0,debits:0,offered:0,selected:0,consistent:0,rejected:0,credit:0};
    if(this.options.phaseLaws)
      this.world.phaseCounts=this.stats.phases??={tried:0,fitted:0,rejected:0,qualified:0,proposals:0,selected:0,confirmed:0,contradicted:0,credit:0};
    if(this.options.networkLaws)
      this.stats.marginals??={paths:0,orientations:0,indirect:0,credit:0};
    if(this.options.sampleLaws)
      this.stats.samples??={classified:0,extended:0,distinguished:0,visual:0,jump:0,selected:0,credited:0};
    if(this.options.continuationTests){
      this.stats.continuations??=testCounts();
      this.world.continuations=new ContinuationTests(this.stats.continuations);
    }
    if(this.options.accessChanges){
      this.stats.accessChanges??=inquiryCounts();
      this.world.accessChanges=this.options.readability
        ?new Readability(this.stats.accessChanges,this.stats.selfAudit??=auditCounts(),this.stats.readability??=readCounts())
        :this.options.selfAudit
        ?new SelfAudit(this.stats.accessChanges,this.stats.selfAudit??=auditCounts())
        :new AccessChanges(this.stats.accessChanges);
      if(this.options.forgetCoverage)this.world.accessChanges.forgetCoverage=true;
    }
    if(this.options.futureChoice){
      this.stats.interaction??=decisionCounts();
      this.world.futureChoice=new FutureChoice(this.stats.interaction);
    }
    if(this.options.possibleUses){
      this.stats.opportunities??=opportunityCounts();
      this.world.opportunities=new Opportunities(measurableEffects,this.stats.opportunities);
    }
    if(this.options.deferredUses){
      this.deferred??=new DeferredUses(measurableEffects);
      this.world.deferred=this.deferred;
      this.deferred.interrupt();
      this.stats.deferred=this.deferred.counts;
    }
    if(this.options.possibleEnds){
      this.world.possibleEnds=new PossibleEnds(measurableEffects);
      this.stats.conjectures??={chosen:0,temporal:0,realized:0,refuted:0,credit:0,unknown:0};
    }
    this.keyStudy?.boundary();
    if(this.directions){this.world.directions=this.directions;this.directions.boundary()}
    if(this.selector){this.world.selector=this.selector;this.selector.boundary()}
    if(this.classes)this.world.classes=this.classes;
    if(this.change){
      this.world.change=this.change;
      if(this.options.responseTests)this.world.responseHistory=this.responseHistory??=new ResponseHistory(this.change);
    }
    if(this.inferences){this.world.inferences=this.inferences;this.inferences.boundary()}
    if(this.options.access)this.access=new Access(this.options);
    if(this.options.frontierInquiry)this.frontier=new Frontier(this.options,this.stats.frontier??=frontierCounts());
    if(this.options.itinerary){
      if(this.options.consumerTests)this.options.consumerCounts=this.stats.consumerCounts??=consumerCounts();
      this.world.courses=this.courses??=new Courses(this.options);
      this.courses.boundary();
    }
    if(this.options.pursue){
      this.world.pursuit=this.pursuit??=new Pursuit(this.options,this.stats);
      this.pursuit.reset();
    }
    if(this.contacts)this.world.contacts=this.contacts;
    if(this.autonomy)this.world.autonomy=this.autonomy;
    if(this.options.completion){
      this.world.credence=this.credence;
      this.world.trend=[];
      if(!this.options.noCarrySymbols)this.world.alphabet=this.alphabet??={operators:new Map()};
    }
    if(this.options.interpret||this.options.regular)this.world.transmitted=this.transmitted??={};
    if(this.accord){this.accord.boundary();this.world.accord=this.accord}
    if(this.dependencies)this.world.dependencies=this.dependencies;
    if(this.mobility){
      this.world.response=this.response;
      this.mobility.counts.clear();
      this.world.mobility=this.mobility;
    }
    this.world.credits=this.credits;this.world.activity.evidence=this.evidence;
    this.history=[];this.alternatives=new Map();this.pending=undefined;this.recover=undefined;
    this.initial=undefined;this.known=undefined;this.cached=undefined;this.stats.scenes++;
  }
  report(){return {factored:{...this.stats,...this.options.reservations&&{reservations:this.options.reservations},...this.space?.permission&&{permission:this.space.permission},...this.inferences?.coupledCounts&&{coupled:this.inferences.coupledCounts},...this.inferences?.layerCounts&&{layers:this.inferences.layerCounts},...this.space?.ownership&&{ownership:this.space.ownership},...this.inferences?.surveyCounts&&{surveys:this.inferences.surveyCounts},...this.inferences?.contactStudy?.tallies&&{contacts:this.inferences.contactStudy.tallies},...this.inferences?.stockCounts&&{stocks:this.inferences.stockCounts},...this.inferences?.occupation?.rounds&&{rounds:this.inferences.occupation.rounds},...this.space?.access&&{visitLaws:this.space.access},...this.inferences?.contributions?.counts&&{vectors:this.inferences.contributions.counts},...this.courses?.journeys&&{journeys:this.courses.journeys},...this.inferences?.fieldStudy?.screened&&{fieldReview:this.inferences.fieldStudy.screened},...this.inferences?.fieldStudy?.counts&&{fieldExpansion:this.inferences.fieldStudy.counts},prospects:this.prospects.report(),sequence:this.sequence?.diagnostics,omissions:this.study?.measures,delivery:this.delivery?.counts,rewrite:this.revision?.counts,transactions:this.transactions?.counters,forecasts:this.predictor.totals,observations:this.predictor.detail,recurrence:this.predictor.repetition?.totals}}}
  modelReceipt(){return this.last}
  view(rows){
    const scene=scan(rows);
    scene.gridAudit=this.stats.gridAudit??={withhold:!!this.options.noGridFrames,queried:0,positive:0,returned:0,
      origins:{staticOff:!!this.options.noTileOrigin,motionOff:!!this.options.noDepartureOrigin,
        fitted:0,nonzero:0,attempts:0,possible:0,refined:0},
      ...this.options.frameCut&&{cut:this.options.frameCut,regions:{}}};
    return readings(scene,this.models);
  }
  decide(b){
    // Keep the historical configurations outside the optional atlas
    // dependency graph. Only a registered edition requests this reader.
    if(this.options.readModel&&!this.modelAdvisor)
      return import('./model-advisor.mjs').then(({ModelAdvisor})=>{
        this.modelAdvisor=new ModelAdvisor(this.options);
        this.stats.modelAdvice=this.modelAdvisor.stats;
        return this.decide(b);
      });
    if(!this.options.compass)return this.translate(b);
    // Learn axes once per world so a moving counter, a temporary
    // occlusion or a new level cannot silently permute the memory.
    if(this.frame===undefined){
      const scene=scan(b.rows);
      this.frame=(this.options.offsetCompass?offsetReference(scene,this.stats.offsetCompass):reference(scene))??null;
    }
    return release(this.translate(inFrame(b,this.frame)),this.frame,b.rows);
  }
  translate(b){
    const advisor=this.contactAdvisor,other=this.surfaceAdvisor;
    const model=this.modelAdvisor;
    if(!advisor&&!other&&!model)return this.decideInside(b);
    model?.before(b);
    advisor?.before(b);
    other?.before(b);
    const decision=this.decideInside(b);
    advisor?.commit(decision);
    other?.commit(decision);
    model?.commit(decision);
    return decision;
  }
  decideInside(b){
    const investigation=this.survey?.propose(b);
    if(investigation)return investigation;
    if(this.survey?.invalid)this.boundary();
    const trial=this.keyStudy?.propose(b);
    if(trial)return trial;
    if(this.keyStudy?.replan)this.boundary();
    const decision=this.choose(b);
    this.keyStudy?.initial(b,decision?.modeling?.question?.steps?.length);
    if(!this.meanings||!decision?.action||!move(this.pending?.c?.d)||
       !axes.every(d=>b.o.available_action_refs.includes('ACTION'+d)))return decision;
    const advice=(this.keyStudy??this.meanings).advise(this.pending.c.d);
    // A relation expressed in input coordinates already incorporates the
    // calibration of its receivers. Translating that key a second time
    // would test a different law from the one we record in the history.
    const input=this.pending.plan?.inputProjection;
    const pressed=input?.control??advice.key??advice.intent;
    const meaning={...advice,pressed,revised:pressed!==advice.intent,...input&&{input}};
    this.pending.meaning=meaning;
    const alternatives=this.keyStudy?.prepare?.(this.pending);
    if(alternatives)meaning.effects=alternatives;
    decision.modeling.question.meaning=meaning;
    if(meaning.revised)decision.action={...decision.action,action_ref:'ACTION'+pressed};
    return decision;
  }
  choose(b){
    const {o,rows,left}=b,e=this.world,ref=o.observation_ref;
    if(this.pending)throw Error('Outstanding forecast');
    this.last=undefined;
    const menu=o.available_action_refs.map(k=>Number(k.slice(6)));
    this.initial??={hash:o.frame_hash,ref,status:o.state,menu:o.available_action_refs.join(',')};
    const returnTo=p=>{
      this.pending=p;
      return {host:p.host,source:ref,strategy:'reconsider',restoration:{reason:p.experimental??p.rationale,question:p.question,expected:p.before.hash}};
    };
    const change=this.courses?.symbols?.recovery(b,this.history.at(-1));
    if(change&&!this.options.noRecovery)return returnTo({...change,ref});
    const back=this.transactions?.returnTo(b,this.initial,o);
    // A newly inferred local rule may apply only after a reset. Keep
    // testing a still affordable trajectory with verified effects before
    // sacrificing that progress for an untested counterfactual.
    if(back&&!(o.state!=='GAME_OVER'&&this.courses?.progressing(left)))return returnTo(back);
    const restart=e.inventoryReturn;
    e.inventoryReturn=undefined;
    if(restart&&restart<left&&b.canReset&&!this.options.noRecovery&&this.initial.hash!==o.frame_hash)
      return returnTo({host:'reset',ref,before:this.initial,
        rationale:'retry a shorter viable plan from the opening after testing the alternatives'});
    const control=this.study?.returnTo(b,this.history.length);
    if(control)return returnTo(control);
    const isolate=this.options.repair&&repairControl(e,b);
    if(isolate)return returnTo(isolate);
    let continuation;
    if(!this.options.noRecovery){
      const prior=this.history.at(-1);
      const retry=this.inferences?.recovery(b,this.initial,prior);
      if(retry)return returnTo({...retry,ref});
      const alternative=e.companion?.recovery(b,this.initial,prior);
      if(alternative?.host==='undo'&&o.state!=='GAME_OVER')
        continuation=this.inferences?.continuation(menu,left,prior,alternative.question);
      if(alternative&&!continuation)return returnTo({...alternative,ref});
    }
    if(this.recover&&!this.options.noRecovery&&left>1){
      const host=this.history.length&&b.canUndo?'undo':b.canReset?'reset':undefined;
      if(host){
        const before=host==='undo'?this.history.at(-1):this.initial;
        this.pending={host,before,ref};
        return {host,source:ref,strategy:'reconsider',restoration:{reason:this.recover,expected:before.hash}};
      }
    }
    if(o.state==='GAME_OVER')return;
    this.recover=undefined;
    const s=this.cached?.ref===ref?this.cached.scene:this.view(rows);
    s.observation=ref;
    if(this.options.survey)e.surface??=new Atlas(s,this.models);
    if(!e.origins.size)for(const [kind,items] of s.kinds)e.origins.set(kind,items.map(t=>t.p));
    const stamp=tag(s);
    if(!this.alternatives.has(stamp))this.alternatives.set(stamp,new Map());
    e.tried=this.alternatives.get(stamp);
    const graph=representation(s,ref,this.stats.made);
    if(this.options.dependent&&menu.some(move))e.companion??=new Companions(this.options,this.continuity??={},this.coupling,this.entry,this.identity);
    if(this.options.permutations)e.permutations??=new Permutations(s,this.transport,this.options,this.supports??={});
    const first=this.options.orientGoals&&!e.intentions;
    if(first){
      e.intentions=intentions(s,this.orientation,this.options);
      bindGoals(e.intentions,graph);
    }
    const agreements=this.options.noForms?[]:correspondences(e,s);
    for(const [i,link] of agreements.entries())link.model=bindMatch(graph,link,i);
    this.meaningChoice?.before(s,graph);
    this.semanticSearch?.before(s,graph);
    this.recall?.prepare(s.raw??s,menu);
    this.inferences?.intentStudy?.share(e.companion);
    const test=this.study?.next(b);
    let available,records,catalog;
    if(e.pulse||e.likeness||this.circuits||this.authority||this.semanticSearch||this.recall||this.receiver||this.encounters||this.prerequisites||this.frontier||this.orderPair||this.planInventory||this.links||this.reuse||this.paid||this.options.contextTrials||this.options.branchAccess&&this.access)e.registerExperiments=plans=>{
      if(this.options.contextTrials)catalog=plans;
      if(e.pulse||e.likeness||this.circuits||this.authority||this.semanticSearch||this.recall||this.receiver||this.encounters||this.prerequisites||this.orderPair||this.planInventory||this.links||this.reuse||this.paid)available=plans;
      if(this.options.branchAccess&&this.access)this.access.catalogue(o,plans);
      if(this.frontier)records=plans;
    };
    if(this.peers&&this.access)e.peers=this.peers.trial(s.raw??s,this.access.anchor(o));
    const nomination=proposalWindow(this.options,e.measuredCommands??0);
    let plan=propose(e,s,menu,left,nomination,this.methods,this.predictor,agreements,this.space,this.sequence,test?.act,this.study,this.delivery,this.revision,this.transactions);
    this.frontier?.present(o,records);
    if(plan?.course?.live?.retry&&!this.options.noRecovery&&this.initial.hash!==o.frame_hash){
      const prior=this.history.at(-1),tried=e.restarts??=new Set();
      const next=reconsider(plan.receipt.competition,b.canUndo?prior?.competition:undefined);
      if(next&&next.cost<left&&(next.host==='undo'||b.canReset)&&!tried.has(o.frame_hash)){
        tried.add(o.frame_hash);
        return returnTo({host:next.host,ref,before:next.host==='undo'?prior:this.initial,
          question:plan.receipt,reuseWords:next.host==='undo',
          rationale:'the allowance cannot cover this suffix and an earlier attempt is viable'});
      }
    }
    if(plan?.movement?.comparison&&!this.options.noRecovery){
      const seen=e.distributionRetries??=new Set();
      const retry=cheaper(plan.movement.comparison,b,this.history.at(-1),this.initial);
      if(retry&&!seen.has(o.frame_hash)&&retry.before.hash!==o.frame_hash){
        seen.add(o.frame_hash);
        return returnTo({...retry,ref});
      }
    }
    const experiment=this.study?.initiate(this.sequence,b,plan,this.history.at(-1),this.initial,this.history.length);
    if(experiment)return returnTo(experiment);
    let access=!test&&!continuation&&this.addresses?.propose(s.raw??s,menu,plan,left,c=>e.tried.has(opKey(c)));
    if(access)plan=accessPlan(e,s,menu,this.methods,this.predictor,access);
    const actualInput=(c,p)=>{
      if(!this.meanings||!move(c.d)||!axes.every(d=>menu.includes(d)))return c;
      const d=p.inputProjection?.control??(this.keyStudy??this.meanings).advise(c.d).key??c.d;
      return {...c,d};
    };
    const arbitration={b,busy:!!(access||test||continuation),exhausted:!plan||!test&&plan.utility<-.8,
      initial:this.initial,previous:this.history.at(-1)};
    const placementOffer=this.contactAdvisor?.arbitrate(plan,actualInput,arbitration);
    const surface=this.surfaceAdvisor?.arbitrate(plan,actualInput,{...arbitration,
      busy:!!placementOffer||arbitration.busy,reason:placementOffer?'placement':access?'access':
        test?'experiment':continuation?'continuation':undefined});
    const contingent=this.modelAdvisor?.arbitrate(plan,actualInput,{...arbitration,
      busy:!!(placementOffer||surface)||arbitration.busy},this.inferences?.coupled,s.raw??s);
    const suggestion=placementOffer??surface??contingent;
    if(suggestion?.host)return returnTo({...suggestion,ref,question:suggestion.proof,
      rationale:'an earlier arrangement admits a verifiable route'});
    if(suggestion){
      access=suggestion;plan=accessPlan(e,s,menu,this.methods,this.predictor,access);
      plan.inputProjection={control:access.d,observed:true};
    }
    const exhaustedBefore=!plan||!test&&plan.utility<-.8;
    const occasion=this.occasions?.consider(s.raw??s,menu,plan,c=>e.tried.has(opKey(c)),actualInput,
      !!(access||test||continuation),exhaustedBefore);
    if(occasion){
      access=occasion;plan=accessPlan(e,s,menu,this.methods,this.predictor,access);
      if(move(occasion.d))plan.inputProjection={control:occasion.d,observed:true};
    }
    const knownInventories=this.options.readAssignmentGate&&(e.inventories?.length??0);
    const initialWaiting=this.options.readAssignmentGate&&this.stats.distantSigns?.pending;
    const signViews=this.roleFit&&distantViews(e,s,menu,this.stats.distantSigns,this.options.waitForSigns,this.options.retainSigns);
    const waiting=this.options.readAssignmentGate&&initialWaiting!=null?this.stats.distantSigns.pending-initialWaiting:0;
    const fitRoles=this.roleFit?.consider(signViews,s,menu,plan,c=>e.tried.has(opKey(c)),actualInput,
      !!(access||test||continuation),exhaustedBefore,left);
    const estimate=this.cohort?.consider(s.raw??s,menu,plan,c=>e.tried.has(opKey(c)),actualInput,
      !!(access||test||continuation),exhaustedBefore,left);
    const cohort=fitRoles?concur(estimate,fitRoles):estimate;
    if(cohort){
      access=cohort;plan=accessPlan(e,s,menu,this.methods,this.predictor,access);
    }
    const exhausted=!occasion&&!cohort&&exhaustedBefore;
    if(!access&&(exhausted||!test&&this.access?.repeated(o,plan))){
      access=this.access?.request(b,this.initial,this.history.at(-1));
      if(!access&&exhausted)access=this.frontier?.request(b,this.initial,this.history.at(-1));
      if(!access&&exhausted)access=this.argument?.ask(s.raw??s,menu,plan,left,c=>e.tried.has(opKey(c)),true,test||continuation);
      if(!access&&exhausted)access=this.operand?.ask(s.raw??s,menu,plan,left,c=>e.tried.has(opKey(c)),true,test||continuation);
      if(!access&&exhausted)return;
      if(access?.host)return returnTo({...access,ref,
        rationale:'a verified earlier branch still offers a new experiment',question:access.proof});
      if(access)plan=accessPlan(e,s,menu,this.methods,this.predictor,access);
    }
    if(!access&&!exhausted&&this.argument){
      access=this.argument.ask(s.raw??s,menu,plan,left,c=>e.tried.has(opKey(c)),false,test||continuation);
      if(access)plan=accessPlan(e,s,menu,this.methods,this.predictor,access);
    }
    if(!access&&!exhausted&&this.operand){
      access=this.operand.ask(s.raw??s,menu,plan,left,c=>e.tried.has(opKey(c)),false,test||continuation);
      if(access)plan=accessPlan(e,s,menu,this.methods,this.predictor,access);
    }
    if(this.purpose){
      const q=this.purpose.ask(s.raw??s,menu,plan,left,c=>e.tried.has(opKey(c)),test||continuation||access);
      if(q){
        access=q;plan=accessPlan(e,s,menu,this.methods,this.predictor,q);
        if(move(q.d))plan.inputProjection={control:q.d,observed:true};
      }
    }
    const open=access||test||continuation?undefined:available;
    const tried=c=>e.tried.has(opKey(c));
    const pulse=e.pulse?.propose(s,plan,open,left,
      p=>this.predictor.question(p.forecast.b,'region').probability,tried,(c,p)=>opKey(actualInput(c,p)));
    if(pulse?.proof.switched)plan={...pulse.choice,bodies:plan.bodies,
      options:plan.options,margin:pulse.proof.gain};
    const likeness=e.likeness?.propose(s.raw??s,plan,pulse?undefined:open,left,tried,actualInput);
    if(likeness?.proof.switched)plan={...likeness.choice,bodies:plan.bodies,
      options:plan.options,margin:likeness.proof.gain};
    const signalTrial=e.signalTests?.propose(s.raw??s,plan,pulse||likeness?undefined:open,left,tried,actualInput);
    if(signalTrial?.proof.changed)plan={...signalTrial.choice,bodies:plan.bodies,
      options:plan.options,margin:signalTrial.proof.gain};
    const conditional=e.conditional?.decide(s.raw??s,plan,
      pulse||likeness||signalTrial?undefined:open,left,tried,actualInput);
    if(conditional?.proof.switched)plan={...conditional.choice,bodies:plan.bodies,
      options:plan.options,margin:conditional.proof.gain};
    const responseChoice=e.responseLearning?.decide(s.raw??s,plan,
      pulse||likeness||signalTrial||conditional?undefined:open,left,tried,actualInput);
    if(responseChoice?.proof.switched)plan={...responseChoice.choice,bodies:plan.bodies,
      options:plan.options,margin:responseChoice.proof.gain};
    const finishing=this.terminalChoice?.decide(s.raw??s,plan,
      pulse||likeness||signalTrial||conditional||responseChoice?.proof.switched?undefined:open,left,tried,actualInput);
    if(finishing?.proof.changed)plan={...finishing.choice,bodies:plan.bodies,
      options:plan.options,margin:finishing.proof.gain};
    const permission=this.recoveryWindow?.request(o.frame_hash,plan,actualInput(plan.command,plan),open);
    const semantic=this.meaningChoice?.decide(plan,
      permission===false||pulse||likeness||signalTrial||conditional||responseChoice?.proof.switched||finishing?.proof.changed?undefined:open,
      left,tried,actualInput,this.options.roleComparison||this.options.successGrammar?c=>({
        fixed:e.responseLearning?.priorScore(s.raw??s,c),
        terminal:this.terminalChoice?.terminalRank?.get(opKey(c))
      }):undefined,catalog);
    if(semantic?.proof.switched)plan={...semantic.choice,bodies:plan.bodies,
      options:plan.options,margin:semantic.proof.gain};
    const vote=this.debate?.propose(s.raw??s,plan,
      pulse||likeness||signalTrial||conditional||responseChoice?.proof.switched||
      finishing?.proof.changed||semantic?.proof.switched?undefined:open,left,tried,actualInput);
    if(vote)plan={...vote.choice,bodies:plan.bodies,options:plan.options,margin:vote.proof.gain};
    const departure=this.circuits?.propose(rows,menu,plan,
      test||continuation||access?undefined:available,actualInput);
    if(departure)plan={...departure.choice,bodies:plan.bodies,options:plan.options,
      margin:departure.proof.margin};
    const handover=this.authority?.decide(this.inferences?.contactExperiments,plan,open,menu,tried,actualInput,
      departure||vote||semantic?.proof.switched||finishing?.proof.changed||responseChoice?.proof.switched||
      conditional?.proof.switched||signalTrial?.proof.changed||likeness?.proof.switched||pulse?.proof.switched);
    if(handover)plan={...handover.choice,bodies:plan.bodies,options:plan.options,margin:handover.proof.margin};
    const learnedTest=this.semanticSearch?.decide(plan,
      permission===false||departure||vote||handover||semantic?.proof.switched||finishing?.proof.changed||
      responseChoice?.proof.switched||conditional?.proof.switched||signalTrial?.proof.changed||
      likeness?.proof.switched||pulse?.proof.switched?undefined:open,left,tried,actualInput);
    if(learnedTest)plan={...learnedTest.choice,bodies:plan.bodies,options:plan.options,margin:learnedTest.proof.margin};
    const echo=this.recall?.propose(plan,
      departure||vote||handover||learnedTest||semantic?.proof.switched||finishing?.proof.changed||
      responseChoice?.proof.switched||conditional?.proof.switched||signalTrial?.proof.changed||
      likeness?.proof.switched||pulse?.proof.switched?undefined:open,tried,actualInput);
    if(echo)plan={...echo.choice,bodies:plan.bodies,options:plan.options,margin:echo.proof.gain};
    const receiver=this.receiver?.decide(s.raw??s,plan,echo||departure||vote||handover||learnedTest||
      semantic?.proof.switched||finishing?.proof.changed||conditional?.proof.switched||
      signalTrial?.proof.changed||likeness?.proof.switched||pulse?.proof.switched?undefined:open,left,actualInput,permission,o.frame_hash);
    if(receiver?.proof.changed)plan={...receiver.choice,bodies:plan.bodies,options:plan.options,margin:receiver.proof.gain};
    const encounter=this.encounters?.decide(s.raw??s,plan,
      receiver||echo||departure||vote||handover||learnedTest||semantic?.proof.switched||finishing?.proof.changed||
      responseChoice?.proof.switched||conditional?.proof.switched||signalTrial?.proof.changed||
      likeness?.proof.switched||pulse?.proof.switched?undefined:open,left,actualInput,
      b.canUndo?1:b.canReset?1+this.history.length:undefined);
    if(encounter)plan={...encounter.choice,bodies:plan.bodies,options:plan.options,margin:encounter.proof.margin};
    const requirement=this.prerequisites?.decide(s.raw??s,menu,plan,open,left,actualInput,graph);
    if(requirement)plan={...requirement.choice,bodies:plan.bodies,options:plan.options,margin:plan.margin};
    const creditChoice=this.creditAgreement?.decide(s.raw??s,plan,open,actualInput,tried,
      requirement||encounter||receiver||echo||departure||vote||handover||learnedTest||
      semantic?.proof.switched||finishing?.proof.changed||conditional?.proof.switched||
      signalTrial?.proof.changed||likeness?.proof.switched||pulse?.proof.switched);
    if(creditChoice)plan={...creditChoice.choice,bodies:plan.bodies,options:plan.options,margin:plan.margin};
    const orderPair=this.orderPair?.decide(s.raw??s,plan,open,left,actualInput,tried,
      creditChoice||requirement||encounter||receiver||echo||departure||vote||handover||learnedTest||
      semantic?.proof.switched||finishing?.proof.changed||responseChoice?.proof.switched||conditional?.proof.switched||
      signalTrial?.proof.changed||likeness?.proof.switched||pulse?.proof.switched);
    if(orderPair)plan={...orderPair.choice,bodies:plan.bodies,options:plan.options,margin:orderPair.proof.gain};
    const linked=this.links?.decide(s.raw??s,plan,open,actualInput,tried,
      orderPair||creditChoice||requirement||encounter||receiver||echo||departure||vote||handover||learnedTest||
      semantic?.proof.switched||finishing?.proof.changed||responseChoice?.proof.switched||conditional?.proof.switched||
      signalTrial?.proof.changed||likeness?.proof.switched||pulse?.proof.switched);
    if(linked)plan={...linked.choice,bodies:plan.bodies,options:plan.options,margin:linked.proof.gain};
    const reuseChoice=this.reuse?.decide(s.raw??s,menu,plan,open,actualInput,tried,
      linked||orderPair||creditChoice||requirement||encounter||receiver||echo||departure||vote||handover||learnedTest||
      semantic?.proof.switched||finishing?.proof.changed||responseChoice?.proof.switched||conditional?.proof.switched||
      signalTrial?.proof.changed||likeness?.proof.switched||pulse?.proof.switched);
    if(reuseChoice)plan={...reuseChoice.choice,bodies:plan.bodies,options:plan.options,margin:reuseChoice.proof.gain};
    const paidChoice=this.paid?.decide(s.raw??s,menu,plan,open,actualInput,tried,
      reuseChoice||linked||orderPair||creditChoice||requirement||encounter||receiver||echo||departure||vote||handover||learnedTest||
      semantic?.proof.switched||finishing?.proof.changed||responseChoice?.proof.switched||conditional?.proof.switched||
      signalTrial?.proof.changed||likeness?.proof.switched||pulse?.proof.switched);
    if(paidChoice)plan={...paidChoice.choice,bodies:plan.bodies,options:plan.options,margin:paidChoice.proof.gain};
    const participantChoice=this.participantStudy?.decide(ref,menu,plan,open,actualInput,tried,
      paidChoice||reuseChoice||linked||orderPair||creditChoice||requirement||encounter||receiver||echo||departure||vote||
      handover||learnedTest||semantic?.proof.switched||finishing?.proof.changed||responseChoice?.proof.switched||
      conditional?.proof.switched||signalTrial?.proof.changed||likeness?.proof.switched||pulse?.proof.switched);
    if(participantChoice)plan={...participantChoice.choice,bodies:plan.bodies,options:plan.options,margin:participantChoice.proof.gain};
    const request=this.effectQuestions?.consider(s.raw??s,plan,open,left,tried,actualInput,
      this.predictor.experiments.history,!!(!open||participantChoice||paidChoice||reuseChoice||linked||orderPair||
        creditChoice||requirement||encounter||receiver||echo||departure||vote||handover||learnedTest||
        semantic?.proof.switched||finishing?.proof.changed||responseChoice?.proof.switched||conditional?.proof.switched||
        signalTrial?.proof.changed||likeness?.proof.switched||pulse?.proof.switched));
    if(request&&request.choice!==plan)
      plan={...request.choice,bodies:plan.bodies,options:plan.options,margin:plan.margin};
    const c=plan.command,a=action(c);
    const review=this.recoveryWindow?.propose(plan,actualInput(c,plan));
    if(this.stats.marginals&&plan.course){
      const proof=plan.course.proof;
      if(proof.law==='marginals')this.stats.marginals.paths++;
      if(proof.law==='reciprocity')this.stats.marginals.orientations++;
      if(proof.selectionCost!=null)this.stats.marginals.indirect++;
    }
    if(this.stats.samples){
      const counts=this.stats.samples,rule=plan.classification?.claim;
      const link=plan.course?.live?.proof;
      if(rule){
        counts.classified++;
        counts.extended+=Number(!!rule.program?.groups);
        counts.distinguished+=Number(!!rule.experiment?.probe?.disagreement);
      }
      if(link?.law==='exemplar'){
        counts.visual++;
        counts.jump+=Number(!!link.jump);
        counts.selected+=Number(!!link.context?.selected);
      }
    }
    if(!menu.includes(c.d))throw Error('Unlicensed initiative');
    const facts=[];
    const repetition=this.predictor.repetition;
    const ask=(relation,t,expect,alternative,read,estimate,basis)=>{
      if(repetition?.local){
        const probability=relation==='addressed-change'?Number(expect):
          relation==='retraction'?plan.sequence?.tree.retracted.value:undefined;
        if(probability!=null)estimate=repetition.local.forecast(relation,probability,s,c,repetition.current);
        if(estimate)expect=estimate.value>.5;
      }
      const subject=t?'o'+t.i:'input';
      if(!graph.nodes.has(subject))graph.node(subject,'intervention',{input:c});
      const id=this.memory.expect({scope:ref,subject,relation,object:expect,alternative,when:{action:c,...basis&&{basis}}});
      this.memory.bind(graph,subject,id);
      facts.push({id,relation,subject,expect,alternative,read,estimate,...basis&&{basis}});
      return id;
    };
    const proof=(field)=>(...args)=>{
      const id=ask(...args);
      if(this.pursuit&&plan.route?.length)facts.at(-1)[field]=true;
      return id;
    };
    const intended=this.intentObserver?promised(ask,facts):ask;
    const project=proof('projection'),position=proof('position');
    const projection=this.intentObserver?promised(project,facts):project;
    if(plan.agreement&&plan.route?.length===1){
      const hypothesis=plan.agreement.model;
      ask(hypothesis.expects,plan.terms.at(-1),true,hypothesis.alternative,()=>false);
      facts.at(-1).credit=true;
    }
    if(access?.expected)projection('accessToExperiment',null,true,
      'the route is context dependent and no longer leads to the earlier situation',
      n=>n.seenAs===access.expected,undefined,{reference:access.proof.via[0]});
    this.inferences?.bind(plan,projection,ask,facts);
    this.courses?.bind(plan,projection,ask,facts,s);
    this.sequence?.bind(graph,plan,ask);
    this.delivery?.bind(graph,plan,ask,projection);
    this.revision?.bind(plan,ask);
    this.transactions?.bind(plan,projection);
    bindValue(plan,intended);
    e.companion?.bind(plan,projection,facts);
    const distribution=e.permutations&&bindDistribution(e.permutations,s.raw??s,plan,ask,facts,projection);
    const projected=e.trend&&!this.options.noTime?anticipate(e.trend,s.rows,c,e.credence,this.options):[];
    bindTime(ask,projected);
    bindClassification(plan,intended);
    bindIntervention(plan,intended);
    bindOptions(plan,intended);
    const passage=[];
    let responseTest;
    if(this.mobility&&plan.bodies.length&&move(c.d)){
      const {items,...comparison}=plan.response;
      responseTest={...comparison,local:!this.options.fixedMotion};
      for(const [i,r] of plan.bodies.entries()){
        const {point,forecast,...cue}=items[i];
        const id=ask('passage',r.t,expected(forecast,cue.permit),'the anticipated passage differs from this surface',
          ()=>truth(positionResponse(r.t,e.previous.delta,point)));
        passage.push({id,point,...cue,forecast,index:facts.length-1});
      }
    }
    if(plan.calculation?.aligned&&plan.calculation.kind==='arrival'&&plan.calculation.length===1){
      const partial=!!plan.calculation.further;
      ask('entryWithAgreement',plan.terms.at(-1),!partial,partial?'this alone gives credit':'an additional condition is required',()=>false);
      facts.at(-1).credit=true;
    }
    if(plan.sample?.length)projection('freshEvidence',plan.terms[0],true,'no new area is observed',n=>
      plan.sample.some(k=>n.rows[Math.floor(k/n.w)][k%n.w]!==e.surface.shade));
    if(plan.calculation&&this.accord?.references){
      const facets=this.accord.references.before(plan,left,s.raw??s);
      if(facets)plan.calculation.facets=facets;
    }
    bindTransformation(plan,graph,projection,e);
    bindRegistration(plan,s,graph,projection);
    const restoration=bindRepair(plan,graph,projection,e);
    if(plan.reuse)ask('transferredResponse',plan.terms[0],true,
      'the role has changed or is inactive in this disposition',()=>e.previous?.public.facts.region);
    const previous=plan.practice&&this.sequence.previous.old;
    if(plan.practice)ask('activationAfterContact',null,true,
      'the operation is inert or only erases the first mark',n=>response(previous,s,n)?.novel>0);
    if(plan.field)this.space.bind(plan,graph,ask,intended);
    const term=pointRole(s,c);
    if(term)ask('addressed-change',term,true,'the addressed role is inert or affects only a remote site',
      n=>!n.objects.some(t=>t.signature===term.signature));
    if(move(c.d)){
      for(const [i,r] of plan.bodies.entries()){
        const p=plan.projection?.[i]??at(r.t.p,unit[c.d],r.sign[+!!unit[c.d][1]]*r.rate);
        position('placement',r.t,p,'a refusal or another direction changes the destination',n=>{
          const matches=n.kinds.get(r.t.kind)??[];
          if(r.t.ambiguous||matches.some(t=>t.ambiguous))return;
          if(matches.length===1&&r.t.copies===1)return matches[0].p;
          const hit=matches.find(t=>key(t.p)===key(p));
          return hit?.p;
        });
      }
      if(!plan.bodies.length&&plan.terms[0]){
        const t=plan.terms[0];
        ask('follows',t,true,'another object receives the input',n=>
          displacements(s,n).pairs.some(x=>x.old.i===t.i&&x.d[0]*unit[c.d][0]+x.d[1]*unit[c.d][1]>0));
      }
    }
    if(!facts.length)ask('effect',null,true,'no visual consequence',n=>tag(n)!==stamp);
    const contact=e.contacts?.bind(s,term,ask,plan.evaluated,plan.comparison);
    const prior=plan.forecast;
    const forecasts=this.predictor.slate(prior.b,c);
    const weighted=this.predictor.question(prior.b,prior.focus,true);
    const field=this.options.regular&&c.d===6?inspectField(e,s,menu,c.p,remaining):undefined;
    this.cohort?.window?.project(s.raw??s,c);
    const inventory=forecastInventory(e,s,c);
    const witnesses=this.options.sharedTrials&&observers(this.inferences?.probes,s,c,test);
    const anticipatedChange=c.p&&e.responseHistory?.forecast(s.raw??s,e.previous,c.p);
    const classForecast=c.p&&e.classes?.forecast(s.raw??s,e.previous,c.p);
    const peerForecast=c.p&&e.peers?.predict(c);
    const question={...plan.participantPlan&&{participantPlan:plan.participantPlan},...plan.continuationTest&&{continuationTest:plan.continuationTest},...plan.accessChanges&&{accessChanges:plan.accessChanges},...plan.futureChoice&&{futureChoice:plan.futureChoice},...plan.opportunity&&{opportunity:plan.opportunity},...plan.deferredUse&&{deferredUse:plan.deferredUse},...plan.possibleEnd&&{possibleEnd:plan.possibleEnd},...plan.branchChoice&&{branchChoice:plan.branchChoice},...plan.selection&&{selection:plan.selection},...peerForecast&&{peerForecast},...plan.peerChoice&&{peerChoice:plan.peerChoice},...classForecast&&{classForecast},...plan.classLesson&&{classLesson:plan.classLesson},...anticipatedChange&&{anticipatedChange},...plan.responseLesson&&{responseLesson:plan.responseLesson},...witnesses&&{externalForecasts:witnesses.map(t=>t.proof)},...continuation&&{continuation},...plan.inference&&{inference:plan.inference},...plan.access&&{access:plan.access},...plan.course&&{course:plan.receipt},...inventory&&{inventory:inventory.receipt},...plan.progress&&{progress:plan.progress},...plan.dependent&&{dependent:plan.dependent},...distribution&&{distribution},...first&&{orientation:e.intentions.proof},...field&&{field:field.proof},...plan.preference&&{preference:plan.preference},...this.options.discrimination&&{distinctions:forecasts.map(x=>[x.name,...x.comparison])},...contact&&{contact},...plan.assignment&&{assignment:plan.assignment.proof},...plan.reconcile&&(plan.reconcile.issue?{regularity:plan.reconcile.proof}:{projection:plan.reconcile.proof}),...plan.classification&&{classification:plan.classification},...prior.b.tests?.length&&{inferences:prior.b.tests},calculation:plan.calculation,...passage.length&&{passage,response:responseTest},restoration,analogy:plan.analogy,reuse:plan.reuse,registration:plan.registration,recurrence:this.predictor.repetition?.bind(c,ask,prior.repeat),
      transaction:plan.transactionProof,rewrite:plan.rewrite?.details,allocation:plan.allocation,delivery:plan.delivery,experiment:test,practice:plan.practice,sequence:plan.sequence,purpose:plan.purpose,prospect:this.prospects.propose(plan,graph,ref),spatial:plan.field?.receipt,counterfactual:plan.tested,condition:{...weighted,score:prior.score},operation:plan.operation,relation:plan.relation,alternatives:plan.options,margin:plan.margin,
      discovery:plan.discovery,expansion:plan.expanded,cut:plan.cut,steps:plan.route,terms:plan.terms.map(t=>justification(this.models,t)),
      echoes:[...new Set(graph.models.map(t=>t.schema))],hypotheses:facts.map(({read,...q})=>q)};
    if(this.inferences?.visits?.inspected)question.visitInspection=this.inferences.visits.inspected;
    if(this.options.readAssignmentGate&&this.roleFit?.gate)
      question.assignmentGate={...this.roleFit.gate,inventory:knownInventories,waiting,
        offered:!!fitRoles,authorized:!!cohort?.proof?.assignment};
    if(request)question.effectRequest=request.proof;
    const denial=e.denials?.seal(s.raw??s,plan,actualInput(c,plan),ref);
    if(denial)question.denial=denial;
    const coupled=this.inferences?.coupled?.prepare(actualInput(c,plan),ref);
    if(coupled)question.coupled=coupled;
    if(this.intentObserver)question.intentStudy=this.intentObserver.begin(s.raw??s,actualInput(c,plan),plan,facts,o,ref);
    if(vote)question.debate=vote.proof;
    if(departure)question.recurrence=departure.proof;
    if(handover)question.routeAuthority=handover.proof;
    if(learnedTest)question.semanticSearch=learnedTest.proof;
    if(review)question.recoveryWindow=review;
    if(echo)question.preferenceRecall=echo.proof;
    if(receiver)question.receiver=receiver.proof;
    if(encounter)question.encounter=encounter.proof;
    if(requirement)question.precondition=requirement.proof;
    if(creditChoice)question.creditAgreement=creditChoice.proof;
    if(this.planInventory)question.formerPlans=this.planInventory.record(plan,available);
    if(orderPair)question.orderPair=orderPair.proof;
    if(linked)question.recipient=linked.proof;
    if(reuseChoice)question.reuse=reuseChoice.proof;
    if(paidChoice)question.paidInquiry=paidChoice.proof;
    if(participantChoice)question.participantStudy=participantChoice.proof;
    if(conditional)question.conditional=conditional.proof;
    if(responseChoice)question.responseChoice=responseChoice.proof;
    if(finishing)question.finishing=finishing.proof;
    if(semantic)question.recognition=semantic.proof;
    if(signalTrial)question.signalTest=signalTrial.proof;
    if(likeness)question.likeness=likeness.proof;
    if(pulse)question.pulse=pulse.proof;
    const judgements=this.appraisal&&question.hypotheses.map(h=>{
      const evaluation=this.appraisal.ask(h,c.d,plan.relation);
      h.appraisal=evaluation.proof;
      return evaluation;
    });
    const effectInput=this.edits&&actualInput(c,plan);
    const localEffect=this.edits?.predict(s.raw??s,effectInput);
    if(localEffect)question.localEffect={path:localEffect.path,writes:localEffect.changes.length,
      rebound:localEffect.rename,turned:localEffect.turn,relocated:localEffect.shift};
    const concurrent=this.inferences?.readings&&this.inferences.concurrent(s,plan,actualInput);
    this.pending={ref,c,s,concurrent,effectInput,localEffect,signalTrial:signalTrial?.proof,likeness:likeness?.proof,pulse:pulse?.proof,peerForecast,classForecast,anticipatedChange,test,witnesses,field,inventory,previous,passage,judgements,observation:o,facts,plan,forecasts,prior,completed:o.levels_completed,terms:plan.terms,
      immediate:!!term||plan.relation==='contact'&&plan.route?.length===1,
      snapshot:{competition:plan.receipt?.competition,hash:o.frame_hash,status:o.state,menu:o.available_action_refs.join(','),tracks:new Map(e.tracks),ref}};
    this.stats.made++;
    this.stats.operations[plan.relation]=(this.stats.operations[plan.relation]??0)+1;
    add(e.tried,opKey(c));add(e.tested,c.d);
    return {action:a,source:ref,strategy:'factorized',prediction:true,modeling:{question}};
  }
  feedback(next){
    if(this.frame)next=inFrame(next,this.frame);
    this.contactAdvisor?.receive(next);
    this.surfaceAdvisor?.receive(next);
    const modelAnswer=this.modelAdvisor?.receive(next);
    if(this.survey?.trial){
      this.intentObserver?.restore();
      const report=this.survey.observe(next);
      if(this.survey.invalid)this.boundary();
      this.last={scopeResearch:report};
      return report.outcome;
    }
    if(this.keyStudy?.trial){
      this.intentObserver?.restore();
      const inquiry=this.keyStudy.learn(next);
      if(inquiry.restart&&!inquiry.continuing)this.boundary();
      this.last={keyStudy:inquiry};
      if(inquiry.restart||inquiry.undo)return inquiry.exact?'restored':'refuted';
      if(inquiry.credit)return 'credit';
      return inquiry.matched==null?'unresolved':inquiry.matched?'confirmed':'refuted';
    }
    const p=this.pending;
    this.pending=undefined;
    const o=next.o,e=this.world,ref=o.observation_ref;
    if(!p||p.ref===ref)throw Error('Unpaired observation');
    if(p.host){
      const exact=o.frame_hash===p.before.hash;
      if(p.host==='reset'||!exact)this.history=[];else this.history.pop();
      e.tracks=exact&&p.before.tracks?p.before.tracks:new Map();
      const restored=exact&&p.before.status===o.state&&p.before.menu===o.available_action_refs.join(',');
      if(e.distantViews?.length&&!restored){
        this.stats.distantSigns.invalid+=e.distantViews.filter(q=>!q.withdrawn).length;
        e.distantViews=[];
      }
      if(p.proof?.relation==='access'&&!restored)this.access?.unreliable.add(p.host);
      this.frontier?.restore(p,restored);
      this.courses?.revoke(restored&&p.reuseWords,restored&&p.restoreSight);
      this.inferences?.restore(restored,p.host);
      this.world.continuations?.interrupt();
      this.circuits?.boundary();
      this.edits?.boundary();
      this.debate?.boundary();
      this.authority?.boundary();
      this.semanticSearch?.boundary();
      this.recall?.boundary();this.receiver?.boundary();this.encounters?.boundary(restored);
      this.world.accessChanges?.interrupt();
      this.world.likeness?.interrupt();
      this.world.conditional?.restore();
      this.world.responseLearning?.restore();
      this.prerequisites?.boundary();this.creditAgreement?.interrupt(true);this.occasions?.interrupt(true);this.cohort?.interrupt();this.roleFit?.interrupt();this.argument?.boundary(true);this.purpose?.boundary(true);this.operand?.boundary(true);this.orderPair?.interrupt(true);this.planInventory?.clear();this.links?.clear(true);this.reuse?.clear(true);this.paid?.clear(true);this.participantStudy?.clear(true);
      this.terminalChoice?.boundary();
      this.meaningChoice?.boundary(restored);
      this.recoveryWindow?.restore();
      e.denials?.boundary();
      this.intentObserver?.restore();
      this.addresses?.boundary();
      this.world.pulse?.interrupt();
      this.world.futureChoice?.interrupt();
      this.world.opportunities?.interrupt();
      this.world.possibleEnds?.interrupt();
      this.deferred?.interrupt();
      this.pursuit?.reset();
      this.accord?.restore();
      e.permutations?.restore(p.host,exact,restored?p.reconsiderDistribution:undefined);
      e.companion?.restore(restored,p.question);
      e.surface=undefined;
      if(e.trend){e.trend=[];e.attention=undefined}
      if(p.experimental)this.study.restored(next);
      else this.study?.abandon();
      this.recover=undefined;this.cached=undefined;e.previous=undefined;
      if(this.options.repair)afterReturn(e,p,exact&&p.before.status===o.state&&p.before.menu===o.available_action_refs.join(','));
      this.transactions?.restore(exact&&p.before.status===o.state&&p.before.menu===o.available_action_refs.join(','),p.host);this.revision?.restore();this.space?.restore(p.host);this.sequence?.restore();this.delivery?.boundary();
      this.last={method:p.host,exact,prospects:this.prospects.observe(null,ref,false)};
      this.directions?.interrupt();
      this.selector?.interrupt();
      this.predictor.boundary(true);this.effectQuestions?.boundary();
      this.stats.restored+=Number(exact);
      return exact?'restored':'changed';
    }
    const credit=o.levels_completed>p.completed;
    const orderResult=this.selector?.learn(p.s.raw??p.s,p.c.p,o.frame_hash!==p.snapshot.hash,credit,p.plan.selection);
    let peerResult;
    if(p.peerForecast){
      const reaction=e.peers.anchor.reaction(o);
      peerResult=this.peers.observe(p.peerForecast,credit||reaction.respond,credit||reaction.distinct,ref);
    }
    const classResult=p.classForecast&&e.classes.observe(p.classForecast,credit||o.frame_hash!==p.snapshot.hash,ref);
    const inputChanged=p.anticipatedChange&&e.responseHistory.observe(p.anticipatedChange,o.frame_hash!==p.snapshot.hash,ref);
    let n=credit?undefined:this.view(next.rows);
    if(n&&this.access)this.access.learn(p.snapshot,p.c,o);
    this.frontier?.observe(p,o,credit);
    if(n){
      const separated=this.options.noParts?n:decompose(n,p.plan.bodies,p.c);
      if(separated!==n){
        separated.gridAudit=n.gridAudit;
        n=readings(separated,this.models);
        this.stats.separations=(this.stats.separations??0)+1;
      }
    }
    const commandReading=p.meaning&&n&&o.state==='NOT_FINISHED'&&o.frame_hash!==p.snapshot.hash?
      readCommand(p.s.raw??p.s,n.raw??n,this.keyStudy?.pose):undefined;
    const naming=commandReading&&this.meanings.note(p.meaning.pressed,commandReading.reading);
    const branchResult=this.directions?.learn(p.s.raw??p.s,p.c.d,n,credit,p.plan.branchChoice);
    if(n&&!this.options.noAperture)e.surface?.measure(n);
    e.companion?.after(p.s.raw??p.s,n?.raw??n,p.c,p.ref,p.plan,o.available_action_refs.map(x=>Number(x.slice(6))),next.left);
    e.permutations?.observe(p.c,p.s.raw??p.s,n?.raw??n,p.plan,p.ref,e.precursors);
    if(e.precursors&&p.plan.movement?.depth&&credit)e.precursors.credit++;
    const event=transition(p.s,p.c,n,p.ref);
    const observedInput=p.meaning?{...p.c,d:p.meaning.pressed}:p.c;
    if(this.options.initialProposal)e.measuredCommands=(e.measuredCommands??0)+1;
    this.links?.observe(p.s.raw??p.s,observedInput,o.state==='NOT_FINISHED'?(n?.raw??n):undefined,credit,o.frame_hash!==p.snapshot.hash,
      this.options.learnRecipient?p.observation.available_action_refs.map(x=>Number(x.slice(6))):undefined);
    this.paid?.observe(p.s.raw??p.s,observedInput,o.state==='NOT_FINISHED'?(n?.raw??n):undefined,credit,
      o.frame_hash!==p.snapshot.hash,p.observation.available_action_refs.map(x=>Number(x.slice(6))));
    this.reuse?.observe(p.s.raw??p.s,observedInput,o.state==='NOT_FINISHED'?(n?.raw??n):undefined,credit,o.frame_hash!==p.snapshot.hash);
    this.participantStudy?.observe(p.s.raw??p.s,observedInput,o.state==='NOT_FINISHED'?(n?.raw??n):undefined,credit,
      p.observation.available_action_refs.map(x=>Number(x.slice(6))),p.ref,ref);
    this.orderPair?.observe(p.s.raw??p.s,observedInput,o.state==='NOT_FINISHED'?(n?.raw??n):undefined,credit,o.frame_hash!==p.snapshot.hash);
    this.roleFit?.observe(observedInput,o.state==='NOT_FINISHED'?n:undefined,credit);
    if(e.distantViews?.length)updateSigns(e.distantViews,p.s,observedInput,o.state==='NOT_FINISHED'?n:undefined,
      credit,this.stats.distantSigns,o.available_action_refs.map(v=>Number(v.slice(6))));
    this.cohort?.observe(p.s.raw??p.s,observedInput,o.state==='NOT_FINISHED'?(n?.raw??n):undefined,credit);
    this.occasions?.observe(p.s.raw??p.s,observedInput,credit,p.observation.available_action_refs.map(x=>Number(x.slice(6))));
    this.creditAgreement?.observe(p.s.raw??p.s,observedInput,n?.raw??n,credit);
    this.argument?.observe(p.s.raw??p.s,observedInput,o.frame_hash!==p.snapshot.hash,credit);
    this.purpose?.observe(p.s.raw??p.s,observedInput,o.frame_hash!==p.snapshot.hash,credit);
    this.operand?.observe(p.s.raw??p.s,observedInput,n?.raw??n,credit,o.frame_hash!==p.snapshot.hash);
    if(this.prerequisites)this.prerequisites.observe(p.s.raw??p.s,observedInput,n?.raw??n,credit,
      o.state==='GAME_OVER',p.observation.available_action_refs.map(x=>Number(x.slice(6))));
    this.authority?.observe(observedInput,o.state==='NOT_FINISHED'?(n?.raw??n):undefined,credit,o.state==='GAME_OVER');
    this.debate?.observe(p.s.raw??p.s,observedInput,o.state==='NOT_FINISHED'?(n?.raw??n):undefined,credit,o.state==='GAME_OVER');
    this.edits?.update(p.s.raw??p.s,o.state==='NOT_FINISHED'?(n?.raw??n):undefined,observedInput,credit,
      p.localEffect&&opKey(p.effectInput)===opKey(observedInput)?p.localEffect:undefined);
    this.circuits?.observe(observedInput,next.rows,o.available_action_refs.map(x=>Number(x.slice(6))),credit,o.state==='GAME_OVER');
    const measured=o.state==='NOT_FINISHED'?event:undefined;
    const effectAnswer=this.effectQuestions?.observe(observedInput,measured?.public?.facts,credit,ref);
    const pulse=e.pulse?.observe(measured,opKey(observedInput),p.pulse,credit);
    this.addresses?.observe(p.s.raw??p.s,observedInput,measured,credit);
    const signalTest=e.signalTests?.observe(measured,observedInput,p.signalTrial,credit);
    e.conditional?.observe(p.s.raw??p.s,observedInput,measured,credit);
    e.responseLearning?.observe(p.s.raw??p.s,observedInput,n?.raw??n,credit,o.state==='GAME_OVER',p.snapshot);
    this.terminalChoice?.observe(p.s.raw??p.s,observedInput,n?.raw??n,credit,o.state==='GAME_OVER');
    this.meaningChoice?.observe(n,observedInput,credit,o.state==='GAME_OVER');
    this.semanticSearch?.observe(observedInput,n,credit,o.state==='GAME_OVER');
    this.recall?.observe(observedInput,n?.raw??n,credit,o.state==='GAME_OVER');
    this.receiver?.observe(p.s.raw??p.s,observedInput,n?.raw??n,credit,o.state==='GAME_OVER');
    this.encounters?.observe(p.s.raw??p.s,observedInput,n?.raw??n,credit,o.state==='GAME_OVER');
    const likeness=e.likeness?.observe(measured,observedInput,p.likeness,credit);
    const continuationTest=e.continuations?.observe(p.s.raw??p.s,p.observation.available_action_refs.map(k=>Number(k.slice(6))),
      o.state==='NOT_FINISHED'?n?.raw??n:undefined,o.available_action_refs.map(k=>Number(k.slice(6))),
      p.c,event?.public.facts,credit,ref,p.plan.continuationTest);
    let criterion;
    let deferred,opportunity,futureChoice,accessChanges;
    if(e.possibleEnds||e.deferred||e.opportunities||e.futureChoice||e.accessChanges){
      const facts=event&&Object.fromEntries(p.forecasts.map(t=>[t.name,event.public.facts[t.name]]));
      accessChanges=e.accessChanges?.observe(useIdentity(p.plan,opKey),facts,credit,ref,p.plan.accessChanges);
      futureChoice=e.futureChoice?.observe(useIdentity(p.plan,opKey),facts,credit,ref,p.plan.futureChoice);
      opportunity=e.opportunities?.observe(useIdentity(p.plan,opKey),facts,credit,ref,p.plan.opportunity);
      deferred=e.deferred?.observe(family(p.c.d),facts,credit,ref,p.plan.deferredUse);
      criterion=e.possibleEnds?.observe(facts,ref,p.plan.possibleEnd,credit);
      if(criterion){
        const counts=this.stats.conjectures;
        counts.chosen++;counts.temporal+=Number(p.plan.possibleEnd.requirements.some(t=>t.ago));
        counts.realized+=Number(criterion.realized===true);counts.unknown+=Number(criterion.realized===null);
        counts.refuted+=Number(criterion.refuted);counts.credit+=Number(credit);
      }
    }
    e.previous=event;
    const registration=retained(e,p.plan,p.s,n,this.options);
    const transaction=this.transactions?.observe(p,n,credit,next);
    const rewrite=this.revision?.observe(p,n);
    const delivery=this.delivery?.observe(p,n,credit,next.film);
    const sequence=this.sequence?.observe(p,n,credit,o,event);
    const experiment=this.study?.receive(p.test?.stage,p,next,credit,n);
    const spatial=this.space?.learn(p,n,credit,ref);
    if(n&&p.plan.access)n.seenAs=o.frame_hash;
    const observed=[];
    for(const q of p.facts){
      const actual=q.credit?credit:n?q.read(n):
        credit&&['activationAfterContact','enablesResponse','furtherExample','allObligations'].includes(q.relation)?true:undefined;
      this.predictor.repetition?.local?.resolve(q.estimate,actual,ref);
      const matched=actual==null?null:JSON.stringify(actual)===JSON.stringify(q.expect);
      const proof=matched==null?null:this.memory.justify(q.id,matched,{ref,kind:'future-observation',actual});
      this.stats[matched==null?'unknown':matched?'yes':'no']++;
      observed.push({id:q.id,actual:actual??null,matched,proof});
    }
    this.recoveryWindow?.observe(p.snapshot.hash,p.plan,observedInput,o.frame_hash,p.facts,observed,credit);
    const intentResult=this.intentObserver?.observe(observedInput,p.plan,p.facts,observed,o,n?.raw??n,measured?.public,credit);
    const denialReading=e.denials?.resolve(p.plan,observedInput,p.snapshot.hash,o.frame_hash,p.facts,observed,
      credit,o.state==='NOT_FINISHED',n?.raw??n,intentResult);
    const planRecord=this.options.planGuard&&naming&&!p.meaning.key&&
      reviewMotion(p.plan,p.facts,observed,this.stats.planGuard);
    if(naming&&!p.meaning.key&&!planRecord?.kept)
      this.keyStudy?.consider(p.meaning.intent,observed.some(t=>t.matched===false));
    if(commandReading||p.counterfactual&&n&&o.state==='NOT_FINISHED')
      this.keyStudy?.observe?.(p,n.raw??n,observed.some(t=>t.matched===false),observed.some(t=>t.matched===true));
    if(this.stats.marginals&&credit&&['reciprocity','marginals'].includes(p.plan.course?.proof?.law))
      this.stats.marginals.credit++;
    if(this.stats.samples&&credit&&(p.plan.classification||p.plan.course?.live?.proof?.law==='exemplar'))
      this.stats.samples.credited++;
    this.pursuit?.controls?.observe(p.plan,n,credit);
    this.pursuit?.observe(p.plan,p.ref,p.facts,observed,credit,p.judgements);
    if(p.judgements)this.appraisal.resolveTogether(p.judgements.map((forecast,i)=>({forecast,truth:observed[i].matched})),ref);
    if(this.mobility&&!this.options.fixedMotion){
      const evidence=p.passage.map(({forecast,index})=>({forecast,truth:observed[index].actual}));
      this.mobility.resolveTogether(evidence,ref);
    }
    const repair=this.options.repair?reviewRepair(e,p,event,credit,observed,this.options):undefined;
    this.predictor.analogy?.remember(p,credit,observed);
    if(p.plan.agreement&&p.plan.route.length===1){
      const trials=this.stats.acceptance??={tested:0,credit:0};
      trials.tested++;trials.credit+=+credit;
    }
    this.history.push(p.snapshot);
    let effects;
    if(credit){
      this.predictor.repetition?.advanced(p.c);
      const last=p.terms.at(-1);
      if(last&&p.immediate)add(this.credits,last.facts);
      add(this.evidence,family(p.c.d));
    }else{
      const readings=this.predictor.observe(p.s.raw??p.s,p.c,n.raw??n,p.prior.b,p.forecasts,o.available_action_refs.map(k=>Number(k.slice(6))),event.public,ref);
      effects=assimilate(e,p.s,p.c,n,ref,event);
      effects.convergences=this.options.noForms?[]:recordAgreement(e,p.s.raw??p.s,n.raw??n,ref);
      this.stats.agreements=(this.stats.agreements??0)+effects.convergences.length;
      if(p.plan.agreement&&p.plan.route.length===1)p.plan.agreement.against++;
      effects.conditional={property:p.prior.focus,actual:readings[p.prior.focus]};
      if(this.options.discrimination)effects.distinctions=p.forecasts.map(x=>readings[x.name]);
      if(p.prior.b.tests?.length)effects.realized=p.prior.b.tests.map(x=>readings[x.name]);
      this.cached={ref,scene:n};
      const setback=assessDisruption(e,p.plan,p.s,n,o.state==='GAME_OVER',this.options);
      if(setback){
        effects.disruption=setback;
        if(setback.cause==='return'&&setback.isolated)this.recover='a novel contact restored a previous configuration';
      }
      if(o.state==='GAME_OVER')this.recover='the tested branch ended in failure';
    }
    const accord=this.accord?.observe(e,p,n,event,credit,ref);
    const surface=n&&e.surface?.revise(n,ref,p.s,e.surface.groups,event);
    const interpretation=reflect(e,p,n,credit,ref,this.options.scopeRevision);
    this.inferences?.readings?.read(p.concurrent,observedInput,n?.raw??n,credit);
    const inference=this.inferences?.observe(p,n,credit,this.options.noFilmEvidence?undefined:next.film,next.left);
    const itinerary=this.courses?.observe(p.s,n,p.c,credit,ref,p.plan,next.film);
    const inventory=reviseInventory(p,n,credit,ref,o.state==='GAME_OVER');
    if(inventory&&!this.options.noInventoryReturn){
      if(inventory.restart)e.inventoryReturn=inventory.restart;
      else if(inventory.recover)this.recover='replan after testing competing effects';
    }
    const assignment=observeOptions(e,p,n,credit,ref);
    const scopeReadings=observeField(e,p.field?.requests,n,remaining);
    const completed=report(e,p.plan.completion,n,credit,ref,p.c);
    if(this.stats.operationEvidence&&naming&&!p.meaning.key)
      controlEvidence(this.keyStudy,completed,this.stats.operationEvidence);
    this.last={...modelAnswer&&{modelAnswer},...intentResult&&{intentReading:intentResult.report},...denialReading&&{denialReading},...effectAnswer&&{effectAnswer},...signalTest&&{signalTest},...likeness&&{likeness},...pulse&&{pulse},...continuationTest&&{continuationTest},...accessChanges&&{accessChanges},...futureChoice&&{futureChoice},...opportunity&&{opportunity},...deferred&&{deferred},...criterion&&{criterion},...commandReading?.turns&&{turns:commandReading.turns},...naming&&{naming},...planRecord&&{planRecord},...branchResult&&{branchResult},...orderResult&&{orderResult},...peerResult&&{peerResult},...classResult&&{classResult},...inputChanged&&{inputChanged},...inference&&{inference},...itinerary&&{itinerary},...inventory&&{inventory},...completed&&{completed},...scopeReadings&&{scopeReadings},assignment,interpretation,observed,effects,accord,surface,registration,repair,transaction,rewrite,delivery,sequence,experiment,prospects:this.prospects.observe(p.c,ref,credit),...spatial&&{spatial}};
    return credit?'credit':observed.some(x=>x.matched===false)?'refuted':
      observed.some(x=>x.matched)?'confirmed':'unresolved';
  }
}
