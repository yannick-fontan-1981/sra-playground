// A missing effect is a question for a particular participant. Project
// only the participants read by an operation. No earlier study supplies
// a scene, candidate plan, action label or success record to this one.
import {move} from './scene.mjs';
import {wins,identify} from './processes.mjs';
import {route,estimateTravel,rankRoutes} from './routes.mjs';
import {approachCondition,frameCondition,answerCondition,exposureLimits,resumeSearch} from './condition-approach.mjs';
import {possiblePlan} from './possible-plan.mjs';
import {commonProbe,probeBounds} from './common-probe.mjs';
import {RoleDynamics,publicOperation,commandOf,projection,codeOf} from './role-dynamics.mjs';
import {carry,recoverLayout,alternativeBinding,bindingReply} from './role-revision.mjs';

const fields='begun missed framed constructed ambiguous limited solved plans attempted tests projected predictions clear contrasts offered used approved selected approached asked read confirmed refused eliminated fixed reopened missing ended forgotten resumed broken observed foreign contributed tentative repeated goal onPlan inherited restored rivals replaced recalibrated renewed deferred blocked explicit exposed partial branches composed merged splits mixed opportunities covered needed unavailable mismatch seeking approachedCondition formulated performed competing imagined recovered propagated unexpected relaunched openedGoal';
export const coupledCounts=()=>Object.fromEntries(fields.split(' ').map(k=>[k,0]));
export const effort=Object.freeze({search:60000,batch:12000,tests:12288,probes:12,walks:8,branches:300000});
const key=m=>JSON.stringify([identify(m.state),m.live.map(list=>list.map(codeOf)),
  m.g.conditions.map(c=>[c.plates,c.op,c.linked.map(t=>[t.i,t.reversed])])]);
const control=(menu,op)=>menu.includes(op<0?6:op);
const doubtful=m=>m.live.some(ops=>ops.length>1);
function choices(s,menu){
  const actions=menu.filter(d=>move(d)||d===5);
  if(menu.includes(6))for(const [i]of s.agents.entries())if(i!==s.turn)actions.push(-1-i);
  return actions;
}
function together(m,menu,avoid){
  return {
    identify,goal:s=>wins(m.g,s),
    actions:s=>choices(s,menu),
    allow:(s,d,path)=>!!path.length||!avoid?.has(d),
    *project(s,d){
      for(const op of move(d)?m.live[s.turn]:[{}])yield projection(m.g,s,d,op);
    }
  };
}

// Try representatives lazily. All surviving explanations will still
// be checked before committing the first uncertain operation.
function* alternatives(live){
  const n=Math.max(...live.map(list=>list.length));
  for(let j=0;j<n;j++)yield live.map(list=>list[j%list.length]);
}
const planned=(forecast)=>forecast.indices.map(i=>forecast.projections[i].state);
const agreed=states=>states.every(s=>identify(s)===identify(states[0]));
const possible=(forecast,state)=>planned(forecast).some(s=>identify(s)===identify(state));

