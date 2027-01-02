import {sameCommand} from '../../factors/scene.mjs';
import {locate,verifyField} from './cohort-surfaces.mjs';
import {advance,interactions,propose,discrepancy} from './oriented-interactions.mjs';
import {solve} from './diminishing-plans.mjs';
import {generation} from './generation.mjs';

const need=x=>discrepancy(x.goal,x.state);
export function perceive(s,menu,g,options={}){
  const x=locate(s,menu,g);
  if(!x)return;
  x.goal=options.ignoreCoverage?{exact:x.register.current.slice(0,1)}:x.register.target;
  if(!need(x))return;
  return {...x,mode:'cohorts',
    features:['two-representations','separate-readout','accessible-intervention',
      'translated-subsets','aligned-sites','common-vocabulary'],
    report:{relation:'registration',readings:[need(x)],requirements:[0],
      witnesses:[x.sites[x.bodies[0].site]],maintain:false}};
}

export function reanchor(x,s,menu,cost){
  const g=generation(cost,'check-correspondence');
  if(!x.failed&&(!menu.includes(6)||!verifyField(s,x,x.state,g)))x.failed='cohort-unconfirmed';
  return {continuing:!x.failed,work:g.stats,...x.failed&&{stop:x.failed}};
}

function establish(x,cost,allows,g,options,why){
  const hypotheses={
    keep:!allows('contact','erode'),stationary:!allows('contact','displace'),
    physical:!!options.physicalAxes,ignoreHints:!!options.blindToSignals,
    all:!!options.unboundedReach,
    near:options.commonReach||!allows('continuation','free-space'),
    stay:options.noLinkedExit||!allows('correspondence','same-endpoints'),
    static:options.fixedAttribute||!allows('impression','receive')
  };
  x.library=propose(x,g,hypotheses);
  why.ground={basis:hypotheses.physical?x.physical:x.basis,
    reference:x.reference.length,count:x.sites.length,classes:x.units,
    register:x.register.current,target:x.goal,hints:x.hints.map(v=>v.site),
    distinct:x.bodies.filter(t=>t.distinct!=null).map(v=>v.site),pairs:x.pairs,
    sources:x.sources.map(t=>[t.site,t.c]),hypotheses,
    variants:x.library.map(v=>({reach:v.rules.reach,possible:v.edges.length,
      contrary:v.absent,unmarked:v.extra,penalty:v.penalty}))};
}

function form(x,current,remaining,cost,g,options,why){
  const tests=why.tests=[];
  for(const v of x.library){
    // Do not spend the verification reserve on more attractive
    // trajectories of a law already contradicted by observations.
    if(v.denied)continue;
    const reserve=2*x.sites.length*(x.area+10)*Math.min(remaining,current.units.length*2);
    const result=solve(v,current,x.goal,cost,remaining,{reserve,reverse:options.reverseTraversal,
      first:options.firstPath,focus:!options.noFocusPreference});
    const {best,stats}=result;
    tests.push({law:v.rules.reach,...stats,price:best?.price??null});
    if(!best){
      if(stats.cut)break;
      continue;
    }
    const script=[];
    let s=current;
    if(!g.spend('formed',best.price*(current.units.length+4),1))return;
    for(const step of best.steps){
      if(!step.focus){
        s={active:step.from,units:s.units};
        script.push({type:'bind',at:step.from,s});
      }
      s=advance(s,step);
      script.push({type:'act',at:step.spot,s,step});
    }
    x.plan={variant:v,script,offset:0};
    return;
  }
}

const click=(x,k)=>({d:6,p:x.sites[k]});
const sort=vs=>vs.toSorted((a,b)=>a-b);
function contrasts(x,next,g){
  const variants=[];
  for(const v of x.library){
    if(v.denied)continue;
    const edges=interactions(v.routes,next,v.rules,n=>g.spend('links',n));
    if(!edges)return;
    const offered=sort(edges.filter(t=>t.focus).map(t=>t.spot));
    variants.push({law:v.rules.reach,offered});
  }
  return variants;
}

export function construct(x,r,{remaining,cost},allows,g,options,why){
  if(x.failed||cost.available<3){why.stop=x.failed??'insufficient-comparison';return}
  if(!x.library)establish(x,cost,allows,g,options,why);
  if(!x.library)return;
  if(!x.plan)form(x,x.state,remaining,cost,g,options,why);
  if(!x.plan){why.stop='no-complete-transition-chain';return}
  const {script,offset,variant}=x.plan;
  if(offset>=script.length||remaining<script.length-offset||variant.denied)return;
  const {type,at,s,step}=script[offset];
  const finish=!discrepancy(x.goal,s);
  const variants=finish?[]:contrasts(x,s,g);
  if(!variants||!g.spend('formed',s.units.length*2+script.length+variants.length,1))return;
  const evidence={type,focus:s.active,units:s.units.map(v=>[v.site,v.color,v.distinct??null]),
    finish,step:step??null,variants,rule:variant.rules.reach,offset};
  why.planned=evidence;
  const effect='reconcile-collection';
  const command=click(x,at);
  x.projection={command,finish,effect,evidence,next:s};
  const steps=options.oneContact?[command]:script.slice(offset).map(p=>click(x,p.at));
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps,earliest:steps.length,
    ...options.privateScope&&{shared:1},
    basis:[{id:r.id,operation:effect,remaining:r.law.missing,expected:evidence}],
    done:[r.law.missing],info:[{in:1,test:r.law.test}],exposure:0,
    sideEffects:['wrong-association','unrecognized-offer'],terminal:finish,revalidated:offset>0};
}

export function anticipate(x,scene,command,cost){
  const p=x.projection;
  if(!p||!sameCommand(command,p.command)||!cost.assess(0,p.next.units.length*2+2))return;
  return {owned:true,command,view:{change:p.finish?'credit':p.effect,
    expected:p.evidence,rival:'current-location-is-final'}};
}

export function reflect(x,before,after,t,cost,options){
  const p=x.projection,g=generation(cost,'verify-cohort');
  const actual=p&&!p.finish&&after&&verifyField(after,x,p.next,g);
  if(!actual){
    x.failed='unverified-collection';
    return {status:after?'contradicted':'unmeasured',work:g.stats,stop:x.failed};
  }
  const rejected=[];
  if(actual.active!=null&&!options.ignoreOpportunities){
    for(const {law,offered}of p.evidence.variants){
      if(!g.spend('comparisons',offered.length+actual.revealed.length+1))break;
      if(offered.join('/')===actual.revealed.join('/'))continue;
      x.library.find(v=>v.rules.reach===law).denied=true;
      rejected.push(law);
    }
  }
  x.state=p.next;
  const revised=x.plan.variant.denied;
  if(revised)x.plan=null;
  else x.plan.offset++;
  x.report.readings=[need(x)];
  return {status:revised?'contradicted':'confirmed',actual,work:g.stats,
    revision:{rejected,replan:!!revised}};
}
