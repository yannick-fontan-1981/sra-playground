// A plan can be revised at every step. Keep the original conditional
// claim alive across revisions so later success cannot be substituted for
// following the proposed route. One divergent action leaves it untested.
import {opKey} from './effects.mjs';

export function premise(plan){
  if(!plan.route?.length||plan.relation==='precondition')return;
  if(plan.field?.receipt.target){
    return plan.field.corroborated?'credited landmark':'distinctive candidate';
  }
  if(plan.repair)return 'compensation and resumed plan';
  if(plan.registration)return 'predicted registration';
  if(plan.transaction)return 'projection from an observed rewrite';
  if(plan.allocation)return 'predicted distribution';
  if(plan.instrumental)return 'previously accepted instrument';
  if(plan.agreement)return 'observed convergence';
  if(plan.relation==='coincidence')return 'coincident roles';
  if(plan.relation==='contact')return 'contact candidate';
}
export class Prospects{
  constructor(knowledge){
    this.knowledge=knowledge;this.open=[];
    this.counts={issued:0,verified:0,refuted:0,diverged:0};
  }
  report(){return {...this.counts,unresolved:this.open.length}}
  propose(plan,graph,ref){
    const basis=premise(plan);
    if(!basis)return;
    const path=plan.route.map(x=>opKey(Array.isArray(x)?{d:6,p:x}:{d:x}));
    if(path[0]!==opKey(plan.command))throw Error('Proposed action and projected path disagree');
    const subject='o'+plan.terms.at(-1).i;
    // A successful reference verifies its own projection only. Necessity
    // remains conditional on the model, never credited by that success.
    const omitted=plan.field?.receipt.exclusions;
    const assumptions=omitted?.filter(t=>t.first!=null).map(t=>({
      role:t.role,sites:t.sites,first:t.first,conclusion:t.status,
      ...t.via&&{replacement:t.via.length,within:t.within}
    }));
    const id=this.knowledge.expect({scope:ref,subject,relation:'satisfaction',object:path.length,
      when:{path,...assumptions?.length&&{assumptions}},
      alternative:'the objective is incomplete or another interaction is necessary'});
    this.knowledge.bind(graph,subject,id);
    this.counts.issued++;
    this.open.push({id,path,taken:0});
    return {id,basis,length:path.length};
  }
  observe(c,ref,credit){
    const action=c&&opKey(c),active=[],results=[];
    for(const p of this.open){
      if(action!==p.path[p.taken]){
        results.push({id:p.id,status:'diverged',taken:p.taken});
        this.counts.diverged++;
        continue;
      }
      p.taken++;
      if(!credit&&p.taken<p.path.length){active.push(p);continue}
      const right=credit&&p.taken===p.path.length,status=right?'verified':'refuted';
      const proof=this.knowledge.justify(p.id,right,{kind:'executed-prefix',ref,credit,steps:p.taken});
      this.counts[status]++;
      results.push({id:p.id,status,taken:p.taken,proof});
    }
    this.open=active;
    return results;
  }
}
