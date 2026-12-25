// A variable is observed in one location and compared with a requirement
// in another. Learn which local operations affect the variable. A repeated
// change can refine the hypothesis or refute all its proposed symmetries.
import {Drift} from './drift.mjs';
import {readings,extend,traceChange,difference,projectChange,replace} from './variables.mjs';
import {key,move,taxicab,contains,at,unit} from './scene.mjs';
import {carriers,atSite,destination,motif} from './carrier.mjs';
import {form,changes,shapeChange,sameSlot} from './orbits.mjs';
import {centerOf} from './figures.mjs';
import {candidates,inspect,cues,predicates} from './instruments.mjs';
import {checkTree,predict} from './induction.mjs';
import {Quantity} from './quantity.mjs';
import {potential} from './supplies.mjs';
import {alternatives} from './search.mjs';
import {motionModels} from './supports.mjs';

const address=v=>key(v.display.p)+'/'+key(v.target.p);
const site=(s,t)=>s.all[t.members[0]];
const same=(x,y)=>x.identity===y.identity&&sameSlot(x,y);
const identity=t=>form(t);
const pulse=(v,k)=>v+'|'+k;
function simplest(ops){
  const keep=ops.filter(t=>!t.d||!t.palette.length);
  return keep.length?keep:ops;
}
const id=op=>op.d+'/'+op.palette.map(t=>t.join('>')).sort().join(',');
export class Transformations {
  memory=new Map();
  add(key,before,after,ref){
    let rule=this.memory.get(key);
    if(!rule){
      rule={observed:new Map(),samples:0,acquired:0,rejected:0};
      this.memory.set(key,rule);
    }
    traceChange(rule,before,after);
    const trigger=identity(before),image=identity(after);
    let choices=rule.observed.get(trigger);
    if(!choices){choices=new Map();rule.observed.set(trigger,choices)}
    choices.set(image,after);
    const given=simplest(changes(before,after));
    const revealed=new Map(given.map(t=>[id(t),t]));
    if(!rule.possible)rule.possible=revealed;
    else for(const op of rule.possible.keys())if(!revealed.has(op))rule.possible.delete(op);
    rule.samples++;
    rule.last=ref;
    return rule;
  }
  predict(rule,t){
    const known=rule.observed.get(identity(t));
    if(known)return [...known.values()];
    return [...new Map([...rule.possible.values()].map(op=>{
      const x=shapeChange(t,op);
      return [identity(x),x];
    })).values()];
  }
}
function remember(v,data){
  const current=data.find(x=>same(x,v.target));
  const display=data.find(x=>same(x,v.display));
  if(current&&display)return {...v,target:current,display};
}
function relevant(s,pairs,held){
  const all=readings(s);
  const entries=new Map(pairs.map(v=>[address(v),v]));
  for(const [k,v] of held){
    const active=remember(v,all);
    if(active)entries.set(k,active);
  }
  return [...entries.values()];
}

// A larger neighbouring component can absorb a coloured fragment of a
// site, even before the fragment itself changes. Recheck the previously
// seen local pattern in the same window.
function patch(s,g,p){
  const x=p[0]-Math.floor((g.w-1)/2),y=p[1]-Math.floor((g.h-1)/2);
  if(x<0||y<0||x+g.w>s.w||y+g.h>s.h)return;
  return s.rows.slice(y,y+g.h).map(t=>t.slice(x,x+g.w).join(',')).join('/');
}
function tokenAt(catalog,s,g,p){
  const name=key(p)+'/'+g.w+'x'+g.h;
  const past=catalog.get(name),visible=patch(s,g,p);
  if(past&&visible===past.visible)return past.token;
  const token=atSite(s,g,p);
  if(token&&visible)catalog.set(name,{visible,token});
  return token;
}
function profile(v,s){
  const scale=Math.sign(v.display.scale-v.target.scale);
  const edge=t=>Math.min(t.bbox[0],t.bbox[1],s.w-1-t.bbox[2],s.h-1-t.bbox[3]);
  const side=Math.sign(edge(v.display)-edge(v.target));
  const scope=t=>s.objects.some(u=>u.bounded&&!t.members.includes(u.i)&&
    contains(u.bbox,[t.bbox[0],t.bbox[1]])&&contains(u.bbox,[t.bbox[2],t.bbox[3]]));
  return {scale,side,area:v.display.a*v.display.b,hues:v.display.palette.split(',').length,
    framed:scope(v.target),supported:scope(v.display),targetHues:v.target.palette.split(',').length};
}
function evidence(history,current){
  if(!history)return 0;
  return history.reduce((v,h)=>v+compatibility(h,current),0)/history.length;
}
function compatibility(old,current){
  return -3*Number(old.framed!==current.framed)-Number(old.supported!==current.supported)-
    Number(old.targetHues!==current.targetHues)-2*Number(old.area!==current.area)-2*Number(old.hues!==current.hues)+
    Number(old.side===current.side)+.1*Math.sign(current.area-old.area)+Number(current.scale===old.scale)-
    Number(old.side!==current.side)-Number(old.scale!==current.scale);
}
function localStimulus(s,c,groups,event,catalog){
  const bindings=[];
  if(c.p){
    const t=s.label(c.p);
    if(t?.bounded){
      const form=motif([t,...t.encloses]);
      if(form)bindings.push({p:c.p,item:form,role:'point',scale:t.scale});
    }
  }else if(move(c.d)){
    for(const group of groups){
      const p=destination(group,event.delta);
      if(!p||taxicab(p,group.center)!==group.rate)continue;
      const item=tokenAt(catalog,s,group,p);
      if(item)bindings.push({p,item,role:'contact',group,scale:group.rate});
    }
  }
  return bindings;
}
const atSlot=(t,r)=>contains(t.bbox,r.p)||taxicab(t.p,r.p)<=r.scale;
const kind=(a,r)=>atSlot(a.display,r)?'direct':atSlot(a.target,r)?'opposite':'remote';

