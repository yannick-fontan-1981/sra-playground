import {PrincipleLab,original,vocabulary} from './principle-lab.mjs';
import {applies,catalogue,contrast,initialCriteria,revise,select} from './criterion-search.mjs';
import {inverse} from './identity-inquiry.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const ref=s=>typeof s==='string'&&s.length>0&&s.length<=256;
const factsOK=f=>f&&Object.keys(f).length===vocabulary.length&&vocabulary.every(k=>typeof f[k]==='boolean');
const key=f=>vocabulary.map(k=>+f[k]).join('');
const compact=({source,stage,command,status})=>({source,stage,command,status});
const validStep=s=>ref(s.source)&&/^ACTION[1-4]$/.test(s.command)&&ref(s.status)&&ref(s.stage);
const supported='local-response-supported';
function validatePair({source,facts,direct,probe},audit=false){
  if(!ref(source)||!factsOK(facts)||![direct,probe].every(a=>Array.isArray(a)&&a.length&&a.length<=3&&
    a.every(validStep)&&a[0].source===source)||!['separate','method-return'].includes(direct[0].stage)||
    probe[0].stage!=='local-contrast'||[direct[0].command,inverse(direct[0].command)].includes(probe[0].command))
    throw Error('unmatched public experiments');
  const local=steps=>steps.length===2&&steps[0].status==='local-testing'&&
    steps[1].stage==='local-return'&&steps[1].source!==source&&steps[1].command===inverse(steps[0].command);
  const end=probe.at(-1).status;
  if(probe.length>2||probe.length===2&&!local(probe)||
    !(end===supported&&probe.length===2||['origin-changed','local-unverified','local-refuted'].includes(end)))
    throw Error('incomplete probe');
  if(direct.length===1&&direct[0].status==='method-supported'||
    direct.length===2&&direct[0].status==='fragment-supported'&&direct[1].stage==='cross-axis'&&direct[1].status==='cross-supported'||
    direct.length===3&&direct[0].status==='refuted'&&local(direct.slice(1))&&direct[2].status===supported)return;
  if(audit&&direct[0].status==='refuted'&&direct[1]?.stage==='local-contrast'&&
    direct.at(-1).status==='local-unverified'&&(direct.length===2||local(direct.slice(1))))return;
  throw Error('incomplete direct control');
}

// The runner owns the reset. Never pass its position, reward, code, level or
// private score into the lab. The prefix is checked before cutting at the fork.
export function publicPair(a,b,audit=false){
  const i=a.findIndex(s=>s.decision),j=b.findIndex(s=>s.decision);
  if(i<0||i!==j||!same(a.slice(0,i).map(compact),b.slice(0,j).map(compact))||
    a[i].decision.experiment||!b[i].decision.experiment||
    !same(a[i].decision.facts,b[i].decision.facts))throw Error('different fork');
  const pair={source:a[i].source,facts:{...a[i].decision.facts},direct:a.slice(i).map(compact),probe:b.slice(i).map(compact)};
  validatePair(pair,audit);
  return pair;
}

