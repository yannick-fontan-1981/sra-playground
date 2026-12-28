import {ObservationLab} from './observation-lab.mjs';
import {PrincipleMemory} from './principle-episode.mjs';
import {design,choose,evidence} from './observer-study.mjs';
import {execute,reader,replay} from './observer-program.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const ref=s=>typeof s==='string'&&s.length>0&&s.length<=256;
const compact=({command,source,status})=>({command,source,status});

// Test the cost of the conditional reading against stopping after one
// measurement. Both candidates and their priority are fixed before review.
export function evaluate(program,events){
  const gains=[],losses=[],redundant=[],misses=[];
  let reads=0;
  for(const e of events){
    const run=execute(program,replay(e.tape));
    reads+=run.trace.length;
    if(run.switchRoute){
      if(e.gain)gains.push(e.source);
      else if(e.loss)losses.push(e.source);
      else redundant.push(e.source);
    }else if(e.gain)misses.push(e.source);
  }
  return {gains,losses,redundant,misses,reads};
}
const order=(a,b)=>a.losses.length-b.losses.length||b.gains.length-a.gains.length||
  a.redundant.length-b.redundant.length||a.reads-b.reads;
export function review(search,events){
  const trials=['winner','simple'].map(name=>({name,...evaluate(search[name].program,events)}));
  const [best]=trials.filter(t=>!t.losses.length&&t.gains.length).sort(order);
  return {trials,selected:best?.name,phase:best?'adopted':trials.every(t=>t.losses.length)?'refuted':'pending'};
}

function matched(row,arms,search){
  const {usual,alternative,winner,simple}=arms;
  for(const steps of [usual,alternative,winner,simple]){
    if(!Array.isArray(steps)||steps.length<2||steps[1].source!==row.source||
       !same(compact(usual[0]),compact(steps[0])))throw Error('different reset');
  }
  const e=evidence({...row,usual:usual.slice(1),alternative:alternative.slice(1)});
  for(const [name,trial] of Object.entries({winner,simple})){
    const decision=execute(search[name].program,replay(row.tape));
    const expected=decision.switchRoute?alternative:usual;
    if(!same(trial.map(compact),expected.map(compact)))throw Error('prospective action mismatch');
  }
  return e;
}

// No scores or environment labels. The lab decides which public comparison
// to request. The host supplies reset and forwards only commands and proofs.
export async function investigate(seed,menu,reset){
  const proposal=design(seed);
  const search=proposal.search;
  if(!search?.winner.gains)return {proposal};
  const options=[search.winner,search.simple,...search.options.slice(1)];
  const known=new Set(seed.map(e=>e.source));
  const events=[],agenda=[];
  while(true){
    const choice=choose(menu.filter(e=>!known.has(e.source)),options);
    if(!choice)break;
    const row=menu.find(e=>e.source===choice.source);
    const arms={};
    for(const mode of ['winner','simple','usual','alternative'])
      arms[mode]=await reset(choice.source,mode);
    const event=matched(row,arms,search);
    known.add(choice.source);
    events.push(event);
    agenda.push({...choice,trial:arms.winner.map(compact),single:arms.simple.map(compact)});
  }
  return {proposal,agenda,events,review:review(search,events)};
}

