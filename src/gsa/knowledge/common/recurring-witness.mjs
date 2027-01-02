// A repeated addressable event can supply its own reference. The previous
// set is retained only through a measured transition of a disjoint signal.
import {sameCommand} from '../../factors/scene.mjs';
import {advanced,describe,measureRow,occurrences,scales} from './occurrence-collections.mjs';
import {align} from './witness-continuity.mjs';
import {seekService} from './observation-services.mjs';
import {generation} from './generation.mjs';

export function glimpse(s,menu,g,options){
  const lines=scales(s,g),ref=lines?.[0];
  if(!ref?.constant||lines[1]?.list.length===ref.list.length)return;
  const list=occurrences(s,lines,g,options);
  if(list?.length!==1||g.stats.cuts.length)return;
  const state=measureRow(s,ref,g);
  if(!state)return;
  return {mode:'indexed',sequence:true,ref,lines,state,scene:s,list,past:[],menu,measured:0,
    features:['comparable-order','potential-succession','point-command'],
    report:{relation:'registration',readings:[0],requirements:[1],
      witnesses:[list[0].p,ref.list[0].p],maintain:false}};
}
export function confirm(x,s,menu,cost){
  const g=generation(cost,'revisit-collection');
  if(!menu.includes(6)||!g.spend('inspected',x.list.length)||s.w!==x.scene.w||s.h!==x.scene.h)
    x.failed='lost-collection';
  x.scene=s;x.menu=menu;
  return {continuing:!x.failed,work:g.stats,...x.failed&&{stop:x.failed}};
}
function evidence(x,now,g,options){
  const prior=options.allPast?x.past:x.past.slice(-1);
  if(!g.spend('inspected',prior.reduce((n,p)=>n+p.items.length,0)))return;
  const from=prior.flatMap(({items,chosen})=>items.filter((_,i)=>
    options.singleSource?chosen===i:options.unselectedOnly&&items.length>1?chosen!==i:true));
  const axes=['colour','orientation','size'].filter(k=>!options.noReframe&&
    !(k==='colour'&&options.fixedHue||k==='size'&&options.fixedScale||k==='orientation'&&options.fixedPose));
  const relation=align(from,now,axes,g,{full:!options.smallestOnly});
  return {sources:from.length,relation};
}

export function compare(x,r,ctx,allows,g,options,why){
  if(x.failed||!allows('recurringWitness','correspondence')){
    why.stop=x.failed??'no-temporal-witness';return;
  }
  const {cost}=ctx,list=x.list;
  const now=describe(list,g,options);
  if(!now||!g.spend('formed',list.length+1)){why.stop='collection-cost';return}
  if(!g.spend('inspected',list.length*3))return;
  const marked=list.flatMap((t,i)=>t.emphasized?[i]:[]);
  const singled=list.length===1?0:!options.blindMark&&marked.length===1?marked[0]:undefined;
  const origin=options.skipReference?null:evidence(x,now,g,options);
  const match=origin?.relation;
  const index=singled??match?.index;
  const shifted=match?.retained.some(q=>q.changed.length>0);
  const complete=x.measured+1===x.ref.list.length;
  const same=!!match?.retained.some(q=>!q.changed.length);
  const obs={count:list.length,singled:singled??null,marked,measured:x.measured,
    rows:x.state.length,places:list.map(t=>t.p),from:origin?.sources??0,match:match??null,
    witnesses:list.map(t=>({region:t.box,extent:t.bbox,attention:t.attention??null}))};
  why.opportunity=obs;
  const facts={open:true,individual:singled!=null,named:index!=null,choice:singled==null,
    ordered:allows('receptionWindow','witnesses'),unseen:x.measured>0,
    'persistent-reference':same,'coincident-scale':same,
    'common-structure':match?.index!=null,'conversion-available':!!shifted,
    'bounded-change':!!shifted&&!options.noReframe};
  let action;
  if(options.directView){
    if(singled!=null)action='single';
    else if(facts.ordered&&facts.unseen&&facts.named&&(same||shifted))action='consult';
  }else{
    const link=seekService(facts,cost,g,{inheritedReception:options.inheritedView,
      reverseReception:options.reverseView,withholdReception:options.suppressView});
    why.link=link;
    action=link?.dispatch;
  }
  if(!action||index==null||g.stats.cuts.length){why.stop=match?.lack??'no-supported-view';return}
  if(!g.spend('formed',2,1))return;
  const command={d:6,p:list[index].p},inquiry=!x.measured;
  const visible={index,complete,measured:x.measured,guess:singled!=null?'unique-salience':'common-witness',
    expected:complete?'credit':'another-position-registered',
    rival:'repeat-or-regress',changes:match?.live??[]};
  x.projection={visible,command,inquiry,items:now};
  why.realized=visible;
  const unresolved=x.ref.list.length-x.measured;
  return {ref:r.ref,scope:[r.id],steps:[command],earliest:1,effect:r.law.effect,
    basis:[{id:r.id,operation:'compare-in-view',remaining:r.law.missing,expected:visible}],
    ...!options.ignoreViewValue&&{measurement:{before:unresolved+1,after:unresolved,
      signal:visible.expected,alternative:visible.rival}},
    done:[r.law.missing],info:[{in:1,test:r.law.test}],exposure:0,
    sideEffects:['unrelated-meter','loss-of-a-reference','false-repetition'],terminal:complete};
}

export function predict(x,command,cost){
  const p=x.projection;
  if(!p||!sameCommand(p.command,command)||!cost.assess(0,4))return;
  return {owned:true,command,test:!p.visible.complete,inquiry:p.inquiry,
    view:{change:p.visible.complete?'credit':'independent-increment',expected:p.visible,rival:p.visible.rival}};
}
export function receive(x,after,cost,options){
  const g=generation(cost,'review-continuity');
  const {visible,items}=x.projection;
  const weak=[];
  const stop=(reason,status='unmeasured')=>({status,stop:reason,work:g.stats});
  if(visible.complete)return stop('absent-completion','contradicted');
  const state=measureRow(after,x.ref,g,options.strictIndicator?null:x.state,weak);
  const observation=advanced(x.ref,x.state,state);
  if(!options.ignoreCounter&&!observation)
    return observation===false?stop('disproved-increment','contradicted'):stop('unreadable-progress');
  const lines=options.freshScale?scales(after,g):x.lines;
  const next=lines&&occurrences(after,lines,g,options);
  if(!next?.length||g.stats.cuts.length)return stop('missing-referents');
  if(!g.spend('formed',items.length+next.length))return stop('capacity');
  x.past.push({items,chosen:visible.index});
  if(!options.allPast&&x.past.length>1)x.past.shift();
  x.list=next;
  x.state=state??x.state;
  x.measured++;
  x.report.witnesses=[...next.map(t=>t.p),x.ref.list[0].p];
  return {status:options.ignoreCounter?'unmeasured':'confirmed',
    advanced:options.ignoreCounter?null:observation,weak,seen:next.length,work:g.stats};
}
