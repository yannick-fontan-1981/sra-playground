import {forecastVisit,checkVisit} from './itinerary-feedback.mjs';
import {Traversals} from './traversals.mjs';
import {journeyCounts} from './journey-study.mjs';
import {alternativesAt} from './path-options.mjs';
import {coveragePrice,priceSummary} from './visit-costs.mjs';
// A candidate course is conditional. A simultaneous hypothesis can
// borrow an observation without taking control of the gesture. Revoke
// the unapplied suffix as soon as its local prediction fails.
import {proposals,changed} from './visits.mjs';
import {proposals as junctions,measured} from './junctions.mjs';
import {planEvidence} from './plan-tests.mjs';
import {observeProcess,resume,operationTest,operate} from './propagation.mjs';
import {locus,sameCommand as matches} from './scene.mjs';
import {token} from './pursuit.mjs';
import {Prescribed} from './prescribed.mjs';
import {Symbols} from './symbols-in-use.mjs';
import {network,reroute,checkNetwork} from './network.mjs';

const theory=p=>p.proof.role??(p.proof.sense?p.proof.law+'/'+p.proof.sense:p.proof.law);
export function effect(s,n,step){
  if(!n||s.w!==n.w||s.h!==n.h)return;
  if(!changed(s.rows,n.rows,step.box))return false;
  if(step.stable?.some(b=>changed(s.rows,n.rows,b)))return false;
  if(step.ports){
    const {bg,after,exact}=step.ports;
    return measured(n,step.box,bg,exact)?.every((v,i)=>v===after[i])??false;
  }
  if(step.sites)return step.sites.every(([x,y])=>s.rows[y][x]!==n.rows[y][x]);
  if(step.into!=null){
    const [x,y]=step.command.p;
    return n.rows[y][x]===step.into;
  }
  return true;
}

// A diverted gesture is not necessarily wasted. Accept it only when
// the independent catalogue, control and acquired set agree on it.
export function redirect(p,s,n,c,left,ref){
  const model=p.product,state=p.expected;
  const row=model.edges[state.path.at(-1)].filter(t=>matches(t.command,c));
  if(row.length!==1)return;
  const [step]=row;
  const forecast=forecastVisit(s,state,step);
  if(!forecast||!effect(s,n,step))return;
  const response=checkVisit(n,state,forecast,step,true);
  if(!response?.compatible)return;
  const plan=coveragePrice(model,state.path,{remaining:left,limit:5000});
  if(!plan)return;
  const proof=priceSummary(plan);
  if(plan.path?.length){
    p.repaired={ref,from:step.to,price:proof};
    p.steps=plan.path;p.demonstration=undefined;
    p.from=step.to;p.previous=ref;p.confirmed++;
  }
  return proof;
}

// The promised observation must be the same during comparison and
// when registering the actual test with the public evidence ledger.
export function coursePledge(p){
  if(p.live?p.live.terminal:p.steps.length===1&&!p.trial)return 'allObligations';
  return p.live?p.live.predicate??'symbolProgress':'localEffect';
}

