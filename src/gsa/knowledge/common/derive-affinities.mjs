// A demand is a port, not an operator. Backward chaining is shared with
// the ordinary request planner. Only the matching index bucket is read.
import {generation} from './generation.mjs';
import {resolveEffects} from './effect-methods.mjs';
import {canonical} from './knowledge.mjs';
import {connects,kindKey,disputePort,tracePort} from './effect-properties.mjs';
import {priorSupport,certify,description} from './observation-support.mjs';
import {forecastOpportunity} from './conditional-distinction.mjs';
import {comparable} from './aligned-readings.mjs';

const want=port=>({role:'establish',type:'assertion',port});
const id=port=>kindKey(port);
const projections={
  initial:r=>r.map(t=>t[0]),suffix:r=>r.map(t=>t.slice(1))
};
const rawPort=k=>Object.hasOwn(projections,k)?'histories':k;
const estimated=(claim,{n,w})=>claim.price*n*n+n*w+
  claim.requires.reduce((s,p)=>s+(Object.hasOwn(projections,p.kind)?n*(p.kind==='initial'?1:w):0),0);

// No identifier participates in the sort. Semantically different
// conversions and required facts suffice to distinguish realizations.
function providers(index,context,options,log,references,canRead){
  const {n,raw,flags}=context;
  const one={
    output:'assertion',roles:['establish'],
    *offer({port},meter,refuse){
      if(!meter.spend('inspected'))return;
      const found=index.candidates(port);
      if(!found.length){refuse('absent-from-index');return}
      for(let i=0;i<found.length;i++){
        if(log.length>=32||!meter.spend('inspected')){meter.cut('profile-limit');return}
        const a=found[options.reverse?found.length-i-1:i];
        const note={source:a.id,request:port,origin:'derived',effect:a.effect};
        log.push(note);
        const reject=(reason,reopen)=>{
          note.reason=reason;note.reopen=reopen;refuse(reason);
        };
        if(!meter.spend('constraints',a.assumptions.length+3))return;
        if(options.without?.includes(a.id)||!canRead(a.id)){reject('withdrawn','restore-producer');continue}
        if(options.noLinks&&port!==disputePort){reject('composition-withheld','enable-composition');continue}
        const missing=a.assumptions.find(k=>flags[k]!=='established');
        if(missing){reject(missing+':'+(flags[missing]??'unknown'),'measure-'+missing);continue}
        const test=connects(a.effect,port,flags);
        if(!test.valid){reject(test.reason,test.restore);continue}
        const conversion=test.conversion;
        if(options.withoutConversion===conversion){reject('conversion-withdrawn','restore-conversion');continue}
        const price=estimated(a,context)+(conversion==='project-on-demand'?n*n:0);
        const requires=a.requires.map(want);
        const signature={conversion,inputs:a.requires.map(t=>id(t)),effect:id(a.effect)};
        const ref=canonical(signature);
        if(references.has(ref)&&references.get(ref).id!==a.id)
          throw Error('Ambiguous declarative realization');
        references.set(ref,a);
        note.price=price;note.conversion=conversion;note.checks=[...a.assumptions,...test.checks];
        note.requires=a.requires;note.applicable=a.requires.every(t=>t.kind==='pairs'||raw[rawPort(t.kind)]!=null);
        yield {requires,estimate:price,observation:signature};
      }
    }
  };
  return [one];
}
function execute(index,context,selected,refs,cost,keep,steps){
  const {raw,n}=context,results=new Map();
  const fail=reason=>({reason});
  for(const node of selected){
    const claim=refs.get(canonical(node.observation));
    if(!claim||!cost.q)return fail('no-calculator');
    const profile=index.inspect(claim.id);
    const args=claim.requires.map(p=>{
      if(results.has(id(p)))return results.get(id(p));
      if(Object.hasOwn(projections,p.kind))return projections[p.kind](raw.histories);
      return raw[p.kind];
    });
    if(args.some(t=>t==null))return fail('missing-port');
    const inputs=Object.fromEntries(profile.inputs.map((p,i)=>[p.name,args[i]]));
    const q=cost.q,before=q.cost.branches;
    const out=q.ask(profile.output.name,inputs,'derived-relation');
    if(q.cost.branches-before!==1||cost.available<keep)
      throw Error('Unexpected kernel charge');
    if(out.status!=='found')return fail(out.status);
    let value=out.value;
    if(node.observation.conversion==='project-on-demand'&&raw.choices)
      value=value.filter(([i,j])=>raw.choices[i]!==raw.choices[j]);
    if(!value.every(([i,j])=>i>=0&&j>i&&j<n))return fail('wrong-population');
    results.set(id(node.effect.port),value);
    steps.push({by:claim.id,produces:node.effect.port,from:claim.requires,
      conversion:node.observation.conversion,value,origin:'calculation',charge:node.estimate});
  }
  return {value:results.get(id(selected.at(-1).effect.port))};
}
export function derive(index,panel,cost,options={}){
  const keep=options.keep??2;
  if(!Number.isInteger(keep)||keep<2||keep>32)throw Error('Invalid reserve');
  const meter=generation({get available(){return cost.available},
    assess:(n,e)=>cost.budget.edges-e>=32&&cost.assess(n,e)},'compare-returns');
  const context=comparable(panel,meter);
  const examined=[],steps=[],report={preparation:meter.stats,examined,steps};
  const stop=(reason,state='unknown')=>({...report,reason,state});
  if(context.reason)return stop(context.reason,context.condition);
  const {scope,flags,calibration}=context;
  const goal=want(disputePort);
  // The projected-last comparison is complete only inside a demand
  // restricted to pairs with equal histories.
  flags['identical-past-required']='established';
  Object.assign(report,{scope,flags,calibration,goal});
  return prepare(index,context,cost,options,goal,meter,report,keep,3);
}
function prepare(index,context,cost,options,goal,meter,report,keep,reserve,predict=false){
  const stop=(reason,state='unknown')=>({...report,reason,state});
  const {examined,steps}=report,refs=new Map();
  const {raw}=context;
  if(!cost.q)return stop('no-calculator');
  const ready=new Map();
  const canRead=id=>{
    if(!ready.has(id)){
      const f=index.inspect(id);
      ready.set(id,!!cost.q.lookup(f.output.role+':'+f.output.type,
        f.inputs.map(t=>t.role+':'+t.type),true));
    }
    return ready.get(id);
  };
  if(cost.budget.tests<=keep+reserve||cost.budget.edges<=32)return stop('verification-reserve');
  // Preparation shares the account with execution and the next return.
  const shared={get available(){return Math.min(cost.available,cost.budget.tests)},
    assess:(n,e)=>cost.budget.edges-e>=32&&cost.assess(n,e)};
  const plan=resolveEffects({goal,providers:providers(index,context,options,examined,refs,canRead),
    evident:f=>raw[rawPort(f.port.kind)]!=null,capacity:0,remaining:1,cost:shared,keep:keep+reserve});
  report.proof=plan.proof;
  const selected=plan.selected;
  if(!selected)return stop(plan.proof.stop);
  // Reserve *all* calls and support conversions before executing any
  // kernel. Their single-application ports have no guards or recursion.
  const bill=selected.reduce((v,t)=>v+t.estimate,0);
  if(shared.available<keep+selected.length||cost.budget.edges<bill+32||
     !meter.spend('comparisons',bill,selected.length))return stop('verification-reserve');
  const perform=()=>{
    const result=execute(index,context,selected,refs,cost,keep,steps);
    if(result.reason)return stop(result.reason);
    return {...report,state:'derived',value:result.value};
  };
  if(!predict)return perform();
  const calls=cost.q.cost.branches,available=cost.available;
  let used=false;
  const expectation=selected.map(t=>({effect:t.effect.port,from:t.observation.effect,
    conversion:t.observation.conversion,charge:t.estimate}));
  const before=structuredClone({...report,expectation,bill,remaining:available});
  return {state:'prepared',before,perform(){
    if(used||calls!==cost.q.cost.branches||available!==cost.available)
      throw Error('Stale calculation');
    used=true;return perform();
  }};
}

