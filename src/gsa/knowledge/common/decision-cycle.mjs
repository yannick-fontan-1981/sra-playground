// Opt-in, single-emitter experiment. Inputs end at the public interface.
// The link at construction time distinguishes external and internal projects.
import {record} from '../atlas/catalogue.mjs';
import {rememberRelation} from './operation-recall.mjs';
import {initialEffort} from '../atlas/projects.mjs';
import {measure} from '../atlas/address-effort.mjs';
import {canonical,immutable} from './knowledge.mjs';
import {publicInput} from './observer.mjs';
import {recognize,publish} from './recognize.mjs';
import {agenda,resolve} from './agenda.mjs';
import {compare} from './comparison.mjs';
import {predict,revise} from './returns.mjs';
import {comparePremise} from './effect-revision.mjs';
import {admit} from './response-sites.mjs';
import {distinguish,predictLocal} from './contrast-inquiry.mjs';
import {examineLocal} from './response-return.mjs';
import {useEffect,predictUse} from './effect-uses.mjs';
import {readEffect} from './effect-thread.mjs';
import {studyRoles} from './role-expectations.mjs';

const same=(x,y)=>canonical(x)===canonical(y);
const copy=x=>structuredClone(x);
const screen=x=>JSON.stringify(x);
const aspects=['perception','intention','projection','comparison','verification','revision','record'];
const flags=['direct','reverseSensors','invert','repeat','reverseOptions','measureMethods','denyAssembly'];
const policies=['protect','first','early','information','unlinked','uncued'];
const withdrawals=['arrival','persistent-mark','associated-release','repeat-visible-content',
  'agreement-after-contact','all-places-occupied'];
function parameters(input){
  record(input,[],[...flags,'without','policy','withdraw','correspondence','opportunity']);
  if(input.opportunity!==undefined){
    record(input.opportunity,[],['simple','one','blind','noRight','stopAfterObservation',
      'persist','repeatOrigin','reticle','keepDirection','ignoreUse','inherit','loose','focus','single',
      'ignoreReassignment','overprobe','withoutResumption','insistent',
      'reason','expect','join','reverse','flat','equipped','watch','constant','forget',
      'sticky','cutChoice','cutRecall','cutAssembly','suppressStatus','suppressTransfer','largest','fresh','decompose',
      'layers','noReturn','rigidMotion','oneSurface','anyFill','noCache','billEvery','cutReturn','cutContact',
      'validity','shortReview','localClosure','reverseReview','flatReview','worldwide',
      'keepUnion','keepRefusal','cutReview','strictBoundary','noMargin',
      'populations','onceOnly','byClosure','byScan','reversed','noAlignment','noPopulationProbe','cutPopulation',
      'cutApplication','myopic','recall','cutRecallLink','shortRecall','directRecall',
      'flatRecall','reverseRecall','invertTies','reserveForRecall','alwaysReserve',
      'context','shortContrast','noNovelty','cutContrast','withdrawAfterDenial','repair','cutRepair',
      'independentTrials','keepStructure']);
    if(!Object.values(input.opportunity).every(t=>typeof t==='boolean'))throw Error('Invalid inquiry control');
  }
  if(input.correspondence!==undefined){
    const field=input.correspondence;
    record(field,[],['audit','noTranslation','noReflection','noComposition','noOcclusion']);
    if(!Object.values(field).every(v=>typeof v==='boolean'))throw Error('Invalid correspondence control');
  }
  const {policy='protect',without=[],withdraw=[]}=input;
  if(flags.some(k=>input[k]!=null&&typeof input[k]!=='boolean')||
    !policies.includes(policy)||!Array.isArray(without)||without.some(x=>!withdrawals.includes(x))||
    !Array.isArray(withdraw)||!withdraw.every(t=>typeof t==='string')||input.direct&&withdraw.length)
    throw Error('Unknown intervention');
  return immutable(copy({...input,policy,without,withdraw}));
}

