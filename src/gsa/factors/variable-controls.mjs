// A successful predicted outcome supplies a relation, a scale ratio,
// orientations and support evidence. Rebind the terms from the new
// picture. Do not transfer positions, action sequences or destinations.
import {unit} from './scene.mjs';
import {repairMotion} from './participant-revision.mjs';
import {compileField} from './role-field.mjs';
import {outcomeFrom,sceneBinding} from './participant-outcomes.mjs';
import {requestPlan,afterDemand,reviewReturn} from './demand-policy.mjs';
import {settleFork} from './conditional-refusal.mjs';
import {composeMotion} from './participant-plans.mjs';

export const motionCounts=()=>({learned:0,fields:0,attempts:0,expanded:0,relaxed:0,cut:0,
  direct:0,prepared:0,joint:0,reused:0,selected:0,switched:0,checked:0,contradicted:0,
  revised:0,interrupted:0,credit:0});
const sample=(s,f,i)=>s.label(f.points[i])?.color;
function colours(s,ctx,state){
  return state.places.map(i=>sample(s,ctx.field,i));
}
function matches(s,ctx,state){
  return state.places.every((p,i)=>sample(s,ctx.field,p)===ctx.colours[i]);
}
const compile=(ctx,signs=ctx.signs)=>compileField(ctx.field,signs,ctx.goals,ctx);
function correction(ctx,input,s){
  const {field,state,signs}=ctx;
  const members=field.groups[state.mode],axis=Number(unit[input][1]!==0);
  // Refine only the argument of the prediction just contradicted.
  // A frame change and a local reversal are distinct hypotheses.
  const changes=[members,...(members.length>1?members.map(i=>[i]):[])];
  for(const row of changes){
    const next=signs.map((pair,i)=>pair.map((d,j)=>j===axis&&row.includes(i)?-d:d));
    const r=compile(ctx,next).shift(state,{input})??state;
    if(matches(s,ctx,r))return {signs:next,state:r};
  }
  if(matches(s,ctx,state)){
    for(const i of members)ctx.forbidden.add(i+'/'+state.places[i]+'/'+input);
    return {signs,state};
  }
}
function command(field,from,op){
  return op.select==null?{d:op.input}:{d:6,p:field.points[from.places[field.groups[op.select][0]]]};
}

