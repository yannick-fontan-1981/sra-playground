// A minority may mark a difference to resolve, an object to preserve,
// or an unrelated decoration. Repetition is evidence of a means, never
// a proof of the purpose. No goal, saturation count or location supplied.
import {by,key,at,vector} from './scene.mjs';
import {frames} from './lattice.mjs';
import {opKey} from './effects.mjs';
import {LocalAchievements,cohortLimits} from './local-achievements.mjs';
import {verifyContinuation} from '../verified-continuation.ts';

export const purposeFields='formed generated protected agreed authorized acted different overruled paid changed validated inconsistent refuted ambiguous unexplained completed premature continued attempted interrupted rejected stale exceeded simulated skipped'.split(' ');
export const purposeCounts=()=>Object.fromEntries(purposeFields.map(f=>[f,0]));
const signatures=(s,k)=>new Set((s.kinds.get(k)??[]).map(t=>t.signature));
export const ordinary=p=>p&&!p.route&&!p.course&&!p.agreement&&
  ['responseTo','response','activation'].includes(p.relation);
const subject=(t,offset=[0,0])=>({d:6,p:at(t.p,offset)});

// Generate the question inside a set of comparable positions. An
// isolated singleton or two tied rare classes do not determine a role.
// Only the projection is stored. Unrelated changes cannot count towards it.
export function* differences(s,stats=purposeCounts()){
  let inspected=0;
  for(const f of frames(s)){
    if(++inspected>cohortLimits.groups){stats.exceeded++;return}
    for(const cells of by(f.members,t=>t.shape).values()){
      if(cells.length<3||cells.some(t=>s.label(t.p)!==t))continue;
      const parts=[...by(cells,t=>t.kind).values()].sort((a,b)=>a.length-b.length);
      if(parts.length<3)continue;
      const [small,next]=parts;
      if(next.length===small.length){stats.ambiguous++;continue}
      if(small.length>cohortLimits.members){stats.exceeded++;continue}
      // The proposed role is tied to the frame, not the whole image.
      const destinations=new Set(parts.slice(1).map(v=>v[0].kind));
      const alternatives=parts.slice(1).map(v=>v.length);
      yield {kind:small[0].kind,members:small,destinations,alternatives,
        frame:{sites:cells.length,step:f.step},previous:[],offset:[0,0]};
    }
  }
}

// Simulate the unresolved set under the *hypothesis* of independent
// edits. Every prefix still has to be checked in the actual scene.
export function closeDifference(s,claim,left,tried){
  const active=signatures(s,claim.kind);
  const prior=claim.previous;
  if(prior.some(t=>active.has(t.signature)))return {failure:'returned'};
  const needed=claim.members.filter(t=>active.has(t.signature));
  if(needed.length+prior.length!==claim.members.length)return {failure:'missing'};
  if(!needed.length)return {failure:'spent'};
  if(needed.length>cohortLimits.depth||needed.length>left)return {failure:'budget'};
  const moves=needed.map(t=>({member:t,command:subject(t,claim.offset)}));
  if(moves.some(a=>s.label(a.command.p)?.signature!==a.member.signature))return {failure:'unbound'};
  const first=moves.findIndex(m=>!tried(m.command));
  if(first<0)return {failure:'tried'};
  if(first)moves.unshift(...moves.splice(first,1));
  const before=new Set(needed.map(t=>t.signature));
  const verified=verifyContinuation(before,moves,left,(have,act)=>{
    if(!have.has(act.member.signature))return;
    const fewer=new Set(have);fewer.delete(act.member.signature);
    return fewer;
  },have=>have.size===0);
  return verified&&{moves,cost:verified.spent};
}

export class CohortPurpose{
  constructor(stats=purposeCounts(),{active=false,continueAfter=false}={}){
    this.stats=stats;this.active=active;this.continueAfter=continueAfter;
    this.memory=new LocalAchievements();
    this.interrupt();
  }
  interrupt(){
    if(this.claim)this.stats.interrupted++;
    this.claim=this.pending=undefined;
    this.asked=new Set();
    this.memory.clear();
  }
  consider(s,menu,main,tried,actual,guarded,exhausted,left){
    const m=this.stats;
    if(!menu.includes(6)||left<1)return;
    if(guarded||!exhausted&&!ordinary(main)){m.protected++;return}
    if(!this.claim){
      if(this.asked.size>=8){m.exceeded++;return}
      for(const claim of differences(s,m)){
        m.generated++;
        if(this.asked.has(claim.kind))continue;
        if(claim.members.length>left||claim.members.length>cohortLimits.depth){m.exceeded++;continue}
        this.claim=claim;m.formed++;break;
      }
    }
    const claim=this.claim;
    if(!claim)return;
    const result=closeDifference(s,claim,left,tried);
    if(!result||result.failure){
      this.asked.add(claim.kind);this.claim=undefined;m.rejected++;return;
    }
    const {moves,cost}=result;
    const prior=main&&opKey(actual(main.command,main));
    const {command,member}=moves[0],id=opKey(command);
    m.simulated+=cost;
    const proof={goal:'resolve the residual contrast',rival:'protect the exceptional members or ignore them',
      frame:claim.frame,alternatives:claim.alternatives,prior,expected:'one member adopts a peer state',
      evidence:claim.previous.map(t=>t.at),remaining:cost,focus:member.p,
      forecast:moves.map(z=>z.command.p)};
    this.pending={command,member,id,before:signatures(s,claim.kind),cost};
    if(id===prior&&!exhausted){m.agreed++;return}
    m.different++;
    if(!this.active)return;
    this.pending.issued=true;m.authorized++;
    return {...command,proof:{cohort:proof,alternatives:prior?[prior]:[],actions:[6]}};
  }
  observe(s,c,n,credit){
    const m=this.stats,claim=this.claim,p=this.pending;
    this.pending=undefined;
    if(!p){
      if(claim){this.claim=undefined;m.stale++}
      if(!n||credit)this.interrupt();
      return;
    }
    if(opKey(c)!==p.id){
      if(p.issued)m.overruled++;
      m.skipped++;this.asked.add(claim.kind);this.claim=undefined;
      if(!n||credit)this.interrupt();
      return;
    }
    m.paid++;if(p.issued)m.acted++;
    if(claim.previous.length)m.continued++;else m.attempted++;
    this.asked.add(claim.kind);
    if(credit){
      if(p.cost===1)m.completed++;else m.premature++;
      this.claim=undefined;this.interrupt();return;
    }
    if(!n){m.unexplained++;this.interrupt();return}
    this.memory.update(s,c,n);
    const now=signatures(n,claim.kind),receiver=n.label(p.member.p);
    const learned=this.memory.book.get('kind/'+claim.kind);
    const local=learned?.cause?.mode==='point'&&!learned.other&&!learned.returns&&!learned.remote&&
      learned.sites.has(key(p.member.p))&&learned.confirmed>0;
    const stable=now.size+1===p.before.size&&[...now].every(k=>p.before.has(k))&&
      !now.has(p.member.signature);
    if(stable)m.changed++;
    if(!local||!stable||!receiver||!claim.destinations.has(receiver.kind)||
       key(receiver.p)!==key(p.member.p)){
      m.inconsistent++;this.claim=undefined;return;
    }
    m.validated++;
    claim.previous.push({signature:p.member.signature,at:this.memory.turn});
    claim.offset=vector(p.member.p,c.p);
    if(p.cost===1)m.refuted++;
    if(p.cost===1||!this.continueAfter)this.claim=undefined;
  }
}
