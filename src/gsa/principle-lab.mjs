// Only public tests are admissible. No score, position or environment name
// crosses this interface. A proposal is a guard and a previously observed
// successful experiment, never executable source.
export const vocabulary=Object.freeze(['uniform','centreUnique','bilateral','matchesBody','samePalette',
  'complete','directional','multiple','alternative','previousMiss']);
export const original=Object.freeze({id:'test-reversibility',kind:'strategy',
  premise:'observed transport',predict:'restore',plan:Object.freeze(['inverse'])});
export const transversal=Object.freeze(['local-contrast','local-return']);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const key=c=>JSON.stringify([c.when,c.plan]);
const applies=(when,facts)=>when.every(([k,v])=>facts[k]===v);
const validRef=v=>typeof v==='string'&&v.length>0&&v.length<=256;
const literals=facts=>vocabulary.map(k=>[k,facts[k]]);
function validate(e){
  if(!e||!validRef(e.source)||!e.facts||Object.keys(e.facts).length!==vocabulary.length||
     vocabulary.some(k=>typeof e.facts[k]!=='boolean')||
     !['restore','retained','unknown','verified','failed'].includes(e.outcome)||
     !Array.isArray(e.refs)||!e.refs.every(validRef)||e.refs.length>3||!e.refs.length||
     !Array.isArray(e.repair)||e.repair.length&&(!equal(e.repair,transversal)||e.outcome!=='retained'||e.refs.length!==3))
    throw Error('invalid public principle test');
}

// Specialise a disputed implication with one or two signed literals.
// Keep alternatives and their actual counterexamples for inspection.
function search(history,banned){
  const candidates=new Map();
  for(const e of history){
    if(!e.repair.length)continue;
    const atoms=literals(e.facts);
    for(let i=0;i<atoms.length;i++)for(let j=i;j<atoms.length;j++){
      const when=i===j?[atoms[i]]:[atoms[i],atoms[j]];
      const rule={when,predict:e.outcome,plan:e.repair};
      candidates.set(key(rule),rule);
    }
  }
  const rows=[];
  const positives=history.filter(e=>e.outcome==='restore').length;
  for(const [id,rule] of candidates){
    const evidence=history.filter(e=>applies(rule.when,e.facts));
    const supports=evidence.filter(e=>e.repair.length);
    const opposed=evidence.filter(e=>e.outcome==='restore'||e.outcome==='failed');
    const reason=banned.has(id)?'withdrawn':opposed.length?'counterexample':
      positives<2?'missing positive controls':null;
    rows.push({...rule,reason,support:supports.map(e=>e.source),opposed:opposed.map(e=>e.source)});
  }
  rows.sort((a,b)=>a.when.length-b.when.length||b.support.length-a.support.length);
  return rows;
}
export class PrincipleLab {
  #history=[];
  #seen=new Set();
  #banned=new Set();
  #proposal;
  #revision=0;
  #alternatives=[];
  #phase='reference';
  #frozen=false;
  constructor(snapshot={version:1,events:[]},{frozen=false}={}){
    if(snapshot?.version!==1||!Array.isArray(snapshot.events)||snapshot.events.length>512)
      throw Error('invalid principle history');
    for(const event of snapshot.events){
      validate(event);
      const ticket=this.decide(event.source,event.facts);
      if(!this.observe(ticket,event).stored)throw Error('inconsistent principle history');
    }
    this.#frozen=frozen;
  }
  // Reopen the full search space, including longer admissible guards.
  candidates(){return structuredClone(search(this.#history,this.#banned));}
  alternatives(){return structuredClone(this.#alternatives);}
  checkpoint(){return {version:1,events:structuredClone(this.#history)};}
  state(){
    return {phase:this.#phase,revision:this.#revision,rule:structuredClone(this.#proposal??original),
      cases:this.#history.length,withdrawn:this.#banned.size};
  }
  decide(source,facts){
    const state=this.state(),rule=this.#proposal;
    const eligible=!!rule&&applies(rule.when,facts);
    const repeat=this.#seen.has(source);
    const experiment=eligible&&['trial','adopted'].includes(this.#phase)&&
      !(repeat&&this.#phase==='trial')&&(this.#frozen||this.#history.length<512);
    return {...state,source,facts:{...facts},repeat,eligible,experiment,
      forecast:experiment?'independent round trip':original.predict,
      shadow:eligible&&!experiment?rule.predict:undefined,
      plan:experiment?[...rule.plan]:[...original.plan]};
  }
  observe(ticket,{outcome,refs,repair=[]}){
    const {source,facts}=ticket;
    const e={source,facts:{...facts},outcome,refs:[...refs],repair:[...repair]};
    validate(e);
    // A repeat cannot promote itself. It can still refute an adopted
    // strategy, even when a hidden state changes behind the same raster.
    const contradiction=outcome==='failed'&&ticket.experiment&&this.#phase==='adopted';
    if(this.#frozen||(this.#seen.has(source)&&!contradiction)||this.#history.length>=512)
      return {stored:false,state:this.state()};
    const approved=this.decide(source,facts);
    if(!equal(ticket,approved)||ticket.experiment!==['verified','failed'].includes(outcome)||
       outcome==='verified'&&(refs.length!==2||refs[0]===source||refs[0]===refs[1])||
       repair.length&&(refs[0]===refs[1]||refs[1]===refs[2]))
      throw Error('unissued principle test');
    this.#seen.add(source);
    this.#history.push(e);
    const before=ticket.phase;
    let candidates,change;
    if(ticket.experiment&&outcome==='verified'){
      this.#phase='adopted';
      if(before==='trial')change='adopt';
    }else if(ticket.eligible&&(outcome==='restore'&&ticket.shadow||outcome==='failed')){
      this.#banned.add(key(this.#proposal));
      this.#phase='reference';
      this.#proposal=undefined;
      this.#revision++;
      change='rollback';
    }else if(before==='shadow'&&ticket.shadow===outcome&&repair.length){
      this.#phase='trial';
      change='authorize-trial';
    }
    if(!this.#proposal&&!change&&(repair.length||outcome==='restore')&&this.#history.some(t=>t.repair.length)){
      candidates=search(this.#history,this.#banned);
      const winner=candidates.find(r=>!r.reason);
      if(winner){
        this.#alternatives=candidates.filter(r=>!r.reason&&r.when.length===winner.when.length);
        this.#revision++;
        this.#phase='shadow';
        this.#proposal={id:original.id,revision:this.#revision,when:winner.when,predict:winner.predict,
          plan:winner.plan,derivedFrom:winner.support};
        change='propose';
      }
    }
    return {stored:true,event:structuredClone(e),change,candidates:structuredClone(candidates),state:this.state()};
  }
}
