// Availability can itself be the condition to preserve. Find the
// interval, price the remaining options and check the return separately.
import {move,sameCommand,unit} from '../../factors/scene.mjs';
import {generation} from './generation.mjs';
import {reference,gaugesAt} from './gauged-fields.mjs';
import {support} from './duration-services.mjs';
import {passage,continuations,evaluate} from './viable-prefixes.mjs';

export function perceive(s,menu,g){
  const directions=menu.filter(move);
  if(!directions.length)return;
  const ref=reference(s,g);
  const view=ref&&gaugesAt(s,ref,g);
  if(!view?.left||!view.stock)return;
  return {mode:'sustained',ref,directions,view,opening:s.rows,exclusions:new Map(),ranges:new Map(),trail:null,beats:0,
    features:['repeated-gauges','distinct-miniature','directional-control','other-bodies'],
    report:{relation:'registration',readings:[0],requirements:[1],witnesses:ref.witness,maintain:true}};
}

export function reanchor(x,s,menu,cost){
  const g=generation(cost,'verify-support');
  const v=gaugesAt(s,x.ref,g);
  if(!v||!x.directions.every(d=>menu.includes(d))||v.body!==x.view.body||
    v.stock!==x.view.stock||v.left!==x.view.left||v.tone!==x.view.tone)
    x.failed='lost-current-witness';
  return {continuing:!x.failed,work:g.stats,...x.failed&&{stop:x.failed}};
}

// Reconsider a failed transition when a relevant condition changes.
function context(v,g){
  if(!g.spend('inspected',v.peers.length+v.solid.length+v.residue.length+5))return;
  return [v.body,v.tone,v.stock,v.left,v.peers.join(),v.solid.join(),v.residue.join()].join('/');
}
function forecast(x,allows,ctx,g,options,why){
  const v=x.view;
  const range=x.ranges.get(v.tone);
  const prospective=!options.instantOnly;
  const exposure=!!v.peers.length&&allows('exposure','approach')&&!options.quiet;
  const persistent=x.trail!==false&&!options.returnFree;
  const adjust=allows('cadence','nested')&&!options.constantRange;
  const facts={motion:x.directions.length>0,reserve:v.stock>0,counter:v.left>0,
    prospective,instant:!prospective,'other-actors':!!v.peers.length,exposure,'no-approach-model':!exposure,
    'displacement-measured':!!range,adjust,'one-possible':!range||!adjust,
    persistent:x.trail===true&&persistent,'uncertain-release':x.trail===null&&persistent,reusable:!persistent};
  if(!g.spend('formed',Object.keys(facts).length))return;
  const direct={duration:prospective?v.left:1,caution:exposure,range:adjust&&range||1,free:!persistent};
  why.signals={left:v.left,stock:v.stock,measurements:x.beats,trail:x.trail,tone:v.tone,measured:range};
  if(options.directDuration)return direct;
  const link=support(facts,ctx.cost,g,options);
  why.link=link;
  if(!link?.supported){
    if(options.defaultDuration)return {duration:1,caution:false,range:1,free:true};
    why.stop='missing-duration-support';return;
  }
  const has=id=>link.selected.includes(id);
  return {duration:has('counter')?v.left:1,caution:has('avoid'),range:has('observe')?range:1,free:has('release')};
}

