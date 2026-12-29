// Grant a route the right to displace an uncommitted probe only
// after it has earned both a reason for the destination and evidence
// that the corresponding operation can be executed. Measure even a
// proposal that agrees with the winner without changing the decision.
import {routeEvidence} from './route-evidence.mjs';
import {move} from './scene.mjs';
import {opKey} from './effects.mjs';
const free=p=>p&&!p.route&&!p.course&&!p.movement&&!p.inference&&
  ['response','responseTo','activation'].includes(p.relation);
export const authorityCounts=()=>Object.fromEntries(
  'proposals likely demonstrated both unsupported ambiguous single recognized unverified advanced aligned rival frozen ready competing stale prohibited remapped protected proposed switched executed denied missed arrived incomplete introduced pending earned other stopped alternate'.split(' ').map(k=>[k,0]));

export function qualification(p,level){
  if(!p||!p.stable||!p.distinct)return;
  const {proof}=p.t;
  if(proof.learned&&p.established)return 'demonstrated';
  if(level==='continuation'&&proof.learned&&proof.retained)return 'advanced';
  if(level==='adjacent'&&p.established&&proof.retained&&p.other.length&&p.t.suffix<=2)return 'adjacent';
}

export class RouteAuthority{
  constructor(level){
    this.level=level;this.counts=authorityCounts();this.boundary();
  }
  boundary(){
    this.open=undefined;
    this.mistakes=new Set();
  }
  eligible(q){
    const kind=qualification(q,this.level);
    const body=q&&q.subject;
    const consistent=!!q?.rule&&body.p.every((u,i)=>u+q.rule.vector[i]===q.t.expected[i]);
    return consistent&&kind;
  }
  admit(study,menu,receipt){
    const q=routeEvidence(study,menu);
    receipt.considered++;
    if(!q||!this.eligible(q)){receipt.unproven++;return false}
    if(this.mistakes.has(q.t.subject)){receipt.invalidated++;return false}
    receipt.admitted++;
    if(q.t.terminal)receipt.direct++;
    if(q.t.proof.retained)receipt.continued++;
    return true;
  }
  decide(study,plan,available,menu,tried,realize,protectedChoice){
    this.open=undefined;
    const q=routeEvidence(study,menu),r=this.counts;
    if(!q)return;
    r.proposals++;
    const t=q.t,c=t.command,kind=this.eligible(q);
    if(!q.distinct)r.ambiguous++;
    if(!q.other.length)r.single++;
    if(t.proof.learned)r.likely++;
    if(q.established)r.demonstrated++;
    if(t.proof.learned&&q.established)r.both++;
    if(!q.stable)r.unsupported++;
    if(!kind){r.unverified++;return}
    r.recognized++;
    if(t.proof.retained)r.advanced++;
    if(!plan||!move(plan.command.d)||!available?.length){r.frozen++;return}
    const rival=available.find(a=>a.study===study&&a.trialInference===t&&Number.isFinite(a.utility));
    if(!rival){r.frozen++;return}
    const input=realize(c,rival),prior=realize(plan.command,plan);
    if(input.d!==c.d||prior.d!==plan.command.d){r.remapped++;return}
    const same=opKey(prior)===opKey(input);
    if(same)r.aligned++;else r.rival++;
    const earlier=study.grammar.past.actor.signature;
    const question={study,kind,t,earlier,same,input,prior,selected:false};
    this.open=question;
    if(same)return;
    if(protectedChoice){r.prohibited++;return}
    if(this.mistakes.has(t.subject)||tried(c)){r.stale++;return}
    if(!free(plan)){
      r.competing++;
      if(this.level!=='adjacent'||!tried(plan.command)||plan.inference?.terminal){
        r.protected++;return;
      }
    }
    r.ready++;
    if(this.level==='audit')return;
    r.proposed++;r.switched++;
    question.selected=true;
    return {choice:rival,proof:{rule:kind,subjectLearned:t.proof.learned,price:t.suffix,
      established:q.established,retained:t.proof.retained,alternatives:q.other.length,
      margin:rival.utility-plan.utility}};
  }
  observe(command,n,credit,failed){
    const q=this.open,r=this.counts;
    this.open=undefined;
    if(!q)return;
    if(opKey(q.input)!==opKey(command)){
      if(q.selected)r.denied++;
      if(credit)r.alternate++;
      return;
    }
    if(q.selected)r.executed++;
    if(credit){
      if(q.selected)r.earned++;
      else r.other++;
      return;
    }
    if(failed){r.stopped++;this.mistakes.add(q.t.subject);return}
    if(!n){r.pending++;return}
    if(q.t.terminal){
      r.missed++;this.mistakes.add(q.t.subject);
    }else{
      const stayed=n.objects.some(o=>o.signature===q.earlier);
      if(!stayed&&q.study.effect(n,q.t)){
        r.arrived++;if(q.selected)r.introduced++;
      }else{
        r.incomplete++;this.mistakes.add(q.t.subject);
      }
    }
  }
}
