// An expected relation poses the question. Its instance in the world
// specifies the effect. Keep the two meanings and their evidence separate.
// Candidate predicates never receive a frame id, a claim id, a control,
// a position or the result of the intervention being considered.
import { grammar,testConcept } from './concept-invention.mjs';
import coherences from '../sic/coherence-patterns.json' with { type:'json' };
const byId=new Map(coherences.map(t=>[t.id,t]));

function literal(term,facts){
  const answer=testConcept(term,facts);
  return answer===null?null:answer===term.value;
}

export function appliesToEffect({terms,positive},facts){
  let open=false;
  for(const term of terms){
    const sign=literal(term,facts);
    if(sign===false)return !positive;
    if(sign===null)open=true;
  }
  return open?null:positive;
}

export function conditions(rows,compose=true){
  if(!rows.some(t=>t.value===true)||!rows.some(t=>t.value===false))return [];
  if(!rows.every(t=>typeof t.value==='boolean'))throw Error('An unobserved effect is not an exception');
  const tests=grammar(rows.map(t=>t.facts),true);
  const terms=tests.flatMap(t=>[{...t,value:true},{...t,value:false}]);
  const fits=rule=>rows.every(t=>appliesToEffect(rule,t.facts)===t.value);
  // For one term its own polarity already considers both directions.
  const first=terms.map(t=>({terms:[t],positive:true})).filter(fits);
  if(first.length||!compose)return first;
  const all=[];
  for(const [i,a]of terms.entries())for(const b of terms.slice(i+1)){
    if(a.left===b.left&&a.right===b.right)continue;
    for(const positive of [true,false]){
      const rule={terms:[a,b],positive};
      if(!fits(rule))continue;
      // Each conjunct must account for at least one genuine counterexample.
      const necessary=(u,v)=>rows.some(t=>t.value!==positive&&
        literal(u,t.facts)===false&&literal(v,t.facts)===true);
      if(necessary(a,b)&&necessary(b,a))all.push(rule);
    }
  }
  return all;
}

export function discriminateEffects(rules,facts){
  const results=rules.map(r=>appliesToEffect(r,facts));
  if(!results.length)return {status:'absent'};
  if(results.includes(true)&&results.includes(false))return {status:'disagreement'};
  if(results.includes(null))return {status:'missing'};
  return {status:'unanimous',expected:results[0]};
}

const accepts=p=>['C11','C24'].includes(p.coherence);
export function checkQuestion(p){
  const code=p.coherence;
  const meaning=p.schema;
  const {path,indicator,when,families}=meaning??{};
  const pattern=byId.get(code);
  const pair=accepts(p)&&pattern&&[pattern.essai.split(' ')[0],pattern.attente.split(' ')[0]];
  if(!pair||!p.claim||!p.law?.[0]||!p.law[2]||!(p.law[1]<p.at)||!p.track||
     meaning?.coherence!==code||!families?.length||path?.[1]!==code||
     path[3]!=='key'||when?.probe!==pair[0]||indicator!==pair[1])
    throw Error('Missing world law or unresolved coherence binding');
}

// One pool per law and expectation type. Varying an unrelated co-probe
// changes the investigation claim but cannot change the response being
// measured. Transfer never trains a local pool before two local signs.
export class EffectInquiry{
  constructor({compose=true,transfer=true}={}){
    this.compose=compose;
    this.transfer=transfer;
    this.states=new Map();
    this.seen=new Set();
    this.sequence=0;
    this.step=0;
  }
  // Preview does not open a trial or leave behind an unchosen hypothesis.
  preview(p){return this.#prepare(p).proposal}
  propose(p){
    const question=this.#prepare(p);
    const {s}=question;
    if(s&&!this.states.has(s.key))this.states.set(s.key,s);
    this.pending=question;
    this.step=p.at;
    return question.proposal;
  }
  #prepare(p){
    if(this.pending||!Number.isInteger(p.at)||p.at<=this.step||!p.frame)throw Error('Non-causal order');
    if(!accepts(p))return {proposal:{status:'inapplicable'}};
    checkQuestion(p);
    const key=JSON.stringify([p.law[0],p.coherence]);
    const s=this.states.get(key)??{key,rows:[],claim:p.law[0],track:p.track,coherence:p.coherence,blocked:new Set()};
    if(s.track!==p.track)throw Error('A movement cannot change its subject');
    const origins=[];
    if(s.current)origins.push(s);
    else if(this.transfer)for(const other of this.states.values()){
      if(!other.current?.certificate||s.track!==other.track||other.coherence!==s.coherence||
          s.blocked.has(other.current.id))continue;
      if(!s.rows.every(t=>other.current.rules.every(q=>appliesToEffect(q,t.facts)===t.value)))continue;
      origins.push(other);
    }
    const rules=origins.flatMap(o=>o.current.rules);
    const vote=discriminateEffects(rules,p.facts);
    const transfer=origins.length>0&&origins[0]!==s;
    const proposal={...vote,source:origins.map(o=>o.current.id),transfer,versions:rules.length,
      conjuncts:rules.length?Math.max(...rules.map(q=>q.terms.length)):0};
    return {p,s,origins,proposal};
  }
  record(response){
    if(!this.pending)throw Error('No announced question');
    const {p,s,origins,proposal}=this.pending;
    this.pending=null;
    if(!p||response===null)return {};
    if(typeof response?.match!=='boolean'||!response.proof||this.seen.has(response.proof))
      throw Error('A new observation with a signed proof is required');
    this.seen.add(response.proof);
    const {match:value,proof}=response;
    const entry={facts:p.facts,value,at:p.at,proof,frame:p.frame,expectation:p.claim,origin:p.law[2]};
    const change={};
    if(proposal.status==='unanimous'){
      const matched=value===proposal.expected;
      change.matched=matched;
      for(const origin of origins){
        const a=origin.current;
        if(origin!==s){
          // Refusing an analogy does not invalidate the original relation.
          if(!matched)s.blocked.add(a.id);
        }else if(matched&&!a.certificate&&!s.rows.some(t=>t.frame===p.frame))a.certificate=proof;
      }
    }
    s.rows.push(entry);
    const prior=s.current;
    if(prior&&prior.rules.every(q=>appliesToEffect(q,p.facts)!==(!value)))return change;
    if(prior){change.retired=prior.id;s.current=undefined}
    const rules=conditions(s.rows,this.compose);
    if(!rules.length)return change;
    const id='proposal/'+(++this.sequence);
    s.current={id,rules};
    change.created={id,coherence:s.coherence,law:s.claim,rules,
      examples:s.rows.map(({at,proof,expectation,origin,value})=>({at,proof,expectation,origin,value}))};
    return change;
  }
}