export class CriterionLab {
  #seed;
  #pool;
  #events=[];
  #discovery=[];
  #pending;
  #required=[];
  #adopted;
  #withdrawn=false;
  #quarantine=false;
  #exceptions=new Set();
  #revision=0;
  constructor(snapshot){
    if(snapshot?.version!==2||!Array.isArray(snapshot.events)||snapshot.events.length>128)
      throw Error('invalid criterion history');
    const parent=new PrincipleLab(snapshot.seed);
    this.#seed=parent.checkpoint();
    this.#pool=catalogue(parent);
    for(const e of snapshot.events){
      if(e.failure)this.observe(this.decide(e.source,e.facts),{outcome:'failed',refs:e.failure});
      else if(e.audit)this.#resolve(e.audit,e.refs);
      else if(!this.record(e).stored)throw Error('repeated criterion trial');
    }
  }
  checkpoint(){return structuredClone({version:2,seed:this.#seed,events:this.#events});}
  audit(){return structuredClone(revise(this.#pool,this.#discovery));}
  substitute(criteria){
    return structuredClone(select(this.#pool,criteria,this.#discovery));
  }
  survivors(){
    if(!this.#adopted)return [];
    // Include prospective and later probes even when the deployed winner
    // is unaffected. No retrospective changes to the original selection.
    const pairs=this.#events.filter(e=>e.direct);
    return select(this.#pool,this.#adopted.criteria,pairs).rankings
      .filter(r=>!r.rejected.length&&pairs.every(e=>contrast(e)!=='gain'||applies(r,e.facts)))
      .map(r=>structuredClone(r.when));
  }
  state(){
    const active=!this.#withdrawn&&this.#adopted;
    return structuredClone({phase:this.#withdrawn?'withdrawn':active?'adopted':this.#pending?'trial':'investigate',
      revision:this.#revision,criteria:active?.criteria??initialCriteria,
      rule:this.#withdrawn||this.#quarantine?original:active?.rule??this.#pool.incumbent,
      ...(this.#exceptions.size?{exceptions:[...this.#exceptions]}:{}),
      candidate:this.#pending,required:this.#required,cases:this.#events.length});
  }
  #known(source){return this.#seed.events.some(e=>e.source===source)||this.#events.some(e=>e.source===source);}
  choose(available){
    if(this.#withdrawn||this.#events.length>=127)return;
    const choices=[];
    const rivals=this.#adopted?this.survivors().map(when=>({when})):this.#pool.candidates;
    for(const {source,facts} of available){
      if(!ref(source)||!factsOK(facts)||this.#known(source)||!applies(this.#pool.incumbent,facts))continue;
      const similar=this.#discovery.filter(e=>key(e.facts)===key(facts));
      if(this.#adopted&&this.#events.some(e=>key(e.facts)===key(facts)))continue;
      const votes=rivals.filter(c=>applies(c,facts)).length;
      const disagreement=Math.min(votes,rivals.length-votes);
      const priority=similar.some(e=>this.#required.includes(contrast(e)))?2:similar.length?0:1;
      choices.push({source,priority,disagreement});
    }
    return choices.sort((a,b)=>b.priority-a.priority||b.disagreement-a.disagreement)[0];
  }
  async investigate(available,replay){
    const choice=this.choose(available);
    if(!choice)return;
    const before=this.state();
    const target=this.#pending??this.#adopted;
    const {source}=choice;
    // A prospective third execution tests the proposed selector before review.
    const trial=target&&await replay(source,structuredClone(target.rule));
    const control=await replay(source,structuredClone(original));
    const experimental=await replay(source,structuredClone(this.#pool.incumbent));
    const pair=publicPair(control,experimental);
    if(target&&!trial||!same(before,this.state())||source!==pair.source||
      !same(available.find(t=>t.source===source).facts,pair.facts)||
      trial&&!same(trial.map(compact),(applies(target.rule,pair.facts)?experimental:control).map(compact)))
      throw Error('criterion experiment diverged');
    if(trial)pair.trial=trial.slice(control.findIndex(s=>s.decision)).map(compact);
    const review=this.record(pair);
    return {choice,before,trial:trial?.map(compact),pair,review};
  }
  record(pair){
    validatePair(pair);
    const {source,facts,direct,probe}=pair;
    if(!applies(this.#pool.incumbent,facts))throw Error('outside disputed domain');
    const e={source,facts:{...facts},direct:direct.map(compact),probe:probe.map(compact)};
    const result=contrast(e);
    const previous=this.survivors();
    const target=this.#adopted??this.#pending;
    const used=target&&applies(target.rule,facts);
    const adverse=target&&(used?['loss','waste'].includes(result):result==='gain');
    if(this.#withdrawn||this.#events.length>=127||this.#known(source)&&!adverse)
      return {stored:false};
    if(target){
      if(!same(pair.trial,used?e.probe:e.direct))throw Error('missing or divergent prospective trial');
      e.trial=structuredClone(pair.trial);
    }else if(pair.trial)throw Error('premature trial');
    this.#events.push(e);
    let change;
    if(adverse){
      // A new kind of harm can invalidate an evaluation policy itself.
      // Reopen discovery, quarantine the old choice and demand fresh controls.
      this.#adopted=this.#pending=undefined;
      this.#quarantine=true;
      this.#discovery=this.#events.filter(e=>e.direct);
      this.#revision++;
      const {winner,witnesses}=this.audit();
      this.#pending=winner;
      this.#required=winner?Object.keys(witnesses):[];
      this.#withdrawn=!winner;
      change=winner?'revise':'withdraw';
    }else if(this.#pending){
      this.#required=this.#required.filter(k=>k!==result);
      if(!this.#required.length){
        this.#quarantine=false;
        this.#adopted=this.#pending;
        this.#pending=undefined;
        this.#revision++;
        change='adopt';
      }
    }else if(!this.#adopted){
      this.#discovery.push(e);
      const {winner,witnesses}=this.audit();
      if(winner){
        this.#pending=winner;
        this.#required=Object.keys(witnesses);
        change='propose';
      }
    }
    if(!change&&this.#adopted&&this.survivors().length<previous.length)change='prune';
    return {stored:true,result,change,state:this.state()};
  }
  decide(source,facts){
    const state=this.state(),experiment=!this.#exceptions.has(source)&&applies(state.rule,facts);
    return {...state,source,facts:{...facts},experiment,eligible:experiment,
      forecast:experiment?'independent round trip':original.predict,
      plan:[...(experiment?state.rule:original).plan]};
  }
  // A live failure interrupts the rule immediately. Only a matched reset can
  // distinguish harm caused by the choice from two inconclusive procedures.
  async auditFailure(replay){
    const event=this.#events.at(-1);
    if(!event?.failure||!this.#withdrawn||!this.#adopted||this.#events.length>=128)return;
    const direct=await replay(event.source,structuredClone(original));
    const probe=await replay(event.source,structuredClone(this.#adopted.rule));
    return this.#resolve(publicPair(direct,probe,true),probe.at(-1).refs);
  }
  #resolve(pair,refs){
    const event=this.#events.at(-1);
    validatePair(pair,true);
    if(!this.#withdrawn||!this.#adopted||!event?.failure||!same(event.failure,refs)||
       pair.source!==event.source||!same(pair.facts,event.facts)||pair.probe.length!==refs.length||
       pair.probe.at(-1).status===supported||pair.probe.slice(1).some((s,i)=>s.source!==refs[i]))
      throw Error('unmatched live failure');
    const {source,facts,direct,probe}=pair;
    this.#events.push({audit:{source,facts:{...facts},direct:direct.map(compact),probe:probe.map(compact)},refs:[...refs]});
    const result=contrast(pair);
    if(result==='unresolved'){
      this.#exceptions.add(source);
      this.#withdrawn=false;
      this.#revision++;
    }
    return {result,state:this.state()};
  }
  observe(ticket,{outcome,refs}){
    if(outcome!=='failed')return {stored:false,state:this.state()};
    const {source,facts}=ticket;
    if(!ref(source)||!factsOK(facts)||!ticket.experiment||!same(this.decide(source,facts),ticket)||
       !Array.isArray(refs)||!refs.length||refs.length>2||!refs.every(ref)||this.#events.length>=128)
      throw Error('invalid live refutation');
    this.#events.push({source,facts:{...facts},failure:[...refs]});
    this.#pending=undefined;
    this.#required=[];
    this.#withdrawn=true;
    this.#revision++;
    return {stored:true,change:'withdraw',state:this.state()};
  }
}