export class CoupledOperations{
  constructor(counts=coupledCounts(),options={}){
    this.stats=counts;this.options=options;this.boundary();
  }
  boundary(){
    this.seen=new Map();this.budget={...effort};
    this.begun=false;this.model=this.pending=this.plan=undefined;
    this.image=this.menu=undefined;this.rivals=0;
    this.accessMap=this.accessScene=undefined;
    this.asked=new Set();this.enquiries=0;this.received=false;this.witnessed=false;this.unfinished=false;
  }
  start(g,prior){
    this.begun=true;
    const t=this.stats;t.begun++;
    if(!g){t.missed++;return}
    const {separate,calibrate}=this.options;
    const m=this.model=new RoleDynamics(g,{prior,separate,calibrate});
    if(this.options.shareAccess)this.accessMap=g.m;
    if(prior)t.inherited+=m.live.filter((list,i)=>m.candidates[i].length>list.length).length;
    t.framed++;
    t.constructed+=m.live.reduce((n,a)=>n+a.length,0);
    if(doubtful(m))t.ambiguous++;
  }
  investigate(menu,left,avoid){
    const m=this.model,t=this.stats,b=this.budget;
    if(doubtful(m)&&!this.options.noProbe&&b.tests>0&&b.probes>0){
      b.probes--;t.attempted++;
      const r=commonProbe(m.state,together(m,menu,avoid),{remaining:left,
        bounds:{...probeBounds,tests:Math.min(probeBounds.tests,b.tests)}});
      b.tests-=r.meter.tested;t.tests+=r.meter.tested;
      if(r.meter.limited)t.limited++;
      if(r.path){
        if(r.status==='test')t.plans++;else t.solved++;
        return {path:r.path,intent:r.status,uncertain:false};
      }
    }
  }
  compose(menu,left,avoid){
    const m=this.model,t=this.stats,b=this.budget;
    if(!doubtful(m)||!b.search||!b.walks||!b.branches)return;
    const {g,state}=m;
    const estimate=estimateTravel(g,state,m.live.map(x=>x[0]),rankRoutes(g,state),1.5,false);
    const {path,status,assumptions,meter}=possiblePlan(state,m.live,{
      identify,goal:s=>wins(g,s),
      actions:s=>choices(s,menu),
      allow:(s,d,first)=>!first||!avoid?.has(d),
      depends:(s,d)=>move(d)?s.turn:undefined,
      project:(s,d,law)=>projection(g,s,d,law??{}),
      estimate
    },{remaining:left,limit:Math.min(b.search,effort.batch),transitions:Math.min(90000,b.branches)});
    b.walks--;b.search-=meter.expanded;b.branches-=meter.steps;
    t.projected+=meter.expanded;t.branches+=meter.steps;t.composed++;
    t.merged+=meter.same;t.splits+=meter.split;
    if(meter.cut)t.limited++;
    if(!path?.length)return;
    const uncertain=status==='conditional';
    if(uncertain){
      t.tentative++;t.deferred++;
      if(new Set(assumptions.map(x=>x.index)).size>1)t.mixed++;
    }else t.solved++;
    return {path,intent:'plan',uncertain,assumptions};
  }
  seek(menu,left,avoid){
    const {options,model,asked,budget:b,stats:t}=this;
    if(!options.seek||this.enquiries>=exposureLimits.questions)return;
    const request=approachCondition(model,asked,options.seek,{menu,left,avoid,actions:choices,budget:b});
    if(!request)return;
    this.enquiries++;t.seeking++;
    const {plan,meter}=request;
    b.walks--;b.search-=meter.expanded;b.branches-=meter.steps;
    t.projected+=meter.expanded;t.branches+=meter.steps;
    t.merged+=meter.same;t.splits+=meter.split;
    if(meter.cut)t.limited++;
    if(plan)t.approachedCondition++;
    return plan;
  }
  resolve(menu,left,avoid){
    const m=this.model,t=this.stats,b=this.budget;
    if(this.unfinished){
      this.unfinished=false;
      const renewed=this.seek(menu,left,avoid);
      if(renewed)return renewed;
    }
    const initial=!this.options.defer&&this.investigate(menu,left,avoid);
    if(initial)return initial;
    const open=doubtful(m);
    if(this.options.compose&&open&&!this.options.reserveComposition){
      const plan=this.compose(menu,left,avoid);
      if(plan)return plan;
    }
    let attempts=0,tried=false;
    for(const rules of alternatives(m.live)){
      if(this.options.reserveComposition&&open&&attempts++>=1)break;
      if(!b.search||!b.walks){t.limited++;break}
      b.walks--;
      const after=resumeSearch(this);
      const limit=Math.min(effort.batch*(after?.scale??1),b.search);
      const r=route({...m.g},m.state,rules,left,{limit,avoid,menu,singlePass:true,
        order:after?.order,investigate:after?.investigate,retainProgress:after?.retainProgress});
      b.search-=r.expanded;t.projected+=r.expanded;
      if(r.cut)t.limited++;
      if(!r.path?.length){
        if(this.options.seek&&this.options.early&&!tried){
          tried=true;
          const plan=this.seek(menu,left,avoid);
          if(plan)return plan;
        }
        continue;
      }
      const uncertain=doubtful(m);
      if(uncertain){
        t.tentative++;
        if(this.options.defer)t.deferred++;
      }
      const stage=!!after?.investigate&&!wins(m.g,r.path.at(-1).edge.state);
      if(!uncertain&&!stage)t.solved++;
      return {path:r.path.map(x=>x.command),intent:stage?'establish':'plan',uncertain,
        ...after&&{reconsider:this.options.reconsider},...r.intermediate&&{intermediate:true}};
    }
    if(this.options.reserveComposition&&open){
      const plan=this.compose(menu,left,avoid);
      if(plan)return plan;
    }
    if(this.options.seek&&!tried){
      const plan=this.seek(menu,left,avoid);
      if(plan)return plan;
    }
    if(this.options.defer&&open){
      t.blocked++;
      return this.investigate(menu,left,avoid);
    }
  }
  propose(s,menu,left,needed=true){
    if(!Number.isSafeInteger(left)||left<=0)return;
    this.stats.opportunities++;
    if(needed)this.stats.needed++;else this.stats.covered++;
    if(!this.begun){
      const {g,prior,recalled}=recoverLayout(s,menu,this.record,this.options);
      if(recalled)this.stats.restored++;
      this.start(g,prior);
    }
    if(this.options.shareAccess)this.accessScene=s;
    if(this.options.rebind){this.image=s;this.menu=menu}
    const m=this.model,t=this.stats;
    if(!needed){this.plan=undefined;return}
    if(!m){t.unavailable++;return}
    if(wins(m.g,m.state))return;
    const avoid=this.seen.get(key(m));
    if(this.plan&&(!control(menu,this.plan.path[0])||this.plan.path.length>left||avoid?.has(this.plan.path[0])))
      this.plan=undefined;
    const plan=this.plan??=this.resolve(menu,left,avoid);
    if(!plan)return;
    const op=plan.path[0];
    if(!control(menu,op)||avoid?.has(op)){t.repeated++;this.plan=undefined;return}
    const forecast=m.forecast(m.state,op);
    const states=planned(forecast);
    const common=agreed(states);
    const future=common?states[0]:undefined;
    const terminal=states.every(state=>wins(m.g,state));
    const phase=!common?'experiment':plan.intent==='test'||plan.intent==='reveal'?'approach':'projection';
    const command=commandOf(m.g,m.state,op);
    const proof={law:'coupled',phase,prior:false,remaining:plan.path.length,
      participants:m.live.length,role:m.state.turn,candidates:m.live.map(list=>list.length),
      operation:op,fields:forecast.local.different,uncertain:plan.uncertain,
      ...plan.intent==='reveal'&&{investigation:'condition'},
      ...plan.reconsider&&{reconsider:plan.reconsider,subgoal:plan.intent==='establish'},
      ...plan.intermediate&&{intermediate:true},
      ...plan.assumptions&&{requirements:plan.assumptions}};
    t.offered++;
    if(this.options.passive)return;
    const utility=phase==='projection'?3+Math.log2(1+plan.path.length)-(plan.uncertain?1:0):
      4+(forecast.local.separation??0);
    return {command,proof,terminal,utility,forecast,future,suffix:plan.path.length};
  }
  // Consume the command actually sent to the environment, even if a
  // different investigator chose it. Do this before seeing any return.
  prepare(c,ref){
    const m=this.model,t=this.stats;
    this.pending=undefined;
    if(!m)return;
    const op=publicOperation(m.g,m.state,c);
    if(op==null)return;
    const forecast=m.forecast(m.state,op);
    const rival=this.options.rebind&&this.rivals<4&&alternativeBinding(this.image,this.menu,m,op,this.options);
    if(rival){this.rivals++;t.rivals++}
    const question=this.options.seek&&frameCondition(m,this.asked,this.options.seek,forecast,this.budget.branches);
    if(question){
      t.formulated++;
      if(question.forecastLinks){
        t.imagined+=question.forecastLinks.attempted;
        t.competing+=question.forecastLinks.cases.length;
        this.budget.branches-=question.forecastLinks.attempted;
        t.branches+=question.forecastLinks.attempted;
      }
    }
    this.pending={c,forecast,rival,question};
    t.predictions++;
    if(forecast.local.status==='contrast')t.contrasts++;else t.clear++;
    return {ref,op,role:m.state.turn,hypotheses:forecast.models.length,
      fields:forecast.local.different,alternatives:forecast.local.groups,...question&&{condition:question.public}};
  }
  effect(n,trial){
    const m=this.model;
    const r=m?.read(n);
    return !!r&&possible(trial.forecast,r.state);
  }
  observe(s,n,c,credit,trial){
    let m=this.model;
    const t=this.stats;
    if(!m)return;
    const physical=this.pending;
    this.pending=undefined;
    const pending=physical&&physical.c.d===c.d&&(!c.p||physical.c.p?.[0]===c.p[0]&&physical.c.p?.[1]===c.p[1])
      ?physical:undefined;
    if(physical&&!pending)t.mismatch++;
    let forecast=pending?.forecast;
    const op=forecast?.op;
    const selected=!!trial&&op!=null&&op===trial.forecast.op;
    if(trial)t.used++;
    if(selected){
      t.selected++;
      if(this.received&&this.plan?.intent==='plan')t.relaunched++;
      if(trial.proof.phase==='experiment'){
        t.asked++;
        if(this.plan?.intent==='test')t.explicit++;
      }
      if(trial.proof.phase==='approach')t.approached++;
    }
    if(credit){
      t.ended++;
      if(selected)t.goal++;
      if(selected&&this.received)t.openedGoal++;
      if(selected&&trial.terminal)t.onPlan++;
      if(this.options.carry&&forecast&&planned(forecast).some(state=>wins(m.g,state)))this.record=carry(m);
      this.boundary();
      return {ok:true};
    }
    let read=m.read(n,pending?.c.p?s.rows:undefined);
    const rival=!read&&bindingReply(pending?.rival,n);
    if(rival){
      this.model=m=rival.model;
      read=rival.observation;forecast=rival.forecast;
      t.replaced++;
    }
    if(!read){t.missing++;this.model=this.plan=undefined;return {ok:false}}
    if(this.options.shareAccess)this.accessMap=read.map;
    const role=m.state.turn,before=key(m);
    const answer=!rival&&answerCondition(pending?.question,read,this.asked);
    const result=m.receive(forecast,read);
    if(answer){
      answer.exposed=result.revealed;
      answer.nominal=result.explained;
      if(answer.changed.length)t.performed++;
      if(!result.explained){
        t.unexpected++;
        if(answer.matching){t.recovered++;if(answer.depth>1)t.propagated++}
      }
      if(result.revealed&&answer.changed.length){
        this.received=true;
        this.witnessed=!!answer.matching&&!answer.nominal;
      }
    }
    t.observed++;
    if(!selected)t.foreign++;
    if(result.explained)t.confirmed++;else t.refused++;
    if(result.tested)t.read++;
    if(result.concurrent)t.recalibrated++;
    if(result.scope)t.renewed++;
    if(result.revealed)t.exposed+=result.revealed;
    if(result.invalid&&result.left<result.prior&&!result.explained)t.partial++;
    if(result.status==='reopened')t.reopened++;
    else if(result.left<result.prior){
      t.eliminated+=result.prior-result.left;
      if(result.left===1)t.fixed++;
      if(!selected)t.contributed++;
    }
    if(this.options.forget&&move(op)&&!result.scope){
      m.live[role]=forecast.models;
      t.forgotten++;
    }
    if(op!=null){
      if(!this.seen.has(before))this.seen.set(before,new Set());
      this.seen.get(before).add(op);
    }
    const accepted=!!selected&&!rival&&result.explained&&!trial.terminal;
    if(accepted)t.approved++;
    const progress=accepted&&trial.future&&!result.revealed&&!result.revised&&result.status!=='reopened'
      &&this.plan?.path.length>1;
    if(progress){
      this.plan.path.shift();t.resumed++;
      if(this.plan.assumptions)this.plan.assumptions=this.plan.assumptions.filter(t=>t.step>0)
        .map(t=>({...t,step:t.step-1}));
    }else{
      if(this.options.retry&&this.plan?.intent==='reveal'&&this.plan.path.length>1&&
         accepted&&!result.revealed&&!result.revised&&!answer?.changed.length&&
         result.left<result.prior)this.unfinished=true;
      if(this.plan?.path.length>1)t.broken++;
      this.plan=undefined;
    }
    if(this.options.rebind)this.image=n;
    return {ok:accepted,roleTest:result.status,remaining:result.left,...rival&&{rebound:true},...answer&&{condition:answer}};
  }
}
