// Separate prompts from states and address edits from physical edges.
// An unknown return counts neither as permission nor as a refusal.
import {journey,planJourney,prices,ceiling} from './journey.mjs';
import {reviewModels} from './widen.mjs';
import {sameCommand,at} from './scene.mjs';

export const journeyCounts=()=>({fields:0,proposed:0,verified:0,prices:0,repriced:0,reviews:0,alternatives:0,
  expanded:0,cut:0,redirected:0,fallback:0,credited:0});
const site=(s,[x,y])=>s.rows[y]?.[x];
export function bindRoute(model){
  if(!model.sites||!model.step)return model;
  const edges=model.edges.map((row,i)=>row.map(e=>{
    const a=model.sites[i],b=model.sites[e.to];
    const gap=b.map((x,k)=>x-a[k]);
    const n=Math.max(...gap.map(Math.abs))/model.step;
    if(n<=1||!Number.isSafeInteger(n))return e;
    const via=[];
    for(let k=1;k<n;k++){
      const p=at(a,gap,k/n);
      const j=model.sites.findIndex(q=>p[0]===q[0]&&p[1]===q[1]);
      if(j<0)return e;
      via.push(j);
    }
    return {...e,distance:n,via};
  }));
  return {...model,edges};
}
export function readOffers(world,state,{seen=[],blank=[],masked=[],refused=[]}){
  const allowed=world.options(state).map(e=>e.to);
  const unexpected=seen.filter(k=>!allowed.includes(k));
  const missing=blank.filter(k=>allowed.includes(k)&&!masked.includes(k));
  const exceptions=refused.filter(k=>allowed.includes(k));
  return {unexpected,missing,exceptions,hidden:masked.filter(k=>allowed.includes(k)),
    agrees:!unexpected.length&&!missing.length&&!exceptions.length};
}
function request(world,state,act){
  const options=world.options(state);
  const row=options.filter(e=>act.to===e.to&&!!e.address===!!act.address);
  if(row.length!==1)return;
  return world.advance(state,row[0]);
}

export function rebindRoute(model,history,{limit=48,work=1024,keep=12}={}){
  const controls=model.sites?i=>({d:6,p:model.sites[i]}):undefined;
  const alternatives=()=>[
    {key:'visits',values:['carry','fresh',...controls?['edit']:[]]},
    {key:'entry',values:['no-reverse',...controls?['forward','across','turn']:[]]},
    {key:'swept',values:[true]},{key:'initial',values:[false]}];
  return reviewModels({seeds:[{}],alternatives,depth:3,limit,work,keep,
    initial:law=>{
      const world=journey(model,{...law,address:controls});
      return {world,state:world.initial};
    },
    history,
    transition:({world,state},act)=>{
      const next=request(world,state,act);
      return next&&{world,state:next.state};
    },
    compare:({world,state},e)=>{
      if(e.have&&String(e.have)!==String(state.have))return false;
      if(e.at!=null&&e.at!==state.at||e.credit!=null&&e.credit!==world.done(state))return false;
      if(e.offers&&!readOffers(world,state,e.offers).agrees)return false;
      return e.at!=null||e.credit!=null||!!e.have||!!e.offers||undefined;
    }});
}