export function construct(x,r,ctx,allows,g,options,why){
  if(x.failed||!allows('duration','continue')){why.stop=x.failed??'missing-purpose';return}
  const {cost,remaining}=ctx;
  const law=forecast(x,allows,ctx,g,options,why);
  if(!law||cost.available<3||!remaining)return;
  if(options.noMargin)law.unbounded=true;
  const {ref,view,directions}=x;
  const ordered=options.reverseMotion?[...directions].reverse():directions;
  let step;
  const premise=context(view,g);
  if(!premise)return;
  const refused=x.exclusions.get(premise)??new Set();
  if(refused.size)why.refused=[...refused];
  const recheck=options.retainPlan||view.left>cost.budget.walks;
  if(recheck&&x.path?.length&&!refused.has(x.path[0])){
    if(!g.spend('comparisons',law.range+view.peers.length+1))return;
    const q=passage(ref,view,law,view.body,x.path[0]);
    if(q&&!q.outside){
      step={...q,path:x.path,...evaluate(ref,view,law,q)};
      why.rechecked=step.d;
    }
  }
  if(!step&&cost.budget.walks){
    const q=continuations(ref,view,law,ordered,ctx,g,refused);
    if(!q)return;
    why.program=q;
    step=q.candidates[0];
    if(!step&&q.stats.cut){why.stop='forecast-cut';return}
  }
  if(!step){
    // A single-step local comparison remains available when the
    // stored continuation has just been invalidated. No graph search.
    if(!g.spend('comparisons',ordered.length*(law.range+view.peers.length+1),1))return;
    const local=[];
    for(const d of ordered){
      if(refused.has(d))continue;
      const q=passage(ref,view,law,view.body,d);
      if(q)local.push({...q,path:[d],...evaluate(ref,view,law,q)});
    }
    local.sort((a,b)=>b.value-a.value);
    step=local[0];why.local=local;
  }
  if(!step||!g.spend('links',step.path.length+2,1)){why.stop='no-open-continuation';return}
  const command={d:step.d},finish=view.left===1;
  const visible={law,now:view.body,expected:step.p,counter:view.left-1,reserve:view.stock,
    risk:step.risk,completion:finish,rival:['unexpected-displacement','loss-of-stock','clock-unchanged']};
  x.projection={command,step,visible,premise};
  why.realized=visible;
  return {ref:r.ref,scope:[r.id],steps:[command],earliest:1,effect:r.law.effect,
    basis:[{id:r.id,operation:'preserve-availability',remaining:r.law.missing,expected:visible}],
    // A return can contradict the proposed corridor even when the gauge
    // has advanced. Keep the reserve and the landing in the test.
    ...!options.noDurationValue&&{measurement:{before:2,after:1,
      signal:'held-at-projected-site',alternative:'lost-stock-or-displaced'}},
    done:[r.law.missing],info:[{in:1,test:r.law.test}],exposure:step.outside?1:0,
    sideEffects:['reserve-decrease','spent-space','unmodeled-pursuer'],terminal:finish};
}
export function anticipate(x,s,command,cost){
  const p=x.projection;
  if(!p||!sameCommand(p.command,command)||!cost.assess(0,4))return;
  return {owned:true,command,test:p.step.outside,inquiry:p.step.outside,view:{change:p.visible.completion?'credit':'progress',
    expected:p.visible,rival:p.visible.rival}};
}

export function reflect(x,before,after,t,cost,options){
  const g=generation(cost,'reconcile-availability');
  const {step,visible}=x.projection;
  const next=gaugesAt(after,x.ref,g),v=x.view;
  if(!next||!g.spend('comparisons',8+(next?.residue.length??0))){
    x.failed='lost-indicator';return {status:'unmeasured',stop:x.failed,work:g.stats};
  }
  const clock=next.left===visible.counter,held=next.stock===visible.reserve;
  const arrived=next.body===visible.expected,same=next.tone===v.tone;
  const [dx,dy]=unit[step.d],w=x.ref.cols;
  const u=next.body%w-v.body%w,k=Math.floor(next.body/w)-Math.floor(v.body/w);
  const distance=u*dx+k*dy;
  // A loss can simultaneously move the actor and change its mode.
  // Such a return does not measure the commanded range.
  const measurable=same&&held&&clock&&distance>0&&u*dy===k*dx;
  if(measurable){
    x.ranges.set(v.tone,Math.max(distance,x.ranges.get(v.tone)??0));
    if(!next.peers.includes(v.body))x.trail=!next.vacant.has(v.body);
  }
  if(clock)x.beats++;
  // A refused address can leave both time and the body unchanged.
  // Withhold the same command until its conditions have changed.
  const pause=same&&held&&v.body===next.body&&v.left===next.left;
  const restart=next.left>v.left&&!options.noRecovery&&
    g.spend('comparisons',after.h*after.w)&&after.rows.length===x.opening.length&&
    after.rows.every((row,i)=>row.length===x.opening[i].length&&row.every((c,j)=>c===x.opening[i][j]));
  if((pause&&!options.noRefusal)||restart){
    const key=x.projection.premise;
    if(!x.exclusions.has(key))x.exclusions.set(key,new Set());
    x.exclusions.get(key).add(step.d);
  }else if(!clock||!next.stock||!next.left)x.failed='unexplained-boundary';
  if(clock&&!options.fixedMargin){
    const [a,b,c,e]=x.ref.limits,i=next.body%w,j=Math.floor(next.body/w);
    x.ref.limits=[Math.min(a,i),Math.min(b,j),Math.max(c,i),Math.max(e,j)];
  }
  x.path=clock&&held&&same&&arrived?step.path.slice(1):[];
  x.view=next;
  return {status:clock&&held&&arrived?'confirmed':'contradicted',work:g.stats,
    clock,pause,restart,held,arrived,same,measurable,range:x.ranges.get(v.tone),trail:x.trail,
    remaining:next.left,stock:next.stock,position:next.body,retained:x.path.length,
    ...x.failed&&{stop:x.failed}};
}