// A consumer asks for a property of the earlier trials. The decision
// above is committed before calling the chosen calculator. Never accept
// guards from outside. A recommendation can only purchase a local check.
export function prepareHistory(index,past,meaning,cost,options={}){
  const keep=2;
  const meter=generation({get available(){return cost.available},
    assess:(n,e)=>cost.budget.edges-e>=32&&cost.assess(n,e)},'history-request');
  const report={preparation:meter.stats,examined:[],steps:[]};
  const stop=reason=>({...report,reason,state:'unknown'});
  if(!['identical','renamable'].includes(meaning))return stop('unspecified-demand');
  const context=priorSupport(past,meter);
  if(!context)return stop('unchecked-support');
  const {scope,flags,calibration,raw}=context,goal=want({...tracePort,meaning});
  Object.assign(report,{scope,flags,calibration,goal});
  if(meaning==='identical'&&flags['fixed-signs']!=='established'){
    let check=options.checkBlocks,study;
    if(options.reflect){
      const review=considerConversion(index,context,cost,goal,options,meter);
      report.reflection=review.summary;
      study=review.study;
      check=review.summary.test;
    }
    if(check){
      report.revalidation=study?study.verify():certify(raw.histories,meter);
      if(!report.revalidation)return stop('unpaid-check');
      flags['fixed-by-stratum']=report.revalidation.state;
    }
  }
  return prepare(index,context,cost,options,goal,meter,report,keep,1,true);
}