// Only use a physical marker after an independent binding. A changed
// pixel or a countdown does not certify a new place.
export function markedPlace(s,expected){
  const mark=expected?.mark;
  if(!mark||!s)return;
  const points=s.kinds.get(mark.kind)??[];
  const matches=mark.sites.flatMap(([x,y],i)=>points.some(t=>t.p[0]===x&&t.p[1]===y)?[i]:[]);
  if(matches.length===1)return matches[0];
}
function observedOffers(s,data,at,have){
  const rays=data?.rays;
  if(!rays||!s)return;
  const seen=[],blank=[],masked=[];
  for(const [i,p] of rays.sites.entries()){
    if(at===i||i===rays.goal||site(s,p)==null)masked.push(i);
    else if(site(s,p)===rays.ink)seen.push(i);
    else if(have.includes(i))masked.push(i);
    else blank.push(i);
  }
  return {seen,blank,masked};
}
export function alternateJourney(m,left,stats,limit=1000){
  // A simple path can fail when there is an unavoidable articulation.
  // This fallback has no power to certify the permissibility of a revisit.
  if(!m.required?.length||m.edges.length>48||left<1)return;
  const model=bindRoute(m);
  const world=journey(model,{visits:'carry',terminal:m.goal!=null});
  const q=planJourney(world,{remaining:left,limit});
  stats.expanded+=q.expanded;
  stats.cut+=Number(q.cut);
  if(!q.path?.length)return;
  stats.fallback++;
  return {steps:q.path,support:m.support,proof:{law:m.law,start:m.start,goal:m.goal,
    places:m.edges.length,obligations:m.required.length,revisits:true,expanded:q.expanded}};
}
export class JourneyStudy{
  constructor(m,expected,stats){
    this.model=bindRoute(m);this.stats=stats;
    stats.fields++;
    this.world=journey(this.model);
    this.state=this.world.initial;
    this.records=[];this.tests=0;
    this.meters=(expected?.meters??[]).map(m=>({...m,rows:[]}));
  }
  forecast(steps){
    this.stats.proposed++;
    let s=this.state;
    const descriptors=[];
    for(const step of steps){
      const r=request(this.world,s,step);
      if(!r)return;
      descriptors.push(r.tariff);s=r.state;
    }
    const estimates=this.meters.map(m=>{
      const options=prices(m.rows).choices;
      const cost=ceiling(options,descriptors);
      return {models:options.length,...cost,remaining:m.left,
        affordable:cost&&cost.max<=m.left,short:cost&&cost.min>m.left};
    });
    return {tariff:descriptors[0],measurements:estimates,
      first:this.state.at,previous:this.state.prev,acquired:s.have.length,
      revision:this.last,complete:this.world.done(s)};
  }
  reprice(p,estimate,left,menu){
    if(!estimate?.measurements.length||!estimate.measurements.every(t=>t.short&&t.models===1)||
       !menu.includes(6)||!this.model.sites||this.meters.some(m=>m.rows.length<3)||
       !p.steps.every(t=>t.command.d===6))return;
    const options=this.meters.map(m=>prices(m.rows).choices[0]);
    if(!options.every(t=>JSON.stringify(t)===JSON.stringify(options[0])))return;
    const funds=Math.min(...this.meters.map(m=>m.left));
    const world=journey(this.model,{...this.world.law,...options[0]});
    const state={...this.state,paid:0};
    const r=planJourney(world,{state,funds,remaining:left,limit:1024});
    this.stats.expanded+=r.expanded;this.stats.cut+=Number(r.cut);
    if(!r.path?.length||r.path.some(t=>t.address)||r.cut)return;
    this.stats.repriced++;
    this.last={funds,tariff:options[0],instead:r.cost,original:estimate.measurements[0].min};
    p.steps=r.path;
    return this.forecast(p.steps);
  }
  observe(p,step,n,credit,forecast,confirmed){
    if(credit){
      if(confirmed)this.stats.credited++;
      return;
    }
    if(!n||!confirmed||!forecast)return;
    const r=request(this.world,this.state,step);
    if(!r)return;
    this.state=r.state;this.stats.verified++;
    for(const m of this.meters){
      const next=m.points.filter(v=>site(n,v)===m.base).length;
      if(next<=m.left){
        m.rows.push({input:r.tariff,paid:m.left-next});
        this.stats.prices++;
      }
      m.left=next;
    }
    const marker=markedPlace(n,p.expected);
    const offers=observedOffers(n,p.expected,r.state.at,r.state.have);
    this.records.push({input:{to:step.to,address:!!step.address},at:marker,offers,credit:false});
    if(!offers||this.tests>=3||this.records.length>100||readOffers(this.world,this.state,offers).agrees)return;
    const review=rebindRoute(this.model,this.records);
    this.stats.reviews++;this.tests++;
    this.stats.alternatives+=review.stats.tried;
    this.stats.cut+=Number(review.stats.cut);
    if(!review.accepted.length)return;
    const {model,state}=review.accepted[0];
    this.state=state.state;this.world=state.world;
    this.last={model,others:review.accepted.length-1,verified:this.records.length,cut:review.stats.cut};
  }
  redirect(p,c,n,left,ref){
    const marker=markedPlace(n,p.expected);
    if(marker==null||!this.model.sites||!c.p||!sameCommand(c,{d:6,p:this.model.sites[marker]}))return;
    const retained=this.state.trail.some(t=>t.to===marker);
    const event={input:{to:marker,address:retained},at:marker,credit:false};
    if(this.records.length>=100||this.tests>=3||left<1)return;
    this.tests++;
    const review=rebindRoute(this.model,[...this.records,event],{limit:80,keep:80,work:8192});
    this.stats.reviews++;this.stats.alternatives+=review.stats.tried;
    this.stats.cut+=Number(review.stats.cut);
    // The marker alone does not prove whether the prefix was erased.
    // Require the same next decision for every surviving interpretation.
    if(!review.accepted.length||review.stats.cut)return;
    const plans=[];
    for(const {state:{world,state}} of review.accepted){
      const plan=planJourney(world,{state,remaining:left,limit:Math.floor(2400/review.accepted.length)});
      this.stats.expanded+=plan.expanded;this.stats.cut+=Number(plan.cut);
      if(!plan.path?.length||plan.path.some(e=>e.address)||plan.cut)return;
      if(plans.length&&!sameCommand(plans[0].path[0].command,plan.path[0].command))return;
      plans.push(plan);
    }
    const selected=review.accepted[0].state;
    this.state=selected.state;this.world=selected.world;
    this.records.push(event);
    this.meters=[];
    this.stats.redirected++;
    p.expected.path=this.state.trail.map(t=>t.to);
    p.steps=plans[0].path;p.previous=ref;p.from=marker;p.confirmed++;
    this.last={models:plans.length,agreed:true,retained,remaining:p.steps.length};
    return this.last;
  }
}
