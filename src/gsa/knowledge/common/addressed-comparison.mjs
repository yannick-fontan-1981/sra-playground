// Look for a lasting witness at an available address. A move may show
// another view without giving evidence about the goal at previous ones.
import {sameCommand,unit} from '../../factors/scene.mjs';
import {generation} from './generation.mjs';
import {inspect,locate,readIndex} from './ordered-views.mjs';
import {seekService} from './observation-services.mjs';

import * as temporal from './recurring-witness.mjs';

export function perceive(s,menu,g,options={},repeat=false){
  if(!menu.includes(6))return;
  const ref=locate(s,g,options);
  if(!ref)return repeat?temporal.glimpse(s,menu,g,options):undefined;
  const blind=!!options.unmarkedOrder;
  const index=readIndex(s,ref,g,blind?-1:null);
  if(index==null)return;
  return {mode:'indexed',ref,index,blind,receipts:0,scene:s,menu,visits:new Map(),blocked:new Set(),tried:new Set(),
    features:['comparable-order','two-framed-scales','point-command'],
    report:{relation:'registration',readings:[0],requirements:[1],
      witnesses:[...index<0?ref.slots:[ref.slots[index]],[ref.sample.x,ref.sample.y]],maintain:false}};
}
export function reanchor(x,s,menu,cost){
  if(x.sequence)return temporal.confirm(x,s,menu,cost);
  const g=generation(cost,'check-view');
  if(!menu.includes(6)||readIndex(s,x.ref,g,x.blind?x.index:null)!==x.index)x.failed='lost-view-reference';
  x.scene=s;x.menu=menu;
  return {continuing:!x.failed,work:g.stats,...x.failed&&{stop:x.failed}};
}

// Maximize spatial coverage of the still unobserved intervals. There
// is no assumption that similarity varies monotonically with position.
// A gap in access is not itself a refutation of any view.
export function nextAddress(n,at,visits,blocked,options={}){
  const spans=[];
  for(let i=0;i<n;){
    if(visits.has(i)||blocked.has(i)){i++;continue}
    const start=i++;
    while(i<n&&!visits.has(i)&&!blocked.has(i))i++;
    const p=options.sequential?start:options.descending?i-1:Math.floor((start+i-1)/2);
    spans.push({p,size:i-start,travel:Math.abs(at-p)});
  }
  if(options.descending)return spans.at(-1)?.p;
  if(options.sequential)return spans[0]?.p;
  return spans.sort((a,b)=>b.size-a.size||a.travel-b.travel)[0]?.p;
}

function reachable(x){
  const candidates=[];
  for(const d of x.menu){
    if(d<1||d>4||x.rejected?.has(d))continue;
    const step=unit[d][x.ref.d];
    if(!step)continue;
    const index=x.index+step;
    if(index>=0&&index<x.ref.slots.length&&!x.visits.has(index))
      candidates.push({index,d});
  }
  return candidates[0];
}