export class Courses{
  constructor(options){
    this.options=options;
    this.experience=new Map();
    if(options.journeys)this.journeys=journeyCounts();
    if(options.traversalTests)this.traversals=new Traversals(!!this.journeys);
    this.cases=new Map();
    if(options.prescribedTests)this.prescribed=new Prescribed(options);
    if(options.glyphs||options.exemplar)this.symbols=new Symbols(options);
    this.boundary();
  }
  boundary(){this.pool=undefined;this.offers=[];this.symbols?.boundary();this.prescribed?.boundary()}
  progressing(left){
    return this.prescribed?.streak>0||this.symbols?.streak>0||this.pool?.some(p=>p.confirmed>0&&p.steps.length>0&&p.steps.length<=left);
  }
  revoke(preserve=false,remember){
    this.prescribed?.boundary();
    const active=preserve&&this.symbols?.active;
    this.pool=[];this.offers=[];
    if(remember&&this.symbols?.active?.scale){
      this.symbols.past=remember;
      this.symbols.streak=0;
      return;
    }
    this.symbols?.boundary();
    if(active?.lines)this.symbols.active=active;
  }
  offer(s,menu,left,plans,counter){
    if(this.options.noPlan)return;
    if(!this.pool){
      const batch=proposals(s,menu,left,this.options,this.traversals,this.journeys);
      if(this.options.balance)batch.push(...junctions(s,menu,left,this.options));
      this.pool=batch.map(p=>({...p,confirmed:0,source:s.observation}));
      if(this.options.relative!==false&&!this.options.noNetwork){
        for(const p of this.pool.filter(t=>t.trial)){
          const cache=this.options.noCourseLearning||this.options.noControlMemory||this.options.noSignalRecall?
            new Map():this.cases;
          const net=network(s,{inputs:p.trial.addresses,feedback:p.proof.feedback},cache,this.options);
          if(net){p.net=net;net.budget=left;if(!reroute(p,left))delete p.net}
        }
      }
    }
    this.offers=[];
    this.residual=left-1;
    const candidates=this.pool.slice();
    // Open-loop routes have a stored suffix. An interactive course
    // carries only its next binding and replans from new evidence.
    const interactive=(owner,live)=>{
      if(!live)return;
      candidates.push({live,owner,steps:[{command:live.command,to:live.proof.to,box:live.box}],
        source:s.observation,from:live.proof.from,previous:live.proof.previous,
        confirmed:owner.streak,support:live.support,
        proof:{...live.proof,remaining:live.remaining}});
    };
    interactive(this.symbols,this.symbols?.propose(s,menu,left,counter));
    interactive(this.prescribed,this.prescribed?.plan(s,menu,left));
    for(const p of candidates){
      if(!p.steps.length||p.steps.length>left)continue;
      const estimate=p.travel?.forecast(p.steps);
      const journey=p.travel?.reprice(p,estimate,left,menu)??estimate;
      const step=p.steps[0],{command}=step;
      if(!menu.includes(command.d))continue;
      const t=command.p&&locus(s,command.p);
      const route=p.steps.map(a=>token(a.command));
      const prior=p.live||p.trial&&this.options.noControlMemory?undefined:this.experience.get(theory(p));
      // A singleton on the response side has no alignment evidence
      // of its own. Require an earlier success with this input relation.
      if(p.trial){
        if(p.trial.requiresExample&&!prior?.yes)continue;
        step.into=p.trial.values[step.factor][step.ordinal];
      }
      const repetition=prior?Math.log2((1+prior.yes)/(1+prior.no)):0;
      // Pay for an unexplained degree of freedom. Prior successes can
      // only reinforce a fresh binding that satisfies this observation.
      const strength=Math.log2(1+p.support)+Math.log2(1+p.confirmed)+repetition+(p.proof.belief??0);
      const visit=p.steps.length>1?forecastVisit(s,p.expected,step):undefined;
      const price=p.product&&p.expected&&coveragePrice(p.product,p.expected.path,
        {remaining:left,suffix:p.steps,limit:1600});
      const access=p.navigation&&alternativesAt(p.navigation,p.expected,menu,step,left);
      if(price?.feasible===false||access?.viable===false)continue;
      const course={...this.options.readDenials&&{pledge:coursePledge(p)},visit,alternate:access?.alternate,relation:'itinerary',command,terms:t?[t]:[],route,
        utility:1+strength,course:p,receipt:{...p.proof,...journey&&{journey},
          ...price&&{price:priceSummary(price),afterInterruption:p.repaired},...access&&{access},
          ...p.process&&{flow:p.process.route[0].effect,correction:p.process.correction,
            ...this.options.programTests&&{assembly:planEvidence(p.steps.map(v=>v.command),{
              initial:p.process.route[0].before,advance:(s,k)=>operate(p.process.cfg,s,k),
              accept:s=>s.show.complete
            })},
            ...this.options.comparisons&&{contrast:operationTest(p.process,step,menu)}},source:p.source,previous:p.previous,
          from:p.from??p.proof.start,to:step.to,scope:step.box,...visit&&{visit},fixed:step.stable,into:step.into,ports:step.ports,sites:step.sites,
          confirmed:p.confirmed,prior:prior&&{...prior},support:p.support}};
      this.offers.push(course);plans.push(course);
    }
  }
  bind(plan,project,ask,facts,s){
    const p=plan.course;
    if(!p)return;
    const step=p.steps[0];
    const claim=coursePledge(p);
    if(p.live?p.live.terminal:p.steps.length===1&&!p.trial){
      ask(claim,plan.terms[0],true,'a different condition is still necessary',()=>false);
      facts.at(-1).credit=true;
    }else if(p.live)project(claim,plan.terms[0],true,
      p.live.rival??'another symbol is requested or the position fails to advance',p.live.test);
    else project(claim,plan.terms[0],true,
      'the selected site stays put or another coordinate is changed',n=>effect(s,n,step)&&checkVisit(n,p.expected,plan.visit,step)?.compatible!==false);
  }
  observe(s,n,c,credit,ref,plan,film){
    if(!this.offers.length&&!this.pool?.length)return;
    const readings=[];
    const keep=[];
    const experiment=this.prescribed?.observe(c,n,credit,this.options.noFilmEvidence?undefined:film,ref);
    if(experiment)readings.push({law:'prescribed',selected:plan.course?.owner===this.prescribed,ref,experiment});
    for(const offer of this.offers){
      const p=offer.course,step=p.steps[0],selected=p===plan.course;
      if(p.owner&&p.owner===this.prescribed)continue;
      const equivalent=!!offer.alternate&&matches(offer.alternate,c);
      if(!matches(step.command,c)&&!equivalent){
        if(p.travel&&!p.product&&n&&!credit){
          const redirected=p.travel.redirect(p,c,n,this.residual,ref);
          if(redirected){
            readings.push({law:theory(p),selected:false,ref,redirected});
            keep.push(p);
            continue;
          }
        }
        if(p.product&&p.expected?.table&&n&&!credit){
          const fresh=redirect(p,s,n,c,this.residual,ref);
          if(fresh){
            readings.push({law:theory(p),selected:false,ref,residual:fresh});
            if(fresh.feasible&&fresh.cost>0)keep.push(p);
          }
        }
        const shared=p.live?.share?.(c,n,credit,ref);
        if(shared)readings.push({law:theory(p),selected:false,ref,shared});
        // A failed probe on the wrong row leaves the competing
        // interpretation open if its proposed inputs are unchanged.
        if(p.trial&&n&&!credit&&plan.course?.trial&&
           p.trial.addresses.every(b=>!changed(s.rows,n.rows,b)))keep.push(p);
        if(p.process&&!credit&&n){
          const path=resume(p,c,n,this.residual,measured);
          if(path){
            p.steps=path.steps;
            p.process={...p.process,route:path.route,correction:{ref,steps:path.steps.length,effect:path.effect}};
            p.previous=ref;
            keep.push(p);
          }
        }
        continue;
      }
      const law=theory(p);
      if(p.live){
        const confirmed=this.symbols.observe(p.live,n,credit,ref,film);
        readings.push({law,selected,done:p.live.terminal,confirmed,ref,...p.live.result&&{joint:p.live.result},
          ...p.live.identity&&{identity:p.live.identity}});
        continue;
      }
      const done=p.steps.length===1&&!p.net;
      const visit=!credit&&offer.visit?checkVisit(n,p.expected,offer.visit,step,true):undefined;
      const flow=p.process&&observeProcess(p.process,n,credit,this.options.noFilmEvidence?undefined:film,measured);
      const confirmed=flow?.compatible===false?false:credit?(done||!!p.trial):(!done||!!p.trial)&&effect(s,n,step)&&visit?.compatible!==false;
      p.travel?.observe(p,step,n,credit,offer.receipt.journey,confirmed);
      const networkCheck=checkNetwork(p.net,p.proof.network?.next,n,credit,confirmed,this.options.noFilmEvidence?undefined:film);
      const learned=credit&&done&&confirmed&&p.demonstration&&p.confirmed+1===p.demonstration.length&&
        this.traversals.accept(p.product.domains,p.demonstration,ref);
      readings.push({law,selected,done,confirmed,ref,...equivalent&&{equivalent},...learned?.length&&{learned},...visit&&{visit},...networkCheck&&{network:networkCheck},...flow&&{flow}});
      if(!this.options.noCourseLearning&&(credit||!confirmed)){
        const h=this.experience.get(law)??{yes:0,no:0};
        if(credit&&confirmed)h.yes++;else h.no++;
        h.ref=ref;
        this.experience.set(law,h);
      }
      if(confirmed&&!credit&&n&&!done){
        if(p.trial){
          const [x,y]=step.command.p;
          p.trial.values[step.factor][step.ordinal]=n.rows[y][x];
        }
        p.confirmed++;p.previous=ref;p.from=step.to;
        p.steps.shift();
        if(p.process)p.process.route.shift();
        if(p.net){
          if(networkCheck?.lost||!reroute(p,p.net.budget-p.confirmed))continue;
        }
        keep.push(p);
      }
    }
    this.pool=keep;this.offers=[];
    if(readings.length)return readings;
  }
}
