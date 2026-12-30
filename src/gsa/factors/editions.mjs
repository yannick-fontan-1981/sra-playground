// Reproducible checkpoints of the same reasoner. This table is used by
// both the offline data gate and the isolated student. No world or donor
// is an argument. Removal switches are orthogonal to the checkpoint.
const checkpoints=['factoredspace','factoredpurpose','factoredorder','factoredprobe','factoreddelivery','factoredreference','factoredrewrite','factoredinitiative','factoredtransaction','factoredpersistence','factoredregistration','factoredanalogy','factoredinvariant','factoredremedy','factoredlinks','factoredresponse','factoredaccord','factoredcomposition','factoredrhythm','factoredsurvey','factoredcases','factoredexamples','factoredassignment','factoredcontacts','factoreddiscrimination','factoredregularity','factoredcompletion','factoredcalibrated','factoredlandmarks','factoredpermutation','factoredcentres','factoredcontext','factoredrevision','factoredassociation','factoredcoupled','factoredoutcome','factoredpursuit','factoredconditions','factoredtracking','factoredcapacity','factoredremap','factoredjourney','factoredbalance','factoredjunction','factoredsymbols','factoredsample','factoredfrontier','factoredseams','factoredpatterns','factoredwords','factoredrelative','factoredindication','factoredfield','factoredcompass','factoredlexicon','factoredreveal','factoredgrammar','factoredinscription','factoredmorphology','factoredexperiment','factoredattribution','factoredcovariation','factoredreadiness','factoredmaterial','factoredinterchange','factoredaddress','factoredrelabel','factoredcommands','factoredsettings','factoredaliases','factoredwitnesses','factoredpolysemy','factoredlattice','factoredcrossing','factoredregisters','factoredcontracts','factoredexclusions','factoredversions','factoredwindows','factoredsafeviews','factoredcores','factoredhandover','factoredrelays','factoredintervals','factoredscope','factoredcomparisons','factoredprograms','factoredclauses','factoredsuffixes','factoredinquiries','factoredrestorations','factoredconduits','factoredportability','factoredprecautions','factoredwarrants','factoreddials','factorednested','factoredeffort','factoredobligations','factoredbackcast','factoredpostconditions','factoredpriorcosts','factoredrepricing','factoredredirection','factoredperformers','factoredstrokes','factoredexpenses','factoredreentry','factoredhandoffs','factoredprerequisites','factoredtraversals','factoreddesignation','factoredconfigurations','factoreddetours','factoredreentries','factoredresumption','factoredtrackedroles','factoredacquisitions','factoredtotalcost','factoredreceivers','factoredpricedorders','factoredbackwardsupply','factoredcontinuedsupply','factoredregistersupply','factoredallchannels','factoreddetailcuts','factoredhandoverchecks','factoredtesttimes','factoredrefocus','factoredsurvivors','factoredholdchange','factoredfacetests','factoredscaffold','factoredfieldtests','factoredtrendtests','factoredcrossmotions','factoredregistertests','factoredocclusiontests','factoredpushsupports','factoredlastconditions','factoredresidualtests','factoredactionlessons','factoredtestedlessons','factoredtargetclasses','factoredcontingent','factoredconditionaltests','factoredobservedbranches','factoredpeereffects','factoredobjectvotes','factoredbranchchoices','factoredmeanings','factoredretestmeaning','factoredcontents','factoredsparseinputs','factoredwidescope','factoredrivalgoals','factoredfunctioninquiry','factoredturninquiry','factoredpossibleends','factoreddeferreduses','factoredpossibleuses','factoredfuturechoice','factoredaccesschanges','factoredcontinuations','factoredstaticcontrols','factoredvariablecontrols'];
if(new Set(checkpoints).size!==checkpoints.length)throw Error('Ambiguous checkpoint name');
// Extend a checkpoint by capabilities instead of assigning a fresh
// position in the historical ladder. All fitted inputs stay unchanged.
const overlays={
  factoredrebindonly:['factoredvariablecontrols',{fixedResponses:true}],
  factoredrevisiononly:['factoredvariablecontrols',{fixedRoles:true}],
  factoredadaptive:['factoredselfaudit',{variableControls:true,forgetCoverage:true}],
  factoredexpanded:['factoredadaptive',{expand:true}],
  factoredrolesets:['factoredexpanded',{offerTargets:true,prospectiveFields:true}],
  factoredjourneys:['factoredrolesets',{journeys:true}],
  factoredsamples:['factoredjourneys',{sampleLaws:true}],
  factoredvectors:['factoredsamples',{vectorLaws:true}],
  factoredmarginals:['factoredvectors',{networkLaws:true}],
  factoredaccesslaws:['factoredmarginals',{visitLaws:true}],
  factoredrounds:['factoredaccesslaws',{roundLaws:true}],
  factoredstocklaws:['factoredrounds',{stockLaws:true}],
  factoredcontactlaws:['factoredstocklaws',{contactLaws:true}],
  factoredsurveys:['factoredcontactlaws',{surveyLaws:true}],
  factoredwitnessed:['factoredsurveys',{scopedOffers:true}],
  factoredlayerlaws:['factoredwitnessed',{layerLaws:true}],
  factoredlicensed:['factoredlayerlaws',{licenseAccess:true}],
  factoreddrifts:['factoredlicensed',{phaseLaws:true}],
  factoredbalances:['factoreddrifts',{capacityLaws:true}],
  factoredprecursors:['factoredbalances',{eventLaws:true}],
  factoredreservations:['factoredprecursors',{reservationLaws:true}],
  factoredpulses:['factoredreservations',{pulseLaws:true}],
  factoredlikeness:['factoredpulses',{materialAnalogies:true}],
  factoredorderedanalogies:['factoredlikeness',{analogyOrder:true}],
  factoredsignaltests:['factoredorderedanalogies',{signalTests:true}],
  factoredenclosures:['factoredsignaltests',{enclosureLaws:true}],
  factoredobservations:['factoredenclosures',{observeStages:true}],
  factoredextrapolations:['factoredobservations',{roleTests:true}],
  factoredcopycredits:['factoredextrapolations',{distinctCopies:true}],
  factoredretainedcredits:['factoredcopycredits',{retainedCredits:true}],
  factoredliveconnections:['factoredretainedcredits',{revisitRules:true}],
  factoredsampling:['factoredliveconnections',{curveTest:true}],
  factoredpairedroutes:['factoredsampling',{compareRoutes:true}],
  factoredoperatorvisits:['factoredpairedroutes',{operatorVisits:true}],
  factoredeffortnet:['factoredoperatorvisits',{distributedContacts:true}],
  factoredframecomparisons:['factoredeffortnet',{frameComparisons:true}],
  factoredlatticeviews:['factoredframecomparisons',{latticeViews:true}],
  factoredconsumers:['factoredlatticeviews',{consumerTests:true}],
  factoredneedstudy:['factoredconsumers',{studyNeeds:true}],
  factoredneedchoice:['factoredneedstudy',{useNeeds:true}],
  factoredvisibleprofiles:['factoredneedchoice',{visibleProfiles:true}],
  factoredserviceconditions:['factoredvisibleprofiles',{serviceTests:true}],
  factoredepisodetests:['factoredserviceconditions',{episodeTests:true}],
  factoredtimeconditions:['factoredepisodetests',{timeTests:true}],
  factoredscopedprograms:['factoredtimeconditions',{scopedPrograms:true}],
  factoredsequencetrials:['factoredscopedprograms',{sequenceTrials:true}],
  factoredmobilitytrials:['factoredsequencetrials',{mobilityTrials:true}],
  factoredtapetrials:['factoredmobilitytrials',{tapeTests:true}],
  factoredtabletrials:['factoredtapetrials',{tableTrials:true}],
  factoredcoupledchecks:['factoredtabletrials',{coupledChecks:true}],
  factoredreturnchecks:['factoredcoupledchecks',{returnChecks:true}],
  factoredunitchecks:['factoredcoupledchecks',{unitChecks:true}],
  factoredpartialunits:['factoredunitchecks',{partialUnits:true}],
  factoredpossibilities:['factoredpartialunits',{possibilities:true}],
  factoredconditionalworlds:['factoredpossibilities',{conditionalWorlds:true}],
  factoredsupportplans:['factoredpossibilities',{supportPlans:true}],
  factoredobligationtours:['factoredpossibilities',{obligationTours:true}],
  factoredchoicecontrol:['factoredpossibilities',{responseLearning:true}],
  factoredchoiceprior:['factoredchoicecontrol',{responsePrior:true}],
  factoredchoicegrowth:['factoredchoicecontrol',{responseDynamic:true}],
  factoredchoiceboth:['factoredchoiceprior',{responseDynamic:true}],
  factoredterminalgrowth:['factoredpossibilities',{terminalGrowth:true}],
  factoredterminalboth:['factoredterminalgrowth',{responsePrior:true}],
  factoredmeaninglocal:['factoredpossibilities',{meaningBranches:true}],
  factoredmeaningbranches:['factoredmeaninglocal',{meaningPrior:true}],
  factoredmeaningfrozen:['factoredmeaningbranches',{meaningFrozen:true}],
  factoredlocations:['factoredpossibilities',{addressSpace:true}],
  factoredfunctionalroles:['factoredmeaningbranches',{functionalRoles:true}],
  factoredfunctionalorder:['factoredfunctionalroles',{functionalOrder:true}],
  factoredfunctionalprior:['factoredfunctionalorder',{meaningFrozen:true}],
  factoredfunctionallive:['factoredfunctionalorder',{meaningPrior:false}],
  factoredfunctionalunion:['factoredfunctionalorder',{responseLearning:true,responsePrior:true}],
  factoredrolecomparison:['factoredfunctionallive',{roleComparison:true,responsePrior:true,responseLearning:true,terminalGrowth:true}],
  factoredactiontransport:['factoredchoiceprior',{actionTransport:true}],
  factoredeffectcontrast:['factoredactiontransport',{effectContrast:true}],
  factoredsuccessgrammar:['factoredchoiceprior',{successGrammar:true,meaningBranches:true,functionalRoles:true}],
  factoredcontactintent:['factoredchoiceprior',{contactIntent:true}],
  factoredguardedsuccess:['factoredsuccessgrammar',{guardedRecall:true}],
  factoredconditionalarrival:['factoredcontactintent',{conditionalArrival:true}],
  factoredarrivalopportunity:['factoredconditionalarrival',{arrivalOpportunity:true}],
  factoredreservedarrival:['factoredarrivalopportunity',{reserveArrival:true}],
  factoredmeasuredroute:['factoredreservedarrival',{measureRoute:true}],
  factoredsharedroute:['factoredmeasuredroute',{learnRoute:true}],
  factoredroutineescape:['factoredchoiceprior',{routineEscape:true}],
  factoredsweepescape:['factoredroutineescape',{sweepEscape:true}],
  factoredrelativeedits:['factoredchoiceprior',{relativeEdits:true}],
  factoredprojectedchoice:['factoredchoiceprior',{projectedChoice:true}],
  factoredobservedcontact:['factoredcontactintent',{measureRoute:true}],
  factoredlearnedcontact:['factoredobservedcontact',{learnRoute:true}],
  factoredcontactexperiments:['factoredchoiceprior',{contactExperiments:true}],
  factoreddeferredquestions:['factoredcontactexperiments',{deferredQuestions:true}],
  factoredsurfaceinquiry:['factoreddeferredquestions',{surfaceInquiry:true}],
  factoredextendsupport:['factoredsurfaceinquiry',{extendSupport:true}],
  factoredimaginesurface:['factoredextendsupport',{imagineSurface:true}],
  factoredearnedroute:['factoredimaginesurface',{earnedRoute:true}],
  factoredroutedetours:['factoredearnedroute',{routeDetours:true}],
  factoredroutepermission:['factoredroutedetours',{routePermission:true}],
  factoredsemanticsearch:['factoredchoiceprior',{semanticSearch:true}],
  factoredoffsetcompass:['factoredchoiceprior',{offsetCompass:true}],
  factoredpreferencerecall:['factoredchoiceprior',{preferenceRecall:true}],
  factoredcenteredrecall:['factoredpreferencerecall',{centeredRecall:true}],
  factoredrolecontrols:['factoredchoiceprior',{functionInquiry:true}],
  factoredjointcontrols:['factoredrolecontrols',{sparseInputs:true,turnInquiry:true}],
  factoredpairedcontrols:['factoredchoiceprior',{pairedControls:true}],
  factoredreboundroles:['factoredchoiceprior',{roleTransfer:true}],
  factoredprobingroles:['factoredchoiceprior',{roleInquiry:true}],
  factoreddiscoverroles:['factoredreboundroles',{roleInquiry:true}],
  factoredprojectedtransfer:['factoredchoiceprior',{projectedTransfer:true}],
  factoredprojectedinquiry:['factoredchoiceprior',{projectedInquiry:true}],
  factoredprojectedroles:['factoredprojectedtransfer',{projectedInquiry:true}],
  factoredjointprojection:['factoredjointcontrols',{projectedTransfer:true,projectedInquiry:true}],
  factoredguardedinputs:['factoredjointcontrols',{planGuard:true}],
  factoredmaskdestination:['factoredchoiceprior',{maskDestination:true}],
  factoredinfervacancy:['factoredchoiceprior',{inferVacancy:true}],
  factoredrecoverdestination:['factoredmaskdestination',{inferVacancy:true}],
  factoredfixedactivation:['factoredchoiceprior',{fixedActivation:true}],
  factoredsilentactivation:['factoredfixedactivation',{maskActivation:true}],
  factoredrelativeactivation:['factoredchoiceprior',{reviseActivation:true}],
  factoredinducedactivation:['factoredsilentactivation',{reviseActivation:true}],
  factoredadaptactivation:['factoredfixedactivation',{reviseActivation:true}],
  factoredtestactivation:['factoredchoiceprior',{testActivation:true}],
  factoredstudyactivation:['factoredrelativeactivation',{testActivation:true}],
  factoredactiveinduction:['factoredinducedactivation',{testActivation:true}],
  factoredreturnactivation:['factoredstudyactivation',{returnActivation:true}],
  factoredreturninduction:['factoredactiveinduction',{returnActivation:true}],
  factoredcircuitactivation:['factoredreturnactivation',{circuitActivation:true}],
  factoredpairedactivation:['factoredcircuitactivation',{pairedActivation:true}],
  factoredopenfrontier:['factoredchoiceprior',{frontierInquiry:true}],
  factoredsilentfrontier:['factoredopenfrontier',{frontierPassive:true}],
  factoredfixedfrontier:['factoredopenfrontier',{frontierOrder:true}],
  factoredverifiedactivation:['factoredrelativeactivation',{verifyActivation:true}],
  factoredverifiedlocal:['factoredadaptactivation',{verifyActivation:true}],
  factoredprefixlocal:['factoredverifiedlocal',{prefixActivation:true}],
  factoredprefixactivation:['factoredverifiedactivation',{prefixActivation:true}],
  factoredcontingentinduction:['factoredinducedactivation',{contingentActivation:true}],
  factoredcontingentactivation:['factoredrelativeactivation',{contingentActivation:true}],
  factoredsignalarchive:['factoredprefixlocal',{archiveActivation:true}],
  factoredarchivedactivation:['factoredprefixactivation',{archiveActivation:true}],
  factoredcomparativeprior:['factoredchoiceprior',{pairedPrior:true}],
  factoredcomparativelive:['factoredchoiceprior',{pairedLive:true}],
  factoredcomparativeboth:['factoredcomparativeprior',{pairedLive:true}],
  factoredmovingframe:['factoredchoiceprior',{motionView:true}],
  factoredstaticmask:['factoredchoiceprior',{hideActor:true}],
  factoredactiverestoration:['factoredmovingframe',{hideActor:true}],
  factoredarchivedcontingency:['factoredarchivedactivation',{contingentActivation:true}],
  factoredpreservedinduction:['factoredinducedactivation',{archiveActivation:true,verifyActivation:true,prefixActivation:true,contingentActivation:true}],
  factoredinquiredframe:['factoredarchivedcontingency',{motionView:true,inferVacancy:true,testActivation:true}],
  factoredlearnedframe:['factoredmovingframe',{recurrentRole:true}],
  factoredrepeatedrestoration:['factoredlearnedframe',{hideActor:true}],
  factoredanchoredcontrols:['factoredjointcontrols',{operationEvidence:true,sparseInputs:false}],
  factoredreceiverpaths:['factoredchoiceprior',{receiverPaths:true}],
  factoredreceiverquestions:['factoredreceiverpaths',{receiverQuestions:true}],
  factoredreceiverrestoration:['factoredreceiverquestions',{hideActor:true}],
  factoredreceivercommitment:['factoredreceiverquestions',{receiverCommitment:true}],
  factoredcommittedrestoration:['factoredreceivercommitment',{hideActor:true}],
  factoredreceiverparts:['factoredreceivercommitment',{receiverParts:true}],
  factoredpartsrestoration:['factoredreceiverparts',{hideActor:true}],
  factoredawareframes:['factoredreceiverparts',{motionView:true,recurrentRole:true,inferVacancy:true,archiveActivation:true,reviseActivation:true,verifyActivation:true,prefixActivation:true}],
  factoredprojectedeffect:['factoredchoiceprior',{effectInquiry:true}],
  factoredrevisedeffect:['factoredprojectedeffect',{effectRevision:true}],
  factoredinvestigatedeffect:['factoredrevisedeffect',{effectTests:true}],
  factoredstalledeffect:['factoredinvestigatedeffect',{effectStuck:true}],
  factoredrelativeeffects:['factoredawareframes',{effectInquiry:true,effectRevision:true,effectTests:true}],
  factoredchannelrecourse:['factoredinvestigatedeffect',{effectChannels:true}],
  factoredchangingoperations:['factoredrelativeeffects',{effectChannels:true}],
  factoredmovinggoals:['factoredlearnedframe',{movingGoals:true}],
  factoredquestiongoals:['factoredmovinggoals',{questionSites:true}],
  factoredcompetinggoals:['factoredquestiongoals',{hideActor:true}],
  factoredadditionalgoals:['factoredmovinggoals',{hideActor:true}],
  factoredmixedgoals:['factoredrelativeeffects',{movingGoals:true,questionSites:true}],
  factoredheldarrival:['factoredchoiceprior',{hideArrival:true}],
  factoredpreparedvisits:['factoredchoiceprior',{preparedVisits:true}],
  factoredrebuiltarrival:['factoredpreparedvisits',{hideArrival:true}],
  factoredisolatedarrival:['factoredrebuiltarrival',{isolateVisits:true}],
  factoredrelationalrecourse:['factoredprojectedeffect',{approachChoice:true}],
  factoredstalledrecourse:['factoredrelationalrecourse',{stalledApproach:true}],
  factoredcontinuityvisits:['factoredpreparedvisits',{inferSurface:true}],
  factoredcontinuityarrival:['factoredrebuiltarrival',{inferSurface:true}],
  factoredpossiblearrival:['factoredcontinuityarrival',{unrestrictedSurface:true}],
  factoredlocalcontinuity:['factoredcontinuityarrival',{isolateVisits:true}],
  factoredshiftedarrival:['factoredrebuiltarrival',{sharedMotion:true}],
  factoredcombinedarrival:['factoredcontinuityarrival',{sharedMotion:true}],
  factoredcombinedvisits:['factoredcontinuityvisits',{sharedMotion:true}],
  factoredscopedarrival:['factoredcombinedarrival',{reviseScope:true}],
  factoredquestionedarrival:['factoredscopedarrival',{askScope:true}],
  factoredquestionedvisits:['factoredcombinedvisits',{reviseScope:true,askScope:true}],
  factoredisolatedcombined:['factoredcombinedarrival',{isolateVisits:true}],
  factoredrecalledarrival:['factoredquestionedarrival',{recalledSites:true}],
  factoredattestedarrival:['factoredrecalledarrival',{directRecall:true}],
  factoredrecalledvisits:['factoredquestionedvisits',{recalledSites:true}],
  factoredaffordablearrival:['factoredrecalledarrival',{tripOrder:true}],
  factoredorderedarrival:['factoredaffordablearrival',{compareOrder:true}],
  factoredorderedvisits:['factoredrecalledvisits',{tripOrder:true,compareOrder:true}],
  factoredearlierarrival:['factoredorderedarrival',{contrastProgress:true}],
  factoredearliervisits:['factoredorderedvisits',{contrastProgress:true}],
  factoredinspectedarrival:['factoredearlierarrival',{inspectVisits:true}],
  factoredguardedarrival:['factoredearlierarrival',{guardCondition:true}],
  factoredguardedvisits:['factoredearliervisits',{guardCondition:true}],
  factoredinspectedguard:['factoredguardedarrival',{inspectVisits:true}],
  factoredsustainedarrival:['factoredguardedarrival',{carryVisit:true}],
  factoredsustainedvisits:['factoredguardedvisits',{carryVisit:true}],
  factoredlastingarrival:['factoredearlierarrival',{carryVisit:true}],
  factoredlastingvisits:['factoredearliervisits',{carryVisit:true}],
  factoredinspectedsustain:['factoredsustainedarrival',{inspectVisits:true}],
  factoredsourcecontext:['factoredchoiceprior',{meaningBranches:true,functionalRoles:true,meaningPrior:true}],
  factoredweighedcontext:['factoredsourcecontext',{contextLenses:true}],
  factoredpooledcontext:['factoredweighedcontext',{equalContext:true}],
  factoredlocalcontext:['factoredweighedcontext',{meaningPrior:false}],
  factoredwatchcontext:['factoredweighedcontext',{contextTrials:true}],
  factoredrevisecontext:['factoredwatchcontext',{applyContext:true}],
  factoredreviewsearch:['factoredsemanticsearch',{reviewCourse:true}],
  factoredreviewbranches:['factoredmeaningbranches',{reviewCourse:true}],
  factoredreviewcontext:['factoredrevisecontext',{reviewCourse:true}],
  factoredearlysearch:['factoredreviewsearch',{earlyReview:true}],
  factoredreviewdestination:['factoredreviewsearch',{maskDestination:true}],
  factoredreviewarrival:['factoredreviewsearch',{hideArrival:true}],
  factoredreviewactivation:['factoredsilentactivation',{reviewCourse:true,semanticSearch:true}],
  factoredfunctioncontacts:['factoredreceiverparts',{reviewCourse:true,functionContacts:true}],
  factoredfunctiondestination:['factoredfunctioncontacts',{maskDestination:true}],
  factoredfunctionactivation:['factoredfunctioncontacts',{fixedActivation:true,maskActivation:true}],
  factoredfunctionarrival:['factoredfunctioncontacts',{hideArrival:true}],
  factoredearlycontacts:['factoredfunctioncontacts',{earlyReview:true}],
  factoredexamineapproach:['factoredfunctiondestination',{examineApproach:true}],
  factoredpreservecontact:['factoredfunctioncontacts',{rememberExperiment:true}],
  factoredpreservedestination:['factoredpreservecontact',{maskDestination:true}],
  factoredpreserveactivation:['factoredpreservecontact',{fixedActivation:true,maskActivation:true}],
  factoredpreservearrival:['factoredpreservecontact',{hideArrival:true}],
  factoredproberequirement:['factoredchoiceprior',{discoverPreconditions:true}],
  factoredapplyrequirement:['factoredchoiceprior',{composePreconditions:true}],
  factoredworldrequirement:['factoredproberequirement',{composePreconditions:true}],
  factoredseekcapability:['factoredworldrequirement',{seekCapability:true}],
  factorednewcapability:['factoredworldrequirement',{acquireCapability:true}],
  factoredacquirecapability:['factoredseekcapability',{acquireCapability:true}],
  factoredreuseconditions:['factoredworldrequirement',{reuseCompletion:true}],
  factoredreusecapability:['factoredacquirecapability',{reuseCompletion:true}],
  factoredcontextretry:['factoredreusecapability',{reopenContext:true}],
  factoredrelationalmeans:['factoredreusecapability',{imagineMeans:true}],
  factoredcalibratedsource:['factoredreusecapability',{checkCalibration:true}],
  factoredcalibratedmeans:['factoredrelationalmeans',{checkCalibration:true}],
  factoredconsistentmeans:['factoredrelationalmeans',{checkPersistence:true}],
  factoredconsistentorigin:['factoredcalibratedmeans',{checkPersistence:true}],
  factoredconsistentsource:['factoredreusecapability',{checkPersistence:true}],
  factoreddelayedretry:['factoredcontextretry',{avoidRepeat:true}],
  factoredpersistentmeans:['factoredrelationalmeans',{checkHistory:true}],
  factoredpersistentsource:['factoredreusecapability',{checkHistory:true}],
  factoredrecordperiods:['factoredpersistentmeans',{trackPeriods:true,testPeers:true}],
  factoredsingleperiod:['factoredpersistentmeans',{trackPeriods:true,composePeriods:true,inferMaterial:true}],
  factoredcomposeperiods:['factoredrecordperiods',{composePeriods:true}],
  factoredconditionalperiods:['factoredcomposeperiods',{inferMaterial:true}],
  factoredfactorperiods:['factoredconditionalperiods',{keepMembership:true}],
  factoredneutralperiods:['factoredcomposeperiods',{keepMembership:true}],
  factoredscopedperiods:['factoredfactorperiods',{scopeBlocks:true}],
  factoredlocalperiods:['factoredneutralperiods',{scopeBlocks:true}],
  factoredjointperiods:['factoredconditionalperiods',{scopeBlocks:true}],
  factoredparticipanttrial:['factoredscopedperiods',{participantTrial:true}],
  factoredinstrumentsalone:['factoredparticipanttrial',{projectSupport:true}],
  factoredprojectparticipant:['factoredinstrumentsalone',{usePartner:true}],
  factoredprojectrelations:['factoredinstrumentsalone',{joinTransfers:true}],
  factoredprojectboth:['factoredprojectparticipant',{joinTransfers:true}],
  factoredsurveyafterlearning:['factoredprojectboth',{resurvey:true}],
  factoredforgetarrival:['factoredprojectboth',{forgetVisit:true}],
  factoredsurveyforgetting:['factoredforgetarrival',{resurvey:true}],
  factoredinspectdomains:['factoredsurveyafterlearning',{rememberDomain:true}],
  factoredextendeddomains:['factoredinspectdomains',{adaptDomain:true}],
  factoredjointoutcomes:['factoredextendeddomains',{jointEffects:true}],
  factoredcombinedonly:['factoredinspectdomains',{jointEffects:true}],
  factoredreconsiderform:['factoredjointoutcomes',{reviseAppearance:true}],
  factoredpursueopportunities:['factoredreconsiderform',{renewMeans:true}],
  factoredsharedvisits:['factoredpursueopportunities',{shareArrivals:true}],
  factoredgroupedparticipants:['factoredpursueopportunities',{groupSubjects:true}],
  factoreddistinctparticipants:['factoredsharedvisits',{groupSubjects:true}],
  factoredremembercontrols:['factoreddistinctparticipants',{knownControls:true}],
  factoredvariablepartners:['factoredremembercontrols',{variablePartners:true}],
  factoredtestopportunities:['factoredvariablepartners',{moreQuestions:true}],
  factoredconditionalinstrument:['factoredtestopportunities',{compareContacts:true}],
  factoredcontactalternatives:['factoredconditionalinstrument',{discriminateAxes:true}],
  factoredaligntests:['factoredcontactalternatives',{alignHoles:true}],
  factoredverifyalignment:['factoredaligntests',{testAlignment:true}],
  factoredfixedsupport:['factoredverifyalignment',{placeSupport:true,includeOverlay:true,preserveActor:true}],
  factoredsurfacealone:['factoredverifyalignment',{placeSupport:true,testPositions:true,preserveActor:true}],
  factoredfullvisibility:['factoredverifyalignment',{placeSupport:true,testPositions:true,includeOverlay:true}],
  factoredmovableconditions:['factoredfullvisibility',{preserveActor:true}],
  factoredcreditmatch:['factoredmovableconditions',{recallCredit:true,applyCredit:true}],
  factoredcreditagreement:['factoredcreditmatch',{checkContribution:true}],
  factoredargumentstudy:['factoredcreditagreement',{argumentStudy:true}],
  factoredbindarguments:['factoredargumentstudy',{applyArguments:true}],
  factoredexpandarguments:['factoredbindarguments',{expandArguments:true}],
  factoredlinkarguments:['factoredexpandarguments',{linkArguments:true}],
  factoredrankarguments:['factoredbindarguments',{onlyRepresentatives:true}],
  factorednewarguments:['factoredbindarguments',{onlyExtensions:true}],
  factoredpurposestudy:['factoredcreditagreement',{purposeStudy:true}],
  factoredapplypurpose:['factoredpurposestudy',{applyPurpose:true}],
  factoredextendpurpose:['factoredapplypurpose',{unrestrictedPurpose:true}],
  factoredinventpurpose:['factoredapplypurpose',{bootstrapPurpose:true}],
  factoredinferpurpose:['factoredextendpurpose',{bootstrapPurpose:true}],
  factoredwidepurpose:['factoredapplypurpose',{widePurpose:true}],
  factoredprojectpurpose:['factoredwidepurpose',{projectPurpose:true}],
  factoredmarkpurpose:['factoredwidepurpose',{markerPurpose:true}],
  factoredfollowpurpose:['factoredwidepurpose',{unrestrictedPurpose:true}],
  factoredreadpurpose:['factoredpurposestudy',{widePurpose:true}]
};
export const checkpointNames=Object.freeze([...checkpoints,'factoredselfaudit','factoredreadability',...Object.keys(overlays)]);
export function edition(name){
  if(Object.hasOwn(overlays,name)){
    const [base,fields]=overlays[name];
    return {...edition(base),...fields};
  }
  if(name==='factoredreadability')return {...edition('factoredselfaudit'),readability:true};
  if(name==='factoredselfaudit')return {...edition('factoredaccesschanges'),selfAudit:true};
  const at=checkpoints.indexOf(name);
  return {shared:at>=0,spatial:at>=0,purpose:at>=1,precedence:at>=2,probe:at>=3,delivery:at>=4,reference:at>=5,rewrite:at>=6,initiative:at>=7,transactions:at>=8,recurrence:at>=9,registration:at>=10,analogy:at>=11,invariant:at>=12,repair:at>=13,chains:at>=14,motion:at>=15,conforms:at>=16,composition:at>=17,timed:at>=18,survey:at>=19,cases:at>=20,interpret:at>=21,correspond:at>=22,contacts:at>=23,discrimination:at>=24,regular:at>=25,completion:at>=26,calibrated:at>=27,orientGoals:at>=28,permutations:at>=29,centres:at>=30,context:at>=31,revision:at>=32,association:at>=33,coupled:at>=34,entries:at>=35,pursuit:at>=36,conditions:at>=37,tracking:at>=38,capacity:at>=39,remap:at>=40,itinerary:at>=41,balance:at>=42,controls:at>=43,glyphs:at>=44,exemplar:at>=45,access:at>=46,exactSides:at>=47,inferences:at>=48,syntax:at>=49,relative:at>=50,indication:at>=51,field:at>=52,compass:at>=53,lexicon:at>=54,reveal:at>=55,grammar:at>=56,inscription:at>=57,morphology:at>=58,experiments:at>=59,attribution:at>=60,covariation:at>=61,readiness:at>=62,material:at>=63,interchange:at>=64,address:at>=65,relabel:at>=66,commands:at>=67,settings:at>=68,aliases:at>=69,witnesses:at>=70,polysemy:at>=71,lattice:at>=72,crossing:at>=73,registers:at>=74,contracts:at>=75,exclusions:at>=76,versions:at>=77,windows:at>=78,safeViews:at>=79,cores:at>=80,handover:at>=81,relays:at>=82,intervals:at>=83,scopeInquiry:at>=84,comparisons:at>=85,programTests:at>=86,componentTests:at>=87,residualTests:at>=88,inquiryTests:at>=89,returnTests:at>=90,relayTrials:at>=91,transferTests:at>=92,warrantTests:at>=93,directedEvidence:at>=94,calendarTests:at>=95,nestTests:at>=96,liftTests:at>=97,scopeTests:at>=98,prescribedTests:at>=99,jointTests:at>=100,pairCosts:at>=101,reuseCosts:at>=102,exchangeTests:at>=103,performerTests:at>=104,strokeTests:at>=105,financeTests:at>=106,reentryTests:at>=107,intervalTests:at>=108,supportTests:at>=109,traversalTests:at>=110,channelTests:at>=111,configurationTests:at>=112,detourTests:at>=113,uncoverTests:at>=114,resumeTests:at>=115,correspondenceTests:at>=116,acquisitionTests:at>=117,scheduleTests:at>=118,receiverTests:at>=119,reserveTests:at>=120,reverseTests:at>=121,continuityTests:at>=122,registrationTests:at>=123,sharedChannelTests:at>=124,detailTests:at>=125,handoverTests:at>=126,checkpointTests:at>=127,focusTests:at>=128,attritionTests:at>=129,stationTests:at>=130,faceTests:at>=131,scaffolds:at>=132,fieldTests:at>=133,trendTests:at>=134,crossingTests:at>=135,registerTests:at>=136,occlusionTests:at>=137,backwardPush:at>=138,suffixTests:at>=139,correctionTests:at>=140,actionLessons:at>=141&&at<=142,responseTests:at===142,targetClasses:at===143,contingent:at>=144,conditionalTests:at===145,branchAccess:at===146,peerEffects:at===147,priorityVotes:at===148,branchChoices:at===149,meanings:at>=150,testMeanings:at>=151,trackContents:at>=152,sparseInputs:at===153,scopeRevision:at>=154,rivalGoals:at>=155,functionInquiry:at===156||at===157,turnInquiry:at===157,possibleEnds:at===158,deferredUses:at===159,possibleUses:at===160,futureChoice:at===161,accessChanges:at===162,continuationTests:name==='factoredcontinuations',variableControls:at===164||at===165,staticControls:at===164};
}

