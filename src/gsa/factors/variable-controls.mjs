// A successful predicted outcome supplies a relation, a scale ratio,
// orientations and support evidence. Rebind the terms from the new
// picture. Do not transfer positions, action sequences or destinations.
import {mode,unit,key,move} from './scene.mjs';
import {frequent} from './effects.mjs';
import {regularField,compileField} from './role-field.mjs';
import {composeMotion} from './participant-plans.mjs';

export const motionCounts=()=>({learned:0,fields:0,attempts:0,expanded:0,relaxed:0,cut:0,
  direct:0,prepared:0,joint:0,reused:0,selected:0,switched:0,checked:0,contradicted:0,
  revised:0,interrupted:0,credit:0});
const order=(a,b)=>a.p[0]-b.p[0]||a.p[1]-b.p[1];
function describe(plan){
  if(plan.route?.length!==1||!plan.outcome||!plan.terms.length)return;
  const terms=plan.terms.slice().sort(order),first=terms[0];
  if(!terms.every(t=>t.kind===first.kind))return;
  const roles=terms.map(t=>plan.bodies.find(b=>b.t.i===t.i));
  if(roles.some(r=>!r?.observation?.moves||!r.rate))return;
  const substrate=mode(roles.map(r=>frequent(r.observation.floor)).filter(v=>v!=null));
  if(substrate==null||substrate===first.color)return;
  const stride=mode(roles.map(r=>r.rate/first.scale));
  const signs=roles.map(r=>r.sign.slice());
  return {outcome:plan.outcome,signs,substrate,stride,rectangular:first.rectangular,
    aspect:first.a/first.b,colour:first.color};
}
function recognise(s,menu,prior){
  if(!menu.some(move))return;
  const candidates=[...s.kinds.values()].filter(rows=>rows.length===prior.signs.length&&
    rows.every(t=>t.rectangular===prior.rectangular&&t.a/t.b===prior.aspect&&t.color!==prior.substrate));
  const same=candidates.filter(rows=>rows[0].color===prior.colour);
  const choices=same.length?same:candidates;
  if(choices.length!==1)return;
  const subjects=choices[0].slice().sort(order);
  const field=regularField(s,subjects,prior.stride*subjects[0].scale,prior.substrate,menu);
  if(!field||(!field.linked.length&&field.groups.length===1))return;
  const lead=field.groups[0];
  const signs=field.places.map((_,i)=>prior.signs[i]?.slice()??[1,1]);
  const state={mode:0,places:field.places};
  const goals=prior.outcome==='common'?[{common:[lead]}]:[];
  if(!goals.length)return;
  return {state,signs,field,goals,colours:field.colours,merge:[lead],forbidden:new Set(),repairs:0};
}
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
  constructor(stats=motionCounts(),directOnly=false,fixedResponses=directOnly){
    this.stats=stats;this.directOnly=directOnly;this.fixedResponses=fixedResponses;
    this.support=0;
    this.reset();
  }
  reset(){this.context=undefined;this.open=true}
  offer(scene,menu,remaining,bodies){
    if(!this.open||!this.prior||!Number.isSafeInteger(remaining)||remaining<1)return;
    const s=scene.raw??scene;
    if(!this.context){
      this.context=recognise(s,menu,this.prior);
      if(!this.context){this.open=false;return}
      this.stats.fields++;
    }
    const ctx=this.context,{field,state}=ctx;
    if(!matches(s,ctx,state)){this.open=false;this.stats.interrupted++;return}
    if(!ctx.steps){
      const domain=compile(ctx);
      const {steps,method,meter}=composeMotion(domain,state,{remaining,directOnly:this.directOnly});
      this.stats.attempts++;
      this.stats.expanded+=meter.expanded;this.stats.relaxed+=meter.work;
      this.stats.cut+=Number(meter.cut);
      if(!steps?.length){this.open=false;return}
      this.stats[method==='established'?'direct':method]++;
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
    const proof={method,roles:state.places.length,groups:field.groups.length,
      conditions:field.linked.length,mode:state.mode,remaining:route.length,
      selection:steps[0].op.select,cost:ctx.cost,corrections:ctx.repairs,verified:ctx.confirmed??0,
      predicted:steps[0].state.places.map(x=>field.points[x])};
    ctx.cost=0;
    return {command:action,terms,projection,route,relation:'participantPlan',participantPlan:proof,
      utility:2+Math.log1p(this.support)+Math.log1p(ctx.confirmed??0)-.12*Math.log2(1+steps.length)};
  }
  observe(plan,scene,credit){
    const ctx=this.context;
    if(!plan.participantPlan){
      if(credit){
        const prior=describe(plan);
        if(prior){this.prior=prior;this.support++;this.stats.learned++}
      }
      if(this.open&&ctx){this.open=false;this.stats.interrupted++}
      return;
    }
    if(!ctx?.steps?.length)return;
    this.stats.selected++;
    const {op,state}=ctx.steps.shift(),s=scene?.raw??scene;
    if(credit){
      this.stats.credit++;
      if(!ctx.steps.length){
        this.support++;
        this.prior.signs=ctx.signs.slice(0,ctx.field.subjects).map(pair=>pair.slice());
      }
      this.open=false;
      return;
    }
    if(!s||!ctx.steps.length){this.open=false;this.stats.contradicted++;return}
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
      const update=!this.fixedResponses&&ctx.repairs<ctx.signs.length*2&&correction(ctx,op.input,s);
      if(!update){this.open=false;return}
      Object.assign(ctx,update,{steps:undefined,repairs:ctx.repairs+1});
      this.stats.revised++;return;
    }
    this.stats.checked++;
    ctx.confirmed=(ctx.confirmed??0)+1;
    ctx.state=state;
  }
}