export class Accord{
  laws=new Transformations();
  certified=new Map();
  drift=new Drift();
  constructor(options={},ranker){
    this.options=options;
    this.ranker=ranker&&checkTree(ranker,predicates);
    this.boundary();
  }
  boundary(){
    if(this.options.noCarryLaw){
      this.laws=new Transformations();
      this.certified.clear();
      this.drift=new Drift();
    }
    if(!this.options.noAmount)this.quantity=new Quantity();
    this.rejected=new Set();this.depots=new Map();
    this.catalog=new Map();this.held=new Map();this.shapes=new Map();this.anchors=new Map();this.reached=new Map();
    this.denied=new Set();this.offers=undefined;
  }
  restore(){
    this.quantity?.clear();this.catalog.clear();this.held.clear();this.anchors.clear();this.reached.clear();this.offers=undefined;
  }
  prepare(s,bodies){
    const groups=carriers(bodies,this.shapes);
    let pairs=candidates(s);
    if(this.certified.size){
      if(!this.options.noVariants)pairs=extend(s,pairs,this.held);
      const affinity=v=>Math.max(...[...this.certified.values()].map(h=>evidence(h,profile(v,s))))-
        (v.uncertain ? .25 : 0)+.5*Number(this.held.has(address(v)));
      const top=Math.max(...pairs.map(affinity));
      pairs=pairs.filter(v=>affinity(v)>=top||this.held.has(address(v)));
    }
    const list=relevant(s,pairs,this.held);
    return this.offers={list,groups};
  }