export class VariableControls{
  constructor(stats=motionCounts(),directOnly=false,fixedResponses=directOnly,extend=false,options={},demand,scope){
    this.scope=scope;
    this.demand=demand;
    this.options=options;
    this.extend=extend;
    this.stats=stats;this.directOnly=directOnly;this.fixedResponses=fixedResponses;
    this.support=0;
    this.reset();
  }
  reset(){this.context=undefined;this.open=true}
  offer(scene,menu,remaining,bodies){
    if(!this.open||!this.prior||!Number.isSafeInteger(remaining)||remaining<1)return;
    const s=scene.raw??scene;
    if(!this.context){
      this.context=sceneBinding(s,menu,this.prior,this.extend);
      if(!this.context){this.open=false;return}
      this.stats.fields++;
    }
    const ctx=this.context,{field,state}=ctx;
    if(!matches(s,ctx,state)){this.open=false;this.stats.interrupted++;return}
    const review=ctx.reviewDue&&ctx.steps?
      reviewReturn(compile(ctx),ctx,remaining,this.options,this.demand):undefined;
    if(review)this.stats.expanded+=review.expanded??0;
    if(!ctx.steps){
      const domain=compile(ctx);
      const {steps,method,meter}=this.demand&&!this.directOnly?
        requestPlan(domain,ctx,remaining,this.options,this.demand,this.scope):
        composeMotion(domain,state,{remaining,directOnly:this.directOnly});
      this.stats.attempts++;
      this.stats.expanded+=meter.expanded;this.stats.relaxed+=meter.work;
      this.stats.cut+=Number(meter.cut);
      if(!steps?.length){this.open=false;return}
      if(method==='established')this.stats.direct++;
      else if(method==='prepared'||method==='joint')this.stats[method]++;
      ctx.steps=steps;ctx.method=method;ctx.cost=meter.expanded;
    }else this.stats.reused++;
    const {steps,method}=ctx;
    if(!steps.length||steps.length>remaining){this.open=false;return}
    const action=command(field,state,steps[0].op);
    if(!menu.includes(action.d)){this.open=false;return}
    const route=steps.map(({op},i)=>{
      const c=command(field,i?steps[i-1].state:state,op);
      return c.p??c.d;
    });
    const terms=field.groups[state.mode].map(i=>scene.label(field.points[state.places[i]]));
    const projection=bodies.map(r=>{
      const i=state.places.indexOf(field.site(r.t.p));
      return i<0?undefined:field.points[steps[0].state.places[i]];
    });
    const proof={method,...this.extend&&{criterion:this.prior.outcome,...ctx.cost&&ctx.revision&&{revision:ctx.revision}},roles:state.places.length,groups:field.groups.length,
      conditions:field.linked.length,mode:state.mode,remaining:route.length,
      selection:steps[0].op.select,cost:ctx.cost,corrections:ctx.repairs,verified:ctx.confirmed??0,
      predicted:steps[0].state.places.map(x=>field.points[x])};
    if(review)proof.review=review;
    if(ctx.invention)proof.invention=ctx.invention;
    if(ctx.cost&&this.options.needTrace){
      const {field,signs,goals,merge,laws,forbidden}=ctx;
      proof.observedProblem={field:{...field,site:undefined},signs,goals,merge,laws,forbidden:[...forbidden],state,remaining};
    }
    ctx.cost=0;ctx.invention=undefined;
    return {command:action,terms,projection,route,relation:'participantPlan',participantPlan:proof,
      ...this.extend&&steps[0].op.input!=null&&{inputProjection:{control:steps[0].op.input,
        responses:field.groups[state.mode].map(i=>ctx.signs[i]),checked:ctx.confirmed??0}},
      utility:2+Math.log1p(this.support)+Math.log1p(ctx.confirmed??0)-.12*Math.log2(1+steps.length)};
  }
  observe(plan,scene,credit){
    const ctx=this.context;
    if(!plan.participantPlan){
      if(credit){
        const prior=outcomeFrom(plan,this.extend);
        if(prior){this.prior=prior;this.support++;this.stats.learned++}
      }
      if(this.open&&ctx){this.open=false;this.stats.interrupted++}
      return;
    }
    if(!ctx?.steps?.length)return;
    this.stats.selected++;
    if(ctx.discrimination&&this.scope)this.scope.charged++;
    const {op,state}=ctx.steps.shift(),s=scene?.raw??scene;
    if(credit){
      if(ctx.pending&&this.demand)this.demand.credit++;
      this.stats.credit++;
      if(!ctx.steps.length){
        this.support++;
        this.prior.signs=ctx.signs.slice(0,ctx.field.subjects).map(pair=>pair.slice());
      }
      this.open=false;
      return;
    }
    if(!s||(!ctx.steps.length&&ctx.discrimination?.at!==ctx.paid+1)){this.open=false;this.stats.contradicted++;return}
    if(op.select!=null){
      this.stats.switched++;
      const next=colours(s,ctx,state);
      // Demand a visible change in control before trusting the new mode.
      if(next.every((v,i)=>v===ctx.colours[i])||next.some(v=>v==null||v===ctx.field.substrate)){
        this.stats.contradicted++;this.open=false;return;
      }
      ctx.colours=next;
    }else if(!matches(s,ctx,state)){
      this.stats.contradicted++;
      if(ctx.pending&&this.demand){this.demand.invalidated++;ctx.pending=undefined}
      const update=!this.fixedResponses&&ctx.repairs<ctx.signs.length*2&&(this.extend?
        repairMotion(ctx,op.input,next=>matches(s,ctx,next)):correction(ctx,op.input,s));
      if(!update){this.open=false;return}
      if(this.extend)(ctx.history??=[]).push({from:ctx.state,op,to:update.state});
      Object.assign(ctx,update,{steps:undefined,repairs:ctx.repairs+1});
      if(ctx.discrimination)settleFork(ctx,this.scope,true,compile);
      this.stats.revised++;return;
    }
    this.stats.checked++;
    if(this.extend)(ctx.history??=[]).push({from:ctx.state,op,to:state});
    ctx.confirmed=(ctx.confirmed??0)+1;
    ctx.state=state;
    if(ctx.discrimination)settleFork(ctx,this.scope,false,compile);
    if(ctx.pending&&this.demand)afterDemand(ctx,this.demand,this.options.forgetSuffix);
  }
}
