// An expected displacement and the commitment of the selected plan need
// not coincide. Learn which public effects have distinguished commitments
// met from commitments refuted. Reuse the same contrast before and after a
// gesture, and keep the two evidential directions strictly separate.
import {planEvidence,ownsClaim} from './plan-evidence.mjs';
import {readings,measurable} from './conditions.mjs';
import {channel} from './case-evidence.mjs';
import {anticipate,extendPast,distinguish,answerCondition} from './effect-refinement.mjs';

export const contractBounds=Object.freeze({keys:32,records:32,width:2,limit:64});
const bool=b=>typeof b==='boolean';
const knownFields=(facts,c)=>Object.fromEntries(readings.flatMap(k=>
  measurable(k,c)&&bool(facts[k])?[[k,facts[k]]]:[]));

// Role names are supplied by the proposal and scoped to an episode.
// Never learn a visual proxy for credit, which has its own public readout.
export function scopeOf(plan,claims,c){
  const roles=claims.filter(ownsClaim(plan,claims));
  if(!roles.length||roles.some(t=>t.credit))return;
  const signature=[...new Set(roles.map(t=>t.relation))].sort();
  return JSON.stringify([plan.relation,plan.inference?.phase??null,channel(c),signature]);
}

export function settlement(plan,claims,answers){
  const q=planEvidence(plan,claims,answers);
  if(plan.declared&&claims.some(t=>t.intended)&&
    claims.some((t,i)=>(t.intended||t.credit)&&answers[i].matched==null))return 'unmeasured';
  if(!q.primary.length)return 'unmeasured';
  if(q.kept)return 'held';
  return q.primary.some(t=>t.satisfied)?'mixed':'refuted';
}

function readout(t,view){
  const value=answerCondition(t,view);
  return {status:t.status,width:t.width,attempts:t.attempts,
    ...(bool(value)&&{value}),yes:t.yes,no:t.no,majority:t.majority,last:t.last};
}

export class CommitmentEffects{
  constructor(){this.scopes=new Map();this.breakHistory()}
  breakHistory(){this.past=[];this.pending=undefined}
  begin(plan,claims,s,c,ref){
    if(this.pending)throw Error('Unresolved commitment');
    const key=scopeOf(plan,claims,c);
    const view=anticipate(s,c,this.past);
    const records=this.scopes.get(key)??[];
    const pending=this.pending={key,c,view,ref};
    if(!key)return {status:'unowned'};
    const {width,limit}=contractBounds;
    // The prediction can use only the pre-action situation. The recognizer
    // is fitted now as well, but cannot be applied before the observation.
    const predictor=distinguish(records,'fulfilled',{width,limit});
    const recognition=distinguish(records,'fulfilled',{fields:['effects'],width,limit});
    pending.recognition=recognition;
    const values=readout(predictor,view);
    const selected=recognition.status==='fit'?[...new Set(recognition.choices.flatMap(k=>
      k.model.alternatives.flatMap(a=>a.flatMap(g=>g.terms.map(t=>recognition.keys[t.j][1])))))].sort():[];
    return {status:'owned',key,predicted:values,
      recognizer:{status:recognition.status,width:recognition.width,attempts:recognition.attempts,selected}};
  }
  end(plan,claims,answers,n,reading){
    const p=this.pending;
    if(!p)throw Error('Missing commitment');
    this.pending=undefined;
    if(!reading||!n){this.past=[];return {status:'interrupt'}}
    this.past=extendPast(this.past,p.c,n,reading);
    const status=settlement(plan,claims,answers);
    if(!p.key||!['held','refuted'].includes(status))return {status};
    const effects=knownFields(reading.facts,p.c);
    const recognized=readout(p.recognition,{effects});
    const rows=this.scopes.get(p.key)??[];
    if(rows.some(t=>t.ref===p.ref))throw Error('Duplicate observation');
    // No answer to the live question may be included in its training set.
    rows.push({ref:p.ref,view:{...p.view,effects},facts:{fulfilled:status==='held'}});
    if(rows.length>contractBounds.records)rows.shift();
    this.scopes.delete(p.key);
    this.scopes.set(p.key,rows);
    if(this.scopes.size>contractBounds.keys)this.scopes.delete(this.scopes.keys().next().value);
    return {status,recognized};
  }
}