function demands(book,requests){
  return requests.map(t=>({id:t.id,rel:t.relation.relation,end:t.law.assumption,
    effect:t.law.effect,missing:t.condition.condition,test:t.law.test,information:t.measure,
    premise:t.premise,roots:book.current(t.premise).basis}));
}
function evidence(book,requests,plans,decision,command,lack,forecast){
  const ids=new Map(requests.map(t=>[t.id,t.premise]));
  for(const [i,p]of plans.entries()){
    const premises=p.scope.map(k=>ids.get(k));
    const condition='projection/'+i;
    const law=book.put('law',condition,{operation:p.effect,
      necessary:premises,sufficient:[],added:p.done,removed:p.sideEffects,duration:p.earliest,
      exceptions:['unobserved-control','change-of-context'],cost:p.steps.length
    },{premises,status:'assumed'});
    book.put('project','project/'+i,{
      steps:p.steps,requires:premises,outcomes:p.evidence??p.variants??p.basis,
      commitments:p.sideEffects,remainingCost:p.steps.length,risks:decision.rows.find(t=>t.index===i)?.risk??[],
      resume:'validate-again',abandon:'public-contradiction'
    },{premises:[law.id],status:'projected'});
  }
  const projects=plans.map((_,i)=>'project/'+i);
  const basis=projects.length?projects:requests.length?[...ids.values()]:['screen'];
  const d=book.put('decision','choice',{
    hypotheses:requests.map(t=>t.id),projects,
    admissible:decision.rows.map(t=>t.index),reasons:{order:decision.order??[],chosen:decision.chosen??null,
      projected:forecast},command:command??null,rejected:decision.rejected,abstain:lack??null
  },{premises:basis});
  return d.value;
}

function validControl(command,input){
  record(command,command.d===6?['d','p']:['d']);
  if(!input.menu.includes(command.d)||command.d===6&&(!Array.isArray(command.p)||
    command.p.length!==2||!command.p.every(Number.isSafeInteger)||
    input.frame[command.p[1]]?.[command.p[0]]==null))throw Error('Unavailable operation');
}
function reject(causes,limits,fallback){
  if(limits||causes.some(t=>t.cut))return 'capacity';
  return causes[0]?.cause??causes[0]?.reason??fallback;
}