// Only the priority of a test may depend on a learned distinction.
// Retain reception and an opportunity for the ordinary calculator.
function considerConversion(index,context,cost,goal,options,g){
  const {n,w}=context;
  const none=(reason)=>({summary:{test:false,reason}});
  if(!cost.q||cost.available<10||cost.budget.tests<10||
      cost.budget.edges<800+6*n*w+3*n*n)return none('ordinary-reserve');
  const live=index.candidates(goal.port);
  let ordinary=false,possible=false;
  for(const a of live){
    if(!g.spend('inspected',1+a.requires.length))return none('unpriced-alternative');
    if(a.effect.phase!==goal.port.phase||a.effect.select!==goal.port.select)continue;
    const f=index.inspect(a.id);
    if(options.without?.includes(a.id)||!cost.q.lookup(f.output.role+':'+f.output.type,
      f.inputs.map(t=>t.role+':'+t.type),true))continue;
    if(a.effect.meaning===goal.port.meaning)ordinary=true;
    else if(connects(a.effect,goal.port,{...context.flags,'fixed-by-stratum':'established'}).valid)
      possible=true;
  }
  if(!possible)return none('no-alternative');
  if(ordinary&&options.reflect==='economical')return none('complete-path-already-available');
  const study=description(context,g);
  if(!study)return none('description-limit');
  const {fields}=study;
  const forecast=forecastOpportunity(options.experience,fields,g);
  if(!g.spend('constraints',4,1))return none('choice-limit');
  // "open" means an attempted proof remained inconclusive, not false.
  const available=forecast?.positive===1;
  const risky=forecast?.open!==0;
  let test=available;
  switch(options.reflect){
    case 'withheld':test=false;break;
    case 'inverse':test=forecast?.positive===0;break;
    case 'conservative':test=available&&!risky;break;
    case 'sample':test=true;break;
    case 'economical':case 'available':break;
    default:throw Error('Unknown study mode');
  }
  const preChoice={branches:cost.available,tests:cost.budget.tests,edges:cost.budget.edges};
  const summary={ordinary,possible,fields,forecast:forecast??null,preChoice,test,
    reason:'missing-premise',expected:'identity-on-aligned-support',
    rival:'renamed-only',risk:'insufficient-local-proof'};
  return {study,summary};
}