  offer(e,s,menu,left,bodies,plans){
    const {list,groups}=this.prepare(s,bodies);
    if(!list.length||!this.laws.memory.size||!groups.length||!menu.some(move))return;
    const satisfied=list.filter(v=>v.alike&&this.reached.has(address(v)));
    const objectives=satisfied.length?satisfied:list;
    const proposals=[];
    for(const [law,rule]of this.laws.memory){
      if(!law.startsWith('contact/')||rule.mode==='paint')continue;
      const prior=this.certified.has(law);
      for(const v of objectives){
        if(v.alike&&!this.reached.has(address(v)))continue;
        if(!prior&&!this.held.has(address(v)))continue;
        for(const group of groups){
          const cells=possibilities(s,group,law,v,this.anchors,this.catalog,this.laws,this.options);
          if(![...cells.values()].some(x=>x.item===law))continue;
          for(const [x,t] of cells)if(this.denied.has(t.item+'@'+x))cells.delete(x);
          if(!cells.size)continue;
          const reading=this.quantity?.current;
          const active=reading&&reading.tests>=2&&reading.variety>=2;
          if(v.alike&&!active&&!v.uncertain)continue;
          const refills=new Map();
          if(active){
            for(const [k,site] of potential(s,reading,group)){
              if(!site.same||cells.has(k)||this.rejected.has(k))continue;
              if(atSlot(v.display,{p:site.p,scale:group.rate})||atSlot(v.target,{p:site.p,scale:group.rate}))continue;
              refills.set(k,{...site,index:refills.size});
              if(refills.size>=8)break;
            }
          }
          const best=compose(this.laws,s,e,v,law,rule,cells,group,bodies,menu,left,this.options,
            refills.size?reading:undefined,refills);
          if(!best)continue;
          if(prior)best.utility+=.45+evidence(this.certified.get(law),profile(v,s))*.2;
          if(v.uncertain)best.utility-=.07;
          if(satisfied.length)best.utility+=.6;
          best.calculation.beneficiary=prior;
          best.calculation.support=rule.samples;
          best.calculation.rejections=rule.rejected;
          if(this.ranker){
            const {p}=best.calculation;
            const proof=[];
            const contact=[{group,p,site:cells.get(key(p)),scale:group.rate}];
            const indication=cues(s,v,best.command,contact);
            const score=predict(this.ranker,indication,proof,predicates);
            best.calculation.comparison={score,proof,indication};
          }
          proposals.push(best);
        }
      }
    }
    // A prediction about which reference will be affected can distinguish
    // competing references. It never selects a direction on its own.
    for(const plan of proposals){
      if(this.ranker){
        const m=plan.calculation.comparison;
        const votes=proposals.reduce((n,t)=>n+Math.sign(m.score-t.calculation.comparison.score),0);
        m.contribution=.15*votes/proposals.length;
        plan.utility+=m.contribution;
      }
      plans.push(plan);
    }
  }
  observe(e,p,n,event,credit,ref){
    if(!this.offers)return;
    const {list,groups}=this.offers;
    const {s,c}=p;
    const consumption=this.quantity?.observe(event,ref);
    const uptake=p.plan.calculation?.uptake;
    if(uptake&&consumption){
      const id=key(uptake);
      const arrived=groups.some(g=>key(destination(g,event.delta)??[-1,-1])===id);
      consumption.proposed=uptake;
      consumption.arrived=arrived;
      if(arrived&&consumption.filled)this.depots.set(id,ref);
      else if(arrived&&consumption.hit)this.rejected.add(id);
    }
    if(credit){
      const granted=[];
      for(const v of list){
        if(!v.alike)continue;
        const evidence=this.reached.get(address(v));
        if(!evidence)continue;
        const q=centerOf(s,v.target);
        const near=c.p?contains(v.target.bbox,c.p):move(c.d)&&groups.some(g=>
          taxicab(at(g.center,unit[c.d],g.rate*g.sign[+!!unit[c.d][1]]),q)<=g.rate/2);
        if(near){
          const saved=this.certified.get(evidence.law)??[];
          saved.push(profile(v,s));
          this.certified.set(evidence.law,saved);
          granted.push(evidence.ref);
        }
      }
      if(granted.length)return {granted};
      return;
    }
    const push=this.options.noDrift?[]:this.drift.observe(s,groups,c,event,ref);
    const causes=localStimulus(s,c,groups,event,this.catalog);
    const affected=inspect(n,readings(n)),learned=[];
    const carried=new Set();
    for(const v of list){
      const x=affected(v);
      if(!x)continue;
      const k=address(v);
      const next={...v,display:x.after,alike:x.acquired};
      this.held.set(k,next);
      if(!x.acquired)this.reached.delete(k);
      if(causes.length!==1)continue;
      const r=causes[0];
      const relation=kind(v,r),law=pulse(r.role+'/'+relation,r.item.structure);
      const mark=law+'@'+key(x.was.p)+'/'+x.was.identity;
      let rule=this.laws.memory.get(law);
      if(!carried.has(mark)){
        carried.add(mark);
        rule=this.laws.add(law,x.was,x.after,ref);
      }
      if(x.acquired){
        rule.acquired++;
        this.reached.set(k,{law,ref});
        const {target}=v;
        const id=key(target.p)+'/'+target.identity;
        if(!e.agreements.has(id))e.agreements.set(id,{original:x.was,updated:x.after,target,ref,against:0});
      }
      if(r.role==='contact'){
        this.anchors.set(key(r.p),{p:r.p,law,item:r.item,ref});
      }
      learned.push({id:k,law,ref,op:[...rule.possible.keys()],agrees:x.acquired,from:x.was.identity,to:x.after.identity});
    }
    const forecast=p.plan.calculation;
    if(forecast?.contact){
      const result=learned.find(x=>x.law===forecast.contact&&x.id===forecast.id);
      if(!result&&causes.length===0){
        const blocked=groups.some(g=>g.parts.every(t=>event.delta.fixed.has(t.signature)));
        if(blocked)this.denied.add(forecast.contact+'@'+key(forecast.p));
      }
      if(!result&&causes.some(t=>key(t.p)===key(forecast.p))&&
         figureAt(n,p.plan.slot).some(t=>same(t,p.plan.slot.display))){
        const rule=this.laws.memory.get(forecast.contact);
        if(rule)rule.rejected++;
        this.denied.add(forecast.contact+'@'+key(forecast.p));
      }
    }
    return learned.length||consumption||push.length?{...push.length&&{push},...learned.length&&{learned},consumption}:undefined;
  }
}