export function construct(x,r,ctx,allows,g,options,why){
  if(x.sequence)return temporal.compare(x,r,ctx,allows,g,options,why);
  const {cost}=ctx;
  if(x.failed||!allows('parallelView','sample')){
    why.stop=x.failed??'no-view-comparison';return;
  }
  const {ref,index}=x;
  const comparison=inspect(x.scene,ref,g,options);
  if(!comparison){why.stop='inspection-limit';return}
  const {locations}=comparison;
  const direct=locations.length===1;
  if(options.freshView)x.visits.clear();
  if(index>=0)x.visits.set(index,comparison);
  const n=ref.slots.length;
  if(!g.spend('formed',n*4+x.menu.length+3))return;
  const target=nextAddress(n,index,x.visits,x.blocked,options);
  const local=x.blind&&index<0?undefined:reachable(x);
  const ordered=allows('receptionWindow','witnesses');
  const facts={open:true,individual:direct,named:direct||target!=null&&!options.onlyAdjacent,
    choice:!direct,ordered,unseen:target!=null||!!local,'coincident-scale':true,
    'persistent-reference':!x.failed,'step-available':!direct&&!!local};
  why.opportunity={index,verified:x.receipts,visibleIndex:!x.blind,visited:x.visits.size,unseen:n-x.visits.size,target,local,comparison};
  let action,adjacent=false;
  if(options.directView){
    if(direct)action='single';
    else if(facts.ordered&&facts.unseen&&(facts.named||local)){
      action='consult';adjacent=!facts.named;
    }
  }else{
    const link=seekService(facts,cost,g,{inheritedReception:options.inheritedView,
      reverseReception:options.reverseView,withholdReception:options.suppressView});
    why.link=link;
    action=link?.dispatch;
    adjacent=link?.selected.includes('adjacent');
  }
  if(!action||g.stats.cuts.length){why.stop='no-supported-view';return}
  const finish=action==='single';
  const address=finish?index:adjacent?local.index:target;
  const command=finish?{d:6,p:locations[0]}:adjacent?{d:local.d}:{d:6,p:ref.slots[address]};
  if(!finish&&!cost.budget.probes){why.stop='view-probe-limit';return}
  const inquiry=!finish&&!x.tried.has(adjacent?'relative':'absolute');
  if(inquiry&&!cost.budget.investigations){why.stop='view-inquiry-limit';return}
  if(!g.spend('formed',3,1))return;
  const visible={index,address,finish,adjacent,comparison,
    expected:finish?'credit':'same-reference-at-new-address',
    rival:finish?'decorative-or-incomplete':'unchanged-or-lost-reference'};
  x.projection={command,visible,inquiry};
  why.realized=visible;
  const unresolved=Math.max(1,n-x.visits.size);
  return {ref:r.ref,scope:[r.id],steps:[command],earliest:1,effect:r.law.effect,
    basis:[{id:r.id,operation:'compare-in-view',remaining:r.law.missing,expected:visible}],
    ...!options.ignoreViewValue&&{measurement:{before:unresolved+1,after:unresolved,
      signal:visible.expected,alternative:visible.rival}},
    done:[r.law.missing],info:[{in:1,test:r.law.test}],exposure:0,
    sideEffects:['missed-identifier','lost-view','consumed-selection'],terminal:finish};
}

export function anticipate(x,s,command,cost){
  if(x.sequence)return temporal.predict(x,command,cost);
  const p=x.projection;
  if(!p||!sameCommand(p.command,command)||!cost.assess(0,4))return;
  return {owned:true,command,test:!p.visible.finish,inquiry:p.inquiry,view:{
    change:p.visible.finish?'credit':'shift',expected:p.visible,rival:p.visible.rival}};
}
export function reflect(x,before,after,t,cost,options){
  if(x.sequence)return temporal.receive(x,after,cost,options);
  const g=generation(cost,'reconcile-view');
  const {visible:v,command}=x.projection;
  const observed=readIndex(after,x.ref,g,x.blind?v.address:null);
  if(observed==null||v.finish){
    x.failed=observed==null?'lost-visual-reference':'unexplained-selection';
    return {status:observed==null?'unmeasured':'contradicted',stop:x.failed,work:g.stats};
  }
  const shifted=observed!==v.index;
  x.tried.add(v.adjacent?'relative':'absolute');
  if(observed!==v.address){
    if(v.adjacent)(x.rejected??=new Set()).add(command.d);
    else x.blocked.add(v.address);
  }
  x.index=observed;
  if(shifted)x.rejected=undefined;
  if(!x.blind&&observed===v.address)x.receipts++;
  return {status:x.blind?'unmeasured':observed===v.address?'confirmed':'contradicted',
    observed:x.blind?null:observed,shifted:x.blind?null:shifted,asked:v.address,unread:x.ref.slots.length-x.visits.size,work:g.stats};
}