export function decisionCycle({registration,...settings},project,capture,extensions){
  const options=parameters(settings);
  const roles=extensions?.roles;
  if(options.opportunity)extensions={extend(){},...extensions,
    measurements:{...extensions?.measurements,response:[
      (x,...a)=>x.law?predictUse(x,...a):predictLocal(x,...a),
      (x,...a)=>x.law?readEffect(x,...a):examineLocal(x,...a,registration?.reconsider)]}};
  // Optional relational measurements live in the ordinary model. The
  // examiner cannot pass a need, rule selection or action to this cycle.
  if(registration)extensions={...extensions,measurements:{...extensions.measurements,
    registration:[registration.project,registration.check]}};
  let scope=0,clock=0,budget,state,previous,expected,cache,turn,last;
  let inherited,relation;
  function boundary(change){
    if(change)inherited=relation=undefined;
    if(turn?.command)throw Error('Missing result');
    if(!change||!budget){budget=initialEffort();scope++}
    roles?.reset(change);
    registration?.reset(!!change);
    clock=0;
    state=previous=turn=expected=undefined;
    cache={};
  }
  function begin(input){
    const usage=Object.fromEntries(aspects.map(t=>[t,0]));
    if(options.measureMethods)usage.methods=0;
    const timed=(key,fn)=>{
      const t=performance.now();
      try{return fn()}finally{usage[key]+=performance.now()-t}
    };
    const cost=measure(budget,options);
    const before={...budget};
    let formation;
    roles?.prepare();
    if(expected&&(expected.remaining!==input.remaining||expected.hash!==screen([input.frame,input.menu]))){
      previous=state=undefined;cache={};inherited=relation=undefined;registration?.reset(true);
    }
    if(!state)state=timed('perception',()=>{
      const measured=recognize(input.frame,input.menu,cost,options,capture&&((key,x)=>capture(cache,key,x)),roles?.consult,relation);
      // Audit a fresh observation once. Do not expose its provenance to
      // the planner, the extensions, or even the decision's consumer.
      if(measured.formation){formation=measured.formation;delete measured.formation}
      extensions?.extend(measured,input.menu,cost);
      return measured;
    });
    if(options.opportunity){
      usage.generation=0;
      if(!previous)timed('generation',()=>admit(state,input,cost,options.opportunity));
      const x=state.available.get('response');
      if(x&&relation&&options.opportunity.recall)x.recollection=relation;
      if(x&&options.opportunity.reason){
        x.remaining=input.remaining;
        delete x.inherited;
        if(inherited&&cost.assess(0,1))x.inherited=inherited;
      }
    }
    let acquisition;
    if(registration){
      usage.registration=0;
      acquisition=timed('registration',()=>registration.observe(state,input.menu,cost));
    }
    const facts=timed('perception',()=>publish(state,options));
    const a=timed('intention',()=>agenda(input,facts,{tick:clock,episode:scope,without:options.without}));
    const {book,unknown}=a;
    const requests=a.requests.map(r=>resolve(book,r)).filter(Boolean);
    const local=state.available.has('response');
    const relevant=requests.filter(r=>r.relation.relation==='registration');
    const ordinary=relevant.length?requests.filter(r=>r.relation.relation!=='registration'):requests;
    const shared=relevant.length&&registration.offeredTest?.(state);
    const offerReference=competing=>timed('registration',()=>registration.prepare(relevant,state,
      {menu:input.menu,remaining:input.remaining,cost,previous},acquisition,competing));
    // Compare both accounts, with a paid alternative in either order.
    // A missing obligation never receives a reservation.
    const earlier=relevant.length&&!shared&&!registration.late;
    const alternative=earlier&&offerReference();
    const built=timed(local?'generation':'projection',()=>(local?state.available.get('response').law?useEffect:distinguish:project)(ordinary,{
      menu:input.menu,remaining:input.remaining,cost,previous,memo:cache,policy:options.policy,
      ...options.measureMethods&&{methods:f=>timed('methods',f)}
    },state));
    if(local&&options.opportunity?.reason&&!options.opportunity.suppressStatus){
      if(alternative&&!registration.unreserved&&cost.available<=1)acquisition.reserved='compare';
      else timed('generation',()=>studyRoles(built,state,input.remaining,cost,registration?.pending?.(state)));
    }
    if(relevant.length)registration.contribute(earlier?alternative:offerReference(shared?built.offers:null),built);
    const {offers,attempts,refusals,eligible}=built;
    if(options.reverseOptions)offers.reverse();
    const decision=timed('comparison',()=>compare({
      requests,offers,input,cost,previous,policy:options.policy,invertInfluence:options.opportunity?.invertTies
    }));
    const selected=offers[decision.chosen];
    let lack=decision.lack;
    if(!offers.length)lack=reject([...unknown,...refusals],cost.report().cuts,lack);
    // The sole emission boundary. Forecast before accepting the choice.
    let command=selected?.steps[0],receipts=[];
    if(command){
      validControl(command,input);
      receipts=timed('verification',()=>predict(state,command,cost,extensions));
      const source=requests.find(t=>t.ref===selected.ref)?.relation.relation;
      const support=receipts.find(t=>t.key===source);
      if(!support)lack='no-testable-effect';
      if(selected.furtherTest&&support)support.test=true;
      if(selected.exercise&&selected.steps.length===1){
        if(!budget.investigations)lack='measurement-limit';
        if(support)support.test=true;
      }
      if(support?.test&&(!budget.probes||support.inquiry&&!budget.investigations||source==='contact'&&!budget.investigations&&!cache.invested))
        lack='measurement-limit';
      // Cost-matched experimental withdrawal after the normal projection,
      // comparison and forecast. Keep the recorded counterfactual choice.
      if(!lack&&(selected.measureOnly||selected.assembled&&options.denyAssembly||
        local&&selected.uses?.repair&&options.opportunity.cutRepair||
        local&&selected.uses?.contrast&&options.opportunity.cutContrast||
        local&&selected.uses?.operation&&(options.opportunity.cutPopulation||
          options.opportunity.cutApplication&&!selected.uses.probe)||
        local&&selected.uses?.coupled&&(
          options.opportunity.cutReturn&&selected.uses.observation==='recover-state'||
          options.opportunity.cutContact&&selected.uses.observation==='carry-through-contact')||
        local&&options.opportunity.cutChoice&&decision.issue?.changed||
        local&&selected.uses&&(options.opportunity.ignoreUse||
          options.opportunity.ignoreReassignment&&state.available.get('response').law.borrowed)||
        local&&(options.opportunity.noRight||
        options.opportunity.stopAfterObservation&&state.available.get('response').history)))
        lack='choice-right-withheld';
      if(lack)command=undefined;
    }
    const forecasts=receipts.map(t=>t.view);
    const recognition=!command&&roles?.reconsider&&timed('revision',()=>roles.reconsider(state.scene,cost));
    const proof=timed('record',()=>{
      evidence(book,requests,offers,decision,command,lack,forecasts);
      return immutable(copy({
        scope,at:clock,remaining:input.remaining,inputs:facts.map(x=>x.relation),missing:state.missing,
        ...roles?.query()&&{roles:roles.query()},...recognition&&{recognition},
        ...options.opportunity&&state.contrasts&&!local&&{preparation:state.contrasts},
        ...acquisition&&{acquisition},unknown,requests:demands(book,requests),eligible,plans:offers.length,
        candidates:offers.map((p,i)=>({index:i,first:p.steps[0],under:p.scope,span:p.shared??p.earliest,
          length:p.steps.length,measure:p.info,continued:!!p.revalidated})),
        attempts,refusals,decision,command,lack,forecasts,project:selected,cost:cost.report()
      }));
    });
    const choice=command?{command:copy(command),proof,terminal:!!selected.terminal}:undefined;
    return {input,book,proof,before,cost,timed,usage,receipts,choice,selected,formation};
  }
  function consider(value){
    const input=publicInput(value);
    if(turn){
      if(turn.command||!same(turn.input,input))throw Error('Unsettled choice');
      return copy(turn.choice);
    }
    turn=begin(input);last=turn;
    return copy(turn.choice);
  }
  function commit({command}){
    if(!turn||turn.command)throw Error('Missing or repeated dispatch');
    validControl(command,turn.input);
    const {choice,cost,timed}=turn;
    const aligned=same(command,choice?.command);
    turn.command=copy(command);turn.aligned=aligned;
    if(!aligned)turn.receipts=timed('verification',()=>predict(state,command,cost,extensions));
    const investigate=turn.receipts.some(t=>t.test);
    if(investigate){
      const open=turn.receipts.some(t=>t.test&&t.key==='contact')&&!cache.invested;
      const trial=aligned&&turn.selected?.exercise&&turn.selected.steps.length===1||
        turn.receipts.some(t=>t.test&&(t.key==='response'&&(!t.application||t.inquiry)||
          t.key==='registration'&&t.inquiry));
      if(!budget.probes||(open||trial)&&!budget.investigations)turn.receipts=[];
      else{
        budget.probes--;
        if(open||trial)budget.investigations--;
        if(open)cache.invested=true;
      }
    }
    const forecasts=turn.receipts.map(t=>copy(t.view));
    const prospect=roles&&timed('verification',()=>roles.before(state,command,forecasts,cost));
    turn.applied={actual:copy(command),aligned,forecasts,...prospect&&{prospect},cost:cost.report()};
    return copy(turn.applied);
  }
  function receive(response){
    if(!turn?.command)throw Error('Unpaired response');
    const {credit}=response;
    if(typeof credit!=='boolean')throw Error('Missing credit');
    record(response,credit?['credit']:['credit','frame','menu']);
    const {book,command,applied,timed,cost,aligned,input,selected}=turn;
    const evidence=credit&&options.opportunity?.reason&&state.available.get('response')?.law;
    const reads=timed('revision',()=>revise(state,turn.receipts,response,cost,extensions));
    const qualified=aligned&&credit&&selected?.effect==='conform'&&
      turn.receipts.some(t=>t.key==='registration'&&t.owned)&&
      state.available.get('registration');
    if(qualified&&registration?.settle){
      const evidence=reads.find(t=>t.relation==='registration');
      if(evidence){
        const detail=timed('registration',()=>registration.settle(qualified,cost));
        if(detail)evidence.succession=detail;
      }
    }
    if(credit){
      inherited=relation=undefined;
      if(aligned&&options.opportunity?.recall&&selected?.uses?.operation){
        const retained=timed('revision',()=>rememberRelation(state.available.get('response')?.law?.matrix,selected,cost,options.opportunity));
        if(retained){
          if(!options.opportunity.cutRecallLink)relation=retained;
          const carrier=reads.find(t=>t.relation==='response');
          if(carrier)carrier.retention={...retained,kept:!!relation};
        }
      }
    }
    if(evidence&&!options.opportunity.forget&&cost.assess(0,2)){
      const confirmed=evidence.confirmed??0;
      inherited=confirmed?{mode:evidence.mode,confirmed,examples:evidence.transmission?.matches??0}:undefined;
    }
    const premise=aligned&&selected?.premise;
    const outcome=premise&&timed('revision',()=>comparePremise(premise,reads,cost));
    const observed=premise?outcome==='confirmed':reads.some(t=>t.status==='confirmed');
    const denied=outcome==='contradicted'||reads.some(t=>t.status==='contradicted'&&t.relation!==premise?.relation);
    if(!credit){
      expected={hash:screen([response.frame,response.menu]),remaining:input.remaining-1};
    }
    previous=undefined;
    // A rejected command cannot resume automatically. Keep only the
    // locally constructed residual intention for one revalidation after
    // a measured disagreement. Never inherit a third-party command.
    delete cache.disputed;
    if(denied&&aligned&&!credit&&selected?.legs?.length){
      const conflict=reads.find(t=>t.status==='contradicted'&&t.revision&&t.actual);
      if(conflict)cache.disputed={constraint:selected.constraint,legs:selected.legs,revision:conflict};
    }
    if(aligned&&observed&&!denied&&!credit&&selected.steps.length>1){
      const e=selected.evidence;
      if(!e)previous={steps:selected.steps.slice(1),legs:selected.legs?.slice(1)};
      else{
        // Only the branch supported by the actual reading can be resumed.
        const measured=reads.find(t=>t.status==='confirmed'&&t.reading!=null);
        const key=e.visible?canonical(measured?.reading??null):'null';
        const next=e.tree.after.find(t=>t.reading===key)?.then;
        if(next)previous={steps:[next.command]};
      }
    }
    if(aligned&&observed&&!denied&&!credit&&selected.experiment){
      const entry=reads.find(r=>r.relation===premise?.relation&&r.status==='confirmed');
      const next=selected.experiment.filter(t=>t.observation===entry?.outcome);
      // Only the branch grounded by the public response remains funded.
      // Revalidate the residual laws and predictions in the new frame.
      if(next.length===1&&entry.left===next[0].laws.length&&entry.left<entry.prior&&
        cost.assess(0,selected.experiment.length+entry.left))
        previous={steps:[],experiment:next[0]};
    }
    const review={credit,reads,continued:!!previous,actual:command,...premise&&{outcome}};
    if(applied.prospect)review.induction=timed('revision',()=>roles.after(applied.prospect,review));
    timed('record',()=>{
      const next=book.put('observation','after',{phase:'after',image:credit?null:response.frame,
        menu:credit?[]:response.menu,remaining:input.remaining-1,event:credit?'credit':'observation',
        origin:'public-return'},{status:'observed',sources:['return/'+scope+'/'+clock]});
      book.put('feedback','result',{actual:command,forecast:applied.forecasts,
        measurement:next.id,comparison:JSON.parse(JSON.stringify(reads.map(t=>
          t.relation===premise?.relation?{...t,selectedOutcome:outcome}:t))),
        revision:reads.flatMap(t=>t.revision?[t.revision]:[]),affordable:input.remaining>1
      },{premises:['screen',next.id],status:'observed'});
      // The event and its receipt survive a failed projection.
      if(denied&&aligned)book.retract('project/'+turn.proof.decision.chosen,'effective-action-refuted');
    });
    const out={...review,cost:cost.report()};
    turn.review=out;
    last=turn;turn=undefined;clock++;
    return copy(out);
  }
  // One-way examiner access. These copies cannot participate in a choice.
  const trace=()=>last&&copy({
    proof:last.formation?{...last.proof,formation:last.formation}:last.proof,
    applied:last.applied,review:last.review,usage:last.usage,before:last.before
  });
  const snapshot=()=>last?.book.snapshot({all:true});
  boundary();
  return Object.freeze({consider,commit,receive,boundary,trace,snapshot});
}