function possibilities(s,group,law,v,anchors,catalog,memory,options){
  const shift=difference(v.display,v.target);
  const cells=new Map(),seen=new Set();
  const add=(p,local)=>{
    if(seen.has(key(p)))return;
    seen.add(key(p));
    const token=local?.item??tokenAt(catalog,s,group,p);
    if(!token)return;
    const item=pulse('contact/'+kind(v,{p,scale:group.rate}),token.structure);
    const operator=memory.memory.get(item);
    if(item!==law){
      if(options.isolateProperties)return;
      if(!shift||operator&&operator.mode!=='paint')return;
      if(!operator&&!shift.every(t=>token.objects?.some(x=>x.color===t)))return;
    }
    cells.set(key(p),{item,p,local:!!local,operator,shift});
  };
  const {center,rate}=group;
  const old=anchors.get(key(center));
  if(old)add(center,old);
  for(const t of s.objects){
    if(t.scale>Math.max(group.w,group.h)||group.parts.includes(t))continue;
    const delta=t.p.map((x,j)=>Math.round((x-center[j])/rate));
    if(!delta.some(Boolean))continue;
    add(at(center,delta,rate));
  }
  return cells;
}
function compose(memory,s,e,v,law,rule,cells,group,bodies,menu,left,options,budget,refills){
  const goal=centerOf(s,v.target),want=identity(v.target);
  const {rate,center,pose}=group;
  const q=at(center,goal.map((x,j)=>Math.round((x-center[j])/rate)),rate);
  const start={p:bodies.map(r=>r.t.p),x:v.display,rushed:false,hits:0,used:0,amount:budget?.remaining};
  const keyOf=({p,x,used,rushed})=>Number(rushed)+'#'+key(pose(p))+'#'+(x?identity(x):'?')+'#'+used;
  const drift=e.accord.drift.projector(s,group);
  const model=motionModels(e,s,bodies,options)[0];
  const advance=(state,d)=>{
    if(!state.x&&!budget||state.amount===0)return;
    const edge=model.project(state.p,d);
    if(!edge||!group.consistent(edge.state))return;
    let p=pose(edge.state);
    if(key(p)===key(pose(state.p)))return;
    const push=drift(p);
    if(push){
      for(const i of group.members)edge.state[i]=at(edge.state[i],[push.to[0]-p[0],push.to[1]-p[1]]);
      p=push.to;
    }
    const marker=cells.get(key(p));
    let x=state.x,choices,unseen;
    if(marker){
      if(!x||v.alike)return;
      choices=marker.operator?projectChange(marker.operator,x,v.target,memory):[];
      unseen=!choices.length;
      if(unseen&&marker.item!==law){
        const paint=difference(x,v.target);
        if(!paint)return;
        x=replace(x,paint);
      }else if(unseen&&marker.operator?.mode==='rewrite'){
        const paint=difference(x,v.target);
        x=paint?replace(v.target,[paint[1],paint[0]]):v.target;
      }else x=choices.length===1?choices[0]:undefined;
    }
    let used=state.used,amount,deposit;
    if(budget){
      amount=state.amount-1;
      const candidate=refills.get(key(p));
      if(candidate&&!(used&(1<<candidate.index))){
        used|=1<<candidate.index;
        amount=budget.capacity;
        deposit=p;
      }
    }
    const hits=state.hits+Number(!!marker);
    const urgent=!options.noMargin&&!!deposit&&state.amount===1;
    return {state:{p:edge.state,x,hits,used,amount,rushed:state.rushed||urgent},risk:edge.risk+(urgent ? 4 : deposit ? .3 : 0),p,marker,choices,unseen,deposit,push};
  };
  const goals=[
    {holds:t=>(t.x?identity(t.x)===want:!!t.hits)&&key(pose(t.p))===key(q),worth:()=>3.8},
    {holds:t=>t.x&&identity(t.x)===want&&t.hits,worth:()=>2.8},
    {holds:t=>t.hits>0,worth:()=>2.2},
    {holds:t=>t.used,worth:()=>2.4}
  ].map((g,i)=>({...g,i,charge:(cost,risk)=>.12*Math.log2(1+cost)+.12*risk}));
  const operations=menu.filter(move).map(d=>({command:{d},project:state=>advance(state,d)}));
  const run=alternatives(start,operations,goals,{identify:keyOf,remaining:left,limit:1800,
    avoid:op=>e.tried.get(String(op.command.d))>0});
  const take=i=>run.paths.find(x=>x.goal.i===i);
  const chosen=take(0)??(budget&&take(3))??take(1)??take(2);
  if(!chosen)return;
  const {path,goal:purpose}=chosen;
  const trace=path.map(t=>t.edge),first=trace[0];
  const act=trace.find(x=>x.marker);
  const stop=trace.find(x=>x.deposit);
  if(!act&&!stop&&!(v.alike&&purpose.i===0))return;
  if(v.alike&&act)return;
  const projection=first.state.p;
  const subject=site(s,v.display),required=site(s,v.target);
  const calculation={id:address(v),ref:rule.last,display:v.display.p,target:v.target.p,
    before:identity(v.display),want,p:act?.p??stop?.deposit??q,law,length:path.length,
    next:first.p,station:act?.p,heading:pose(start.p),
    kind:['arrival','agreement','response','quantity'][purpose.i],
    unresolved:trace.some(x=>x.unseen||!x.state.x),
    speculative:trace.some(x=>x.unseen||!x.state.x||x.deposit||x.push),
    aligned:v.alike,arrival:q,
    shifts:trace.flatMap((t,j)=>t.push?[{after:j+1,...t.push}]:[]),
    rushed:trace.at(-1).state.rushed,budget,uptake:first.deposit,
    provisions:trace.flatMap((v,j)=>v.deposit?[{p:v.deposit,after:j+1}]:[]),
    contacts:trace.flatMap((t,j)=>t.marker?[{after:j+1,effect:t.choices.map(identity),law:t.marker.item}]:[]),
    ...first.marker?{contact:first.marker.item,expected:first.choices.map(identity)}:{expected:[identity(v.display)]}};
  return {command:path[0].command,utility:.86+chosen.value,projection,
    relation:'transformation',terms:[bodies[group.i].t,subject,required],route:path.map(t=>t.command.d),
    calculation,slot:v,group,expanded:run.expanded,cut:run.cut,alternatives:run.paths.length};
}
function figureAt(n,v){
  return readings(n).filter(t=>sameSlot(t,v.display));
}
export function bindTransformation(plan,graph,ask,e){
  const {calculation:r,slot:v,group}=plan;
  if(!r)return;
  const display=graph.node('comparison','display',{bounds:v.display.bbox});
  const target=graph.node('reference','site',{bounds:v.target.bbox});
  let appearance;
  if(r.station){
    const station=graph.node('stimulus','station',{p:r.station});
    appearance=graph.echo(graph.link(station,'stationDisplay',display),[{ref:r.ref,learned:true}]);
    graph.echo(graph.link(station,'stationTarget',target),[{ref:r.ref}]);
  }
  const position=()=>{
    const {delta}=e.previous;
    if(group.parts.every(t=>delta.fixed.has(t.signature)))return group.center;
    return destination(group,delta);
  };
  if(r.shifts[0]?.after===1){
    ask('projectedLanding',plan.terms[0],r.next,'ordinary motion or a different stop',position);
  }
  if(r.uptake){
    ask('acquiredSupply',plan.terms[0],true,'the resource stayed unchanged or the situation restarted',n=>{
      const p=position(),amount=e.accord.quantity.read(n);
      if(!p||amount==null)return;
      return key(p)===key(r.uptake)&&amount>r.budget.remaining;
    });
  }else if(r.budget){
    ask('regularExpenditure',plan.terms[0],r.budget.remaining-1,'expenditure differs from the apparent rate',
      n=>e.accord.quantity.read(n));
  }
  if(r.expected.length){
    const expectation=r.expected.length===1?r.expected[0]:true;
    ask('transformation',plan.terms[1],expectation,appearance?.alternative??'a different effect is observed',n=>{
      const values=figureAt(n,v).map(identity);
      if(!values.length)return;
      if(typeof expectation==='boolean')return values.some(x=>r.expected.includes(x));
      return values.includes(expectation)?expectation:values[0];
    });
  }else ask('transformation',plan.terms[1],true,'the state persists or another variable changes',n=>{
    const values=figureAt(n,v);
    if(values.length)return !values.some(x=>same(v.display,x));
  });
}