// Use exact captures in the parent and in the student. A name and an
// unrelated removal can both contain the spelling of another switch.
export const switches=`
  parts forms materials marks bare walk blend joint exchange
  redirect depletion caution axes reliability exposure priors revision support
  consensus order contrast recall witness experiments locality selection practice
  delivery receiver recipient allocation constraints binding reference substitution timing
  preview confirmation cycle rivals rewrite chronology necessity pairing vote
  guard experience stability initiative opportunity origin reception revisionrole transactions
  retrace neighbour recode consistent projection recurrence streak passive reaction
  momentum tendency registration protection counterpart conditioning pairedprobe layout precise
  learnt ink repair isolate renewal partners linkshape flatten chaincare
  combine unweighted tiebreak mobility motionhistory impact changed choice trim influence
  accord amount margin variants property law drift comparison
  structure novel transport guide course retain rim width estimate
  rhythm phaseproof independent actor reserve urgency gating clocks
  survey rebuild seek aperture interval supportshape functional unlocated preferaction
  cases judges exemplars counterparts conjunction ordering literals cardinality prudence decision
  examples enclosure persist neighborhoods inherit vocabulary coupling spread linkage split
  assignment closure interior bridges tautology
  contacts relativeunit contactchoice contextterms shapeterms corroboration
  discrimination correctedchoice peers taskmatch
  regularity period reflections subgroup outliers carry preserve autonomy reservation
  completion equations gaps quantities rate perimeter orbit synthesis composition inverse reciprocity turns mapping factor operators credence sharing appraisal
  goals orientation consilience rings orientchoice
  permutations redistribute arrange opposite intersection distribution discovercontrols pooling ordinal maximal
  centred commands tangible familiarity
  contingencies contexts tracking aliases contextplan roleprobe information
  resimulation deferral attainment lateness
  association equivalence reciprocal suspension
  dependent motionprior carrymotion resizemotion groundmotion remoteaccess deadends motionbound
  entries propagation transfermotion
  pursuit trackcredit trackestimate trackproof trackweight
  preconditions coverrule conversion reassign bypass clearing segments identity tally rollover multiplicity returns rebind planvote itinerary confidencepath visitall ray product balance portagreement marginals controls controlmemory controlrank glyphs prefixes antecedents lettertransfer formtransfer glyphorbit interruption exemplar filmevidence access linkedaccess accesscontrol accessbudget
  probevalue counterlimit network signalrecall signalagreement flow jointtasks discriminants regional coincident relay landing vacated directcontest oriented singleimage fragments layerprediction obligations framecontest recoverycontest sustain recompose
  occluded exposed parallelsource interlock opposition markedsites jointrefusal approach indication diagnosis assignmentorder transportcut relayexchange contributions coverorder calibration field settle retention seamspace driftclock crossing releaseforce fieldrecall compass lexicon fixedpigment wholeglyph glyphfilm prefixmemory
  partialfigures sightmemory exposureplan disambiguation blankevidence wordbreaks unitcue
  diagraminput diagramrecall diagramplan diagraminverse diagramanchor diagramobstruction profilelaw profileagreement rivalmeanings jointobservations experimentvote individualeffects visualfactors discrimrank
  printedrules jointproducts splitrules joinrules chainrules moveledger roleexchange rolelinks signcontext revisionprobe commandshift settinglinks settingmemory settingplan settingbatch settingroles settingcover settingaliases sharedtrials aliascontext gridframes latticebuild depthindex scalesearch primaryframes secondaryframes crossingplan phaseaxes phaseconstraint extendedcontacts pairedsites arrivalattribute attributeaim registerplan registermemory programreuse otherturns terrainloss forecastcost tileorigin departureorigin framedcounts pathexclusions revisionhistory activewindows viewmargin localcores transferstance custodians intervalproof scopeprobe pairedcauses programproof componentproof suffixproof depthstudy querytree inquiryproof returnproof conduitproof scopepriors warrantproof risksupport cycleproof nestproof preparationcost jointdemand fixedinputs finalrequirements dualestimate recompute vacancies performerproof orderproof availablebalance readagain horizonrisk supportrecheck crosslayer pathtarget conditionedrevision afterdetour uncovered suspended rolegrounding independentdelivery wholeorder aperturegroup futurestock supplybounds repriceorder reregister commonprobe observationlink indirectorder rivaldetail reactiontime datetests focustests residualtests stationtests facetrials omitprops fieldcontrasts trendtrials crosstrials registertrials occludedparts backwardcontacts prefixcredits additionalinputs learnedinputs testedinputs classlessons replyplans antecedenttests pointbranches peerlessons orderlessons localorders imageorders previousorders routevotes localdirections inputmeaning localmeaning priormeaning contradictedinputs inputrestart movingset coverageinputs broadscope singlegoal functionquestion motionpose inquiryguard turnquestion goalgrammar delayedends futureuses projectiontrial accesscontrast continuationtrials adaptivegroups selfaudit readability readhistory dynamicfields rolebinding preflight journeys samples vectors compoundlimits accesslaws rounds stocklaws contactlaws surveys witnessed layerlaws licensed drifts balances precursors reservations pulses likeness orderedanalogies signaltests enclosures diagnosticcounts extrapolations reversals copycredits creditexport retainedcredits priorevidence directionalexit liveconnections sampling pairedroutes pairchoice operatorvisits effortnet framecomparisons latticeviews consumers needstudy needchoice confirmations visibleprofiles serviceconditions episodetests timeconditions scopedprograms sequencetrials mobilitytrials tapetrials tabletrials coupledchecks returnchecks unitchecks partialunits possibilities conditionalworlds supportplans obligationtours responselearning responseprior responsedynamic terminalgrowth meaningbranches meaningprior meaningfrozen addressspace functionalroles functionalorder rolecomparison actiontransport effectcontrast successgrammar contactintent guardedrecall conditionalarrival arrivalopportunity reservearrival measureroute learnroute routineescape sweepescape relativeedits projectedchoice contactexperiments deferredquestions surfaceinquiry extendsupport imaginesurface earnedroute routedetours routepermission semanticsearch offsetcompass preferencerecall centeredrecall pairedcontrols roletransfer roleinquiry projectedtransfer projectedinquiry planguard maskdestination infervacancy fixedactivation maskactivation reviseactivation testactivation returnactivation circuitactivation pairedactivation frontierinquiry frontierpassive frontierorder verifyactivation prefixactivation contingentactivation archiveactivation pairedprior pairedlive motionview hideactor recurrentrole operationevidence receiverpaths receiverquestions receivercommitment receiverparts effectinquiry effectrevision effecttests effectstuck effectchannels movinggoals questionsites preparedvisits hidearrival isolatevisits approachchoice stalledapproach infersurface unrestrictedsurface sharedmotion revisescope askscope recalledsites directrecall triporder compareorder contrastprogress inspectvisits guardcondition carryvisit contextlenses equalcontext contexttrials applycontext reviewcourse earlyreview functioncontacts examineapproach rememberexperiment discoverpreconditions composepreconditions seekcapability acquirecapability reusecompletion reopencontext imaginemeans checkcalibration checkpersistence avoidrepeat checkhistory trackperiods testpeers composeperiods infermaterial keepmembership scopeblocks participanttrial projectsupport usepartner jointransfers resurvey forgetvisit rememberdomain adaptdomain jointeffects reviseappearance renewmeans sharearrivals groupsubjects knowncontrols variablepartners morequestions comparecontacts discriminateaxes alignholes testalignment placesupport includeoverlay testpositions preserveactor recallcredit applycredit checkcontribution argumentstudy applyarguments expandarguments linkarguments onlyrepresentatives onlyextensions purposestudy applypurpose unrestrictedpurpose bootstrappurpose widepurpose projectpurpose markerpurpose
`.trim().split(/\s+/);
if(new Set(switches).size!==switches.length||new Set(checkpointNames).size!==checkpointNames.length)
  throw Error('Duplicate policy or removal');
const pattern=new RegExp('^'+switches.map(k=>'('+k+')?').join('')+'$');
export function withdrawals(policy){
  const [,suffix='',extra]=policy.split('without');
  // Experimental withholding at the decision boundary. Do not change
  // any of the transferred inputs or suppress other uses of a skill.
  if(extra==null&&/^nomination[a-z]+$/.test(suffix))return [suffix];
  const match=pattern.exec(suffix);
  if(extra!=null||!match)throw Error('Unknown ablation');
  return match.slice(1).filter(Boolean);
}
