// An explicit, reversible entry point. Legacy protocols keep their original
// entry points and can be rerun in the same checkout.
import { modelSession } from './model-session.mjs';
import { ablate } from './ablation.mjs';
import { compose } from './composition.mjs';
import { aligned } from './shared-frame.mjs';
import { collaboration } from './collaboration.mjs';
import { WorldModel, withWorld } from './world-model.mjs';

export function configuration(mode) {
  const frame = { align: true, populated: true, progress: true };
  const observation = { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true, inquiry: 'observe', context: true };
  const arranged = { ...observation, arrange: true, joint: true, reflect: true };
  const adaptive={...arranged,disclose:true,recall:'transfer',inquiry:'active'};
  const internal={...adaptive,recall:'local'};
  const learned={...internal,study:true,induction:true,layers:true,combinations:true,supports:true,control:true};
  const collective={...learned,collective:true,bounds:true,rendezvous:true,approach:true,condense:true,polar:true,project:true,release:true,reserve:true,online:true,shareReturns:true};
  const reciprocal={...collective,reciprocal:true,recallShape:true,bends:true,remote:true,proven:true,staged:true,switches:true,masked:true,closure:true,impulse:true};
  const coordinated={...reciprocal,chain:true,relative:true};
  const diagnostic={...coordinated,diagnose:true};
  const repaired={...diagnostic,repairContacts:true,adaptFaces:true,prepareContacts:true};
  const revised={...repaired,reviewRoles:true,carry:true,relocate:true,byRole:true,invalidate:true};
  const distilled={...revised,distill:true,completeMark:true,retainMixtures:true,contrastMixtures:true};
  const evolving={...distilled,departure:'learn'};
  const interacting={...evolving,coupledField:true};
  const lexical={...interacting,translation:{}};
  const functional={...lexical,translation:{functional:true}};
  const conserving={...functional,production:{}};
  const circulation={...conserving,transport:{}};
  const calibrated={...circulation,instrument:{}};
  const matched={...calibrated,instrument:{simultaneous:true}};
  const generated={...matched,abduce:true,teachers:[]};
  const recording={...generated,edgeContinuity:true,compartments:true,episodes:true};
  const coupledtrace={...recording,relativeWalk:true,remoteTrace:true};
  if(typeof mode==='string'&&mode.startsWith('without'))return ablate(coupledtrace,mode.slice(7).split('plus'));
  if(typeof mode==='string'&&mode.startsWith('drop'))return ablate(generated,mode.slice(4).split('plus'));
  const charts={episodes:true,similarity:true,reverse:true,local:true};
  const layers={...coupledtrace,matches:'relational',charts};
  const directed={...charts,incremental:true,directional:true,stationary:true};
  const exits={...directed,across:true,discoveries:true};
  const spaces={...layers,charts:{...exits,relax:true,translations:true}};
  const access={abduction:true,propagation:true,remember:true,completion:true,inset:true,
    fields:true,enclosure:true,reserve:true,recall:true,retainGauge:true,horizon:true,layout:true};
  const experiment=changes=>({...spaces,access:{...access,...changes}});
  const situated={...experiment({indirect:true,retest:true}),paired:true,refine:'intervention'};
  const presets = {
    passages:{...layers,charts:directed},
    discoveries:{...layers,charts:exits},
    translated:{...layers,charts:{...exits,translations:true}},
    alternative:{...layers,charts:{...exits,relax:true}},
    alternateframes:spaces,
    analogicalaccess:experiment(),
    pairedmargin:{...spaces,paired:true},
    pairedaccess:{...experiment(),paired:true},
    probecontext:{...experiment({retest:true}),paired:true},
    probefeature:{...experiment({indirect:true}),paired:true},
    conditionalprobe:{...experiment({indirect:true,retest:true}),paired:true},
    relationalinvention:{...experiment({indirect:true,retest:true}),paired:true,refine:'relations'},
    grounded:{...experiment({indirect:true,retest:true}),paired:true,refine:'graph'},
    situated,
    instrumented:{...situated,models:{observe:true}},
    remedial:{...situated,models:{recovery:true}},
    modeling:{...situated,models:{active:true,recovery:true}},
    deliberate:{...situated,models:{active:true}},
    witnessmotion:{...situated,motionInquiry:'observe'},
    askmotion:{...situated,motionInquiry:'act'},
    reversemotion:{...situated,motionInquiry:'reverse'},
    frequentmotion:{...situated,motionInquiry:'frequency'},
    localsignals:{...situated,motionInquiry:'observe',siteInquiry:'local'},
    readsignals:{...situated,motionInquiry:'observe',siteInquiry:'transfer'},
    noaccesslogic:experiment({abduction:false,propagation:false}),
    noconsequence:experiment({propagation:false}),
    noabduction:experiment({abduction:false}),
    noaccessmap:experiment({remember:false}),
    singlebarrier:experiment({completion:false}),
    singletexture:experiment({inset:false}),
    noinspection:experiment({fields:false}),
    noboundary:experiment({enclosure:false}),
    nosupply:experiment({reserve:false}),
    noalignment:experiment({layout:false}),
    norecall:experiment({recall:false}),
    nohorizon:experiment({horizon:false}),
    nolastinggauge:experiment({retainGauge:false}),
    nomapnorules:experiment({remember:false,completion:false}),
    nofieldnoroute:experiment({fields:false,enclosure:false}),
    nofencenofuel:experiment({enclosure:false,reserve:false}),
    norecallnolayout:experiment({recall:false,layout:false}),
    nobudgetmemory:experiment({retainGauge:false,horizon:false}),
    localwalk:{...layers,charts:{...exits,episodes:false,similarity:false}},
    witnesswalk:{...layers,charts:{...exits,similarity:false}},
    inferredwalk:{...layers,charts:{...exits,episodes:false}},
    blindwalk:{...layers,charts:{...exits,directional:false,stationary:false}},
    noreversal:{...layers,charts:{...exits,stationary:false}},
    nofacing:{...layers,charts:{...exits,directional:false}},
    nolocality:{...layers,charts:{...exits,local:false}},
    noreciprocal:{...layers,charts:{...exits,reverse:false}},
    across:{...layers,charts:{...directed,across:true}},
    relativeexit:{...layers,charts:{...directed,discoveries:true}},
    nodirection:{...layers,charts:{...directed,directional:false}},
    noreturntrip:{...layers,charts:{...directed,stationary:false}},
    layers,
    generalpenalty:{...layers,charts:{...charts,local:false}},
    exactpassages:{...layers,charts:{episodes:true,local:true}},
    similarpassages:{...layers,charts:{similarity:true,reverse:true,local:true}},
    directedpassages:{...layers,charts:{episodes:true,similarity:true,local:true}},
    edged:{...generated,edgeContinuity:true},
    stableframe:{...generated,edgeContinuity:true,compartments:true},
    recording,
    unbanded:{...recording,compartments:false},
    relativewalk:{...recording,relativeWalk:true},
    relativepose:{...recording,relativePose:true},
    trace:{...recording,remoteTrace:true},
    coupledtrace,
    literalmatches:{...coupledtrace,matches:'literal'},
    matches:{...coupledtrace,matches:'relational'},
    equalbeliefs:{...coupledtrace,fixedBeliefWeight:.5},
    broadbelief:{...coupledtrace,fixedBeliefWeight:0},
    specificbelief:{...coupledtrace,fixedBeliefWeight:1},
    durationstudy:{...coupledtrace,reactions:{reach:true}},
    groupstudy:{...coupledtrace,reactions:{spread:true}},
    reactionstudy:{...coupledtrace,reactions:{reach:true,spread:true}},
    cautious:{...coupledtrace,reactions:{anticipate:true}},
    crosslearn:{...coupledtrace,reactions:{anticipate:true,reach:true,spread:true}},
    relativeapproach:{...recording,relativeWalk:true,relativePose:true},
    compartments:{...generated,compartments:true},
    generated,
    unguided:{...matched,teachers:[]},
    reinforced:{...matched,abduce:true},
    independentcorrespondence:{...generated,instrument:{}},
    singlesupply:{...generated,retainMixtures:false},
    nohiddeninput:{...generated,completeMark:false},
    directinput:{...generated,completeMark:false,retainMixtures:false},
    matched,
    calibrated,
    independentcontrols:{...calibrated,instrument:{single:true}},
    freshcontrols:{...calibrated,instrument:{local:true}},
    independentscenes:{...calibrated,instrument:{single:true,local:true}},
    fixedcontrols:{...calibrated,instrument:{fixed:true}},
    circulation,
    forwardflow:{...circulation,transport:{forward:true}},
    onehop:{...circulation,transport:{oneHop:true}},
    onewayhop:{...circulation,transport:{forward:true,oneHop:true}},
    visibleload:{...circulation,transport:{visibleOnly:true}},
    literalflow:{...circulation,transport:{visibleOnly:true,oneHop:true}},
    elementaryflow:{...circulation,transport:{elementary:true}},
    elementaryhop:{...circulation,transport:{elementary:true,oneHop:true}},
    conserving,
    nojoin:{...conserving,production:{noJoin:true}},
    nosplit:{...conserving,production:{noSplit:true}},
    unchangedsize:{...conserving,production:{noSplit:true,noJoin:true}},
    oneproduct:{...conserving,production:{oneProduct:true}},
    unsharedsplit:{...conserving,production:{oneProduct:true,noSplit:true}},
    immediate:{...conserving,production:{immediate:true}},
    immediatesingle:{...conserving,production:{immediate:true,oneProduct:true}},
    fixedcatalogue:{...conserving,production:{fixed:true}},
    functional,
    freshfunctional:{...functional,translation:{functional:true,local:true}},
    lexical,
    exactsigns:{...lexical,translation:{exact:true}},
    directwords:{...lexical,translation:{single:true}},
    frozenwords:{...lexical,translation:{frozen:true}},
    literalwords:{...lexical,translation:{single:true,frozen:true}},
    freshcycle:{...lexical,translation:{local:true}},
    freshfrozen:{...lexical,translation:{local:true,frozen:true}},
    freshdirect:{...lexical,translation:{local:true,single:true}},
    interacting,
    nocoupling:{...interacting,omitMotion:['sync']},
    noexposure:{...interacting,omitMotion:['effect']},
    isolatedmotion:{...interacting,omitMotion:['sync','effect']},
    nocontactpeer:{...interacting,omitMotion:['sync','anchor']},
    nomemorymotion:{...interacting,shortEvidence:true},
    noprobesmotion:{...interacting,directPlan:true},
    nomemoryprobe:{...interacting,directPlan:true,shortEvidence:true},
    noattraction:{...interacting,omitMotion:['anchor']},
    nopairs:{...interacting,omitMotion:['pair']},
    norepel:{...interacting,omitMotion:['repel']},
    evolving,
    staticorigin:{...distilled,departure:'unweighted'},
    rawextent:{...distilled,departure:'largest'},
    rawmass:{...distilled,departure:'mass'},
    rawcount:{...distilled,departure:'population'},
    rawemergence:{...distilled,departure:'emergence'},
    firstedit:{...evolving,editDepth:1},
    distilled,
    nohint:{...distilled,teachers:['human','llm']},
    noassembly:{...distilled,teachers:['sic','llm']},
    nocut:{...distilled,teachers:['human','sic']},
    nofill:{...distilled,completeMark:false},
    noformula:{...distilled,retainMixtures:false},
    directonly:{...distilled,completeMark:false,teachers:['human','llm']},
    unobserved:{...distilled,completeMark:false,retainMixtures:false},
    nocountertest:{...distilled,contrastMixtures:false},
    revised,
    fixedsupports:{...revised,relocate:false},
    nocarry:{...revised,carry:false},
    norebind:{...revised,byRole:false},
    noinvalidate:{...revised,invalidate:false},
    onlyredirect:{...revised,carry:false,byRole:false},
    onlycarry:{...revised,invalidate:false,byRole:false},
    repaired,
    nofaces:{...repaired,adaptFaces:false},
    noprepare:{...repaired,prepareContacts:false},
    reciprocal,
    coordinated,diagnostic,
    noorder:{...reciprocal,chain:true},
    nochain:{...reciprocal,relative:true},
    noimpulse:{...reciprocal,impulse:false},
    noclosure:{...reciprocal,closure:false},
    nomasks:{...reciprocal,masked:false},
    nostages:{...reciprocal,staged:false},
    noswitches:{...reciprocal,switches:false},
    nosites:{...reciprocal,staged:false,switches:false},
    nobends:{...reciprocal,bends:false},
    noshape:{...reciprocal,recallShape:false},
    nodistant:{...reciprocal,remote:false},
    noproven:{...reciprocal,proven:false},
    noexchange:{...reciprocal,reciprocal:false},
    nojoint:{...reciprocal,reciprocal:false,recallShape:false},
    collective,
    nosharedreturn:{...collective,shareReturns:false},
    neither:{...collective,reserve:false,shareReturns:false},
    noonline:{...collective,online:false},
    noreserve:{...collective,reserve:false},
    noestimates:{...collective,bounds:false},
    noroute:{...collective,project:false},
    nostructure:{...collective,bounds:false,project:false},
    nolocks:{...collective,rendezvous:false},
    norelease:{...collective,release:false},
    noapproach:{...collective,approach:false},
    noroster:{...collective,condense:false},
    nopolar:{...collective,polar:false},
    nofinal:{...collective,condense:false,polar:false},
    learned,
    untrained:{...learned,induction:false},
    unbound:{...learned,induction:false,combinations:false},
    untracked:{...learned,layers:false},
    uncoupled:{...learned,combinations:false},
    unsupported:{...learned,supports:false},
    unlinked:{...learned,control:false},
    recall: { ...adaptive, inquiry:'observe' },
    adaptive,
    shuffled: adaptive,
    fixed: { ...adaptive,recall:'fixed' },
    frequency: { ...adaptive,recall:'frequency' },
    internal,
    audit: {},
    shared: { align: true },
    dense: { align: true, populated: true },
    progressing: frame,
    unaligned: { stream: 'shared' },
    isolated: { stream: 'closed' },
    exchange: { ...frame, stream: 'shared' },
    closed: { ...frame, stream: 'closed' },
    sham: { ...frame, stream: 'sham' },
    transitions: { ...frame, stream: 'transitions' },
    credits: { ...frame, stream: 'credits' },
    defer: { stream: 'shared', ranking: 'defer' },
    competition: { ...frame, stream: 'shared', ranking: 'skills' },
    agree: { ...frame, stream: 'shared', agreement: true },
    ranked: { ...frame, stream: 'shared', ranking: 'skills', agreement: true },
    world: { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true },
    coupled: { ...arranged, disclose:true },
    oriented: { ...arranged, disclose:true, joint:false },
    paired: { ...arranged, disclose:true, reflect:false },
    discover: arranged,
    contacts: { ...arranged, reflect:false },
    reveal: { ...observation, arrange:true },
    context: { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true, inquiry: 'active', context: true },
    listen: observation,
    inventory: { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true, inquiry: 'observe' },
    questions: { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true, inquiry: 'active' },
    fragments: { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true, fragmentsOnly: true },
  };
  if (!Object.hasOwn(presets, mode)) throw Error('Unknown unified experiment');
  return Object.freeze(presets[mode]);
}

export function unified(pilot, control, options) {
  // A motion observation is a possible effect, not a labelled winner.
  // Never send these examples to the general recommendation memory.
  if(options.examples?.some(x=>x.kind==='displacement')){
    options={...options,displacements:options.examples.filter(x=>x.kind==='displacement'),
      examples:options.examples.filter(x=>x.kind!=='displacement')};
  }
  const knowledge = options.world ? new WorldModel(options) : undefined;
  const listeners = knowledge ? [['world',knowledge]] : [];
  const channel = options.stream ? collaboration(options.stream, listeners, options.ranking) : undefined;
  const committee = compose(pilot, control, channel);
  const team = knowledge ? withWorld(committee, pilot, knowledge) : committee;
  const agent=options.models ? modelSession(team,knowledge,options.models) : team;
  return options.align ? aligned(agent, options) : agent;
}
