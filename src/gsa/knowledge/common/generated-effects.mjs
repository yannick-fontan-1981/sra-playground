// Join a missing effect to the local repertoire. The current observation,
// visible ledger and the demand live before any generated candidate.
import {affordances,at,supports,checkEffect} from './site-affordances.mjs';
import {resolveEffects} from './effect-methods.mjs';
import {realizeGraph} from './proof-order.mjs';
import {explore} from './surface-search.mjs';
import {reaches} from './motion-bounds.mjs';

export function situation(x,need,ctx,settings={}){
  const d=need.demand;
  const stock=settings.hideStock?null:d.inventory;
  const role=settings.hideRoles?null:x.state.agents.length;
  const margin=settings.hideTime?null:ctx.remaining;
  const live=settings.hideDoubt?null:x.laws.map(t=>t.length);
  const conflict=stock===null?null:d.required==null?null:d.required>stock;
  const inquiry=live===null?null:need.task.law.sample!=null;
  // This is a routing judgement. Lack of a measured contrast leaves a
  // proof open. The fallback and all hard resource checks still apply.
  const cause=inquiry?'measurement-pending':conflict===null?'missing-bound':
    !conflict?'ordinary-possible':margin!=null&&margin<2?'no-recovery':'deficit';
  return {reason:cause,sites:need.sites,required:d.required,stock,
    visible:stock===null?null:x.state.crates.length,role,margin,live,inquiry,
    evidence:'assumed-walking-bound',deadline:'before-consuming-a-support',
    revise:['different-stock','new-position','altered-control','other-goal']};
}

export function generate(g,x,need,ctx,ledger,settings,supplied){
  const {cost}=ctx;
  const current=situation(x,need,ctx,settings);
  const entry=ledger.stats.affinity={current};
  if(!settings.systematic&&current.reason!=='deficit'){
    entry.stop='defer';return;
  }
  if(ledger.stats.cut||cost.available<6||cost.budget.walks<2||!cost.budget.search||need.sites.length>8){
    entry.stop='protected-budget';return;
  }
  const goal=at('participant',need.sites);
  const make=()=>{
    // Provided coupling is available solely in its explicit control.
    if(supplied)return supplied(g,x,need,ctx,ledger,settings);
    const providers=affordances(g,x,need,ctx.menu,settings);
    return resolveEffects({goal,providers,evident:f=>supports(f,x.state),
      capacity:need.stock.available.length,remaining:ctx.remaining,cost,keep:6,
      reverse:settings.reverseProviders,loose:settings.hideRoles,
      horizon:settings.probePotential?(settings.observePotential?'observe':
        settings.partialPotential?'partial':'combined'):null,
      masked:settings.hideStock,greedy:settings.cheapProof});
  };
  const timed=ctx.methods??(fn=>fn());
  const before=cost.report();
  const r=timed(make);
  const after=cost.report();
  entry.preparation={branches:after.branches-before.branches,
    edges:before.left.edges-after.left.edges,tests:before.left.tests-after.left.tests};
  if(!r){entry.stop='no-given-link';return}
  entry.graph=r.proof;
  if(!r.selected||r.selected.length<=1){entry.stop=r.proof.stop??'no-composition';return}
  // A proposed product can be reachable by ordinary means even when
  // the initial goal is not. The extra ordering earns its cost only if
  // a producer of an input is itself blocked by a missing premise.
  const last=r.selected.at(-1);
  const obstructed=r.selected.filter(t=>t!==last&&t.requires.some(f=>!supports(f,x.state)));
  entry.reopen=obstructed.map(t=>t.effect);
  if(!obstructed.length&&!settings.unprotected){entry.stop='direct-inputs';return}
  if(!r.selected.every(t=>checkEffect(g,x.state,t.observation,ledger))){
    entry.stop='local-effect-not-confirmed';return;
  }
  const h=timed(()=>realizeGraph(goal,r.selected,g,x,ctx,ledger,entry,settings));
  if(!h||ledger.stats.cut||!ledger.open()){entry.stop=entry.suspend??'no-executable-order';return}
  const found=explore(g,x,x.laws,ctx,ledger,settings,h,s=>reaches(s,need.sites));
  entry.legs=found?.legs.length??0;
  if(!found)entry.stop=ledger.stats.cut??'no-route';
  return found?.legs;
}