// Recompute from public experiences. Never load a claimed winner or any
// executable code from a checkpoint. Cache only identical training inputs.
let cached;
function reconstruct(seed){
  const key=JSON.stringify(seed);
  if(cached?.key!==key)cached={key,proposal:design(seed)};
  return structuredClone(cached.proposal);
}
export class ObserverMethod {
  #base;
  #initial;
  #events;
  #search;
  #review;
  #mode;
  #omit;
  #failure;
  #harm;
  #audits=[];
  constructor(snapshot,{mode='live',omit=-1}={}){
    if(snapshot?.version!==1||!Array.isArray(snapshot.seed)||!Array.isArray(snapshot.events)||
      snapshot.seed.length>384||snapshot.events.length>256||
      !['live','frozen','winner','simple','usual','alternative','base'].includes(mode))
      throw Error('invalid observer method');
    this.#base=new ObservationLab(snapshot.parent);
    this.#initial=snapshot.seed.map(evidence);
    this.#events=snapshot.events.map(evidence);
    const all=[...this.#initial,...this.#events];
    if(new Set(all.map(e=>e.source)).size!==all.length)throw Error('repeated observer evidence');
    this.#search=reconstruct(this.#initial).search;
    if(!this.#search?.winner.gains)throw Error('no supported observation to test');
    this.#review=review(this.#search,this.#events);
    this.#mode=mode;
    this.#omit=omit;
    if(snapshot.audits){
      if(!Array.isArray(snapshot.audits)||snapshot.audits.length>64)throw Error('invalid observer audits');
      for(const audit of snapshot.audits){
        this.#suspend(audit.failure);
        if(this.#resolve(audit.event,audit.refs).status!=='both-unverified')throw Error('invalid release');
      }
    }
    if(snapshot.failure)this.#suspend(snapshot.failure);
    if(snapshot.harm&&(!snapshot.failure||this.#resolve(snapshot.harm,snapshot.failure.refs).status!=='harm'))
      throw Error('unmatched negative transfer');
  }
  #suspend({source,refs,trace}){
    if(this.#failure||this.#audits.some(a=>a.event.source===source))throw Error('stale suspension');
    if(!this.#review.selected||!ref(source)||!Array.isArray(refs)||!refs.length||refs.length>2||
      !refs.every(ref)||!Array.isArray(trace)||!trace.length||trace.length>2)throw Error('invalid suspension');
    let node=this.#search[this.#review.selected].program;
    for(const step of trace){
      if(!node.measure||!same(step.measure,node.measure)||step.threshold!==node.threshold||
         !Number.isInteger(step.value)||step.value<0||step.value>9)throw Error('unissued measurement');
      node=step.value>=node.threshold?node.yes:node.no;
    }
    if(node!=='switch')throw Error('inconsistent suspension');
    this.#failure=structuredClone({source,refs,trace});
  }
  // A live failure alone does not identify a faulty sensor. Both branches
  // must be rerun and the failed branch must reproduce its observations.
  async auditFailure(reset){
    if(this.#harm||!this.#failure||this.#audits.length>=64)return;
    const {source}=this.#failure;
    const {row,usual,alternative,refs}=await reset(source);
    if(!same(compact(usual[0]),compact(alternative[0])))throw Error('different reset');
    return this.#resolve({...row,usual:usual.slice(1),alternative:alternative.slice(1)},refs);
  }
  #resolve(input,refs){
    const event=evidence(input);
    const result=execute(this.#search[this.#review.selected].program,replay(event.tape));
    const failure=this.#failure;
    if(event.source!==failure.source||!same(result.trace,failure.trace)||!same(refs,failure.refs)||
       event.alternative.at(-1).status!=='follow-unverified'||event.alternative.length!==refs.length||
       event.alternative.slice(1).some((s,i)=>s.source!==refs[i]))throw Error('unmatched observer failure');
    if(event.loss){
      this.#harm=event;
      return {status:'harm',source:event.source};
    }
    this.#audits.push({failure,event,refs:[...refs]});
    this.#failure=undefined;
    return {status:'both-unverified',source:event.source};
  }
  state(){
    const selected=this.#review.selected;
    return structuredClone({...this.#review,exceptions:this.#audits.map(a=>a.event.source),phase:this.#failure?'suspended':this.#review.phase,
      program:selected&&this.#search[selected].program});
  }
  checkpoint(){
    return structuredClone({version:1,parent:this.#base.checkpoint(),seed:this.#initial,events:this.#events,
      ...(this.#audits.length?{audits:this.#audits}:{}),
      ...(this.#harm?{harm:this.#harm}:{}),...(this.#failure?{failure:this.#failure}:{})});
  }
  inspect(source,facts,context){
    const base=this.#base.inspect(source,facts,context);
    if(base.strategy!=='usual'||this.#mode==='base')return base;
    const selected=['live','frozen'].includes(this.#mode)?this.#review.selected:this.#mode;
    const program=this.#search[selected]?.program;
    if(!selected||this.#failure||this.#audits.some(a=>a.event.source===source))return base;
    const decision=execute(program,reader(context),{omit:this.#omit});
    const follow=selected==='alternative'||decision.switchRoute;
    const method={selected,...decision};
    return {...base,method,...(follow?{strategy:'follow',forecast:'joint transport then retained pair',
      plan:['follow-contrast','follow-return']}: {})};
  }
  observe(ticket,result){
    if(this.#mode!=='live')return {stored:false,refs:result.refs};
    if(!ticket.method?.switchRoute)return this.#base.observe(ticket,result);
    if(result.outcome!=='failed')return {stored:false};
    const failure={source:ticket.source,trace:ticket.method.trace,refs:result.refs};
    if(this.#failure||!this.#review.selected||ticket.method.selected!==this.#review.selected)
      throw Error('stale observer decision');
    this.#suspend(failure);
    return {stored:true,change:'suspend',state:this.state()};
  }
}
export class ObserverMemory extends PrincipleMemory {
  constructor(snapshot,options){
    if(snapshot?.version!==7)throw Error('expected observer checkpoint');
    super(snapshot.methods,new ObserverMethod(snapshot.observer,options));
  }
  checkpoint(){
    const {methods,principles:observer}=super.checkpoint();
    return {version:7,methods,observer};
  }
}
