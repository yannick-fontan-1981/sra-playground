// A learner bound only to its own public run. An editable correspondence
// is usable whether the free variable belongs to an example or to the
// consequence. No previous proposal, goal or selected path enters here.
import {trialWindow} from './operation-window.mjs';
import {record} from '../atlas/catalogue.mjs';
import {withControls} from './expression-inquiry.mjs';
import {observeMarks} from './symbol-observations.mjs';
import {emptyMemory,begin,position,advance,reading,equal,forecastChange,
  attribute,compareEffect} from './term-effects.mjs';
import {proposeTerms} from './term-projects.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const layout=x=>[x.axes,x.links,x.words.map(t=>[t.kind,t.box,t.symbols.length])];

function forecast(x,command,cost,options){
  const s=x.terms,p=s.pending,{d}=command;
  if(!p||!cost.assess(0,p.all.length+s.orders.length))return;
  const {at,all,values,kind,width,need,choice}=p;
  if(p.move.includes(d)){
    const possible=s.orders.map(order=>advance(order,at,d,x.report.axes[0]));
    return {view:{change:'move-focus',from:at,position:possible[0],
      alternatives:[...new Set(possible)]},possible,d};
  }
  if(!p.edit.includes(d))return;
  const f=forecastChange(s,d,all[at],values,kind,width,options);
  if(s.window){
    f.window=s.window.next(at,f.before,d,[kind,width],cost);
    if(!f.window)return;
  }
  const credit=!!choice&&need.length===1&&need.includes(at)&&equal(f.predictions,p.wanted);
  const change=credit?'credit':f.partial?'experiment-on-term':'alter-term';
  return {view:{change,at,kind,width,...f},d,test:f.partial};
}
function observe(x,scene,t,cost,menu,options,beforeScene){
  const s=x.terms,p=s.pending;
  const {report:next,partition}=observeMarks(scene,menu,cost,options);
  if(!next?.focus||!same(layout(next),layout(x.report)))
    return {status:'unmeasured',stop:'term-frame-changed'};
  const {width,all,at,kind,values,choice}=p;
  if(!cost.assess(0,next.forms.length*width+values.flat().length))
    return {status:'unmeasured',stop:'term-reading-budget'};
  const resulting=reading(next,width,s.shapes);
  const effect=compareEffect(values,resulting,all[at]);
  const focus=position(next.focus,all);
  if(focus<0||!effect||effect.others.length)
    return {status:'contradicted',stop:'outside-supported-change',actual:effect?.others};
  x.report=next;
  if(partition||x.partition)x.partition=partition;
  s.pending=undefined;
  if(t.possible){
    s.window?.interrupt();
    const before=s.orders.length;
    if(effect.changed.length)return {status:'contradicted',stop:'unexpected-edit'};
    s.orders=s.orders.filter((_,i)=>t.possible[i]===focus);
    if(!s.orders.length)return {status:'contradicted',stop:'unsupported-navigation'};
    return {status:t.view.position===focus?'confirmed':'contradicted',
      position:focus,from:at,possible:s.orders.length,
      ...s.orders.length<before&&{revision:'traversal-order'}};
  }
  let timing;
  if(s.window&&focus===at){
    // An unchanged quotient of the shapes need not be a silent action.
    // Require the entire input image to agree before keeping the relation.
    if(!effect.changed.length){
      if(!cost.assess(0,scene.w*scene.h))return {status:'unmeasured',stop:'window-budget'};
      if(!same(beforeScene.rows,scene.rows)||!same(menu,s.menu))return {status:'contradicted',stop:'other-visible-change'};
    }
    timing=s.window.settle(at,t.view.before,t.d,[kind,width],!!effect.changed.length,cost);
    if(!timing)return {status:'unmeasured',stop:'window-budget'};
    if(!effect.changed.length)return {status:'contradicted',revision:'stationary-effect',position:focus,timing};
  }
  if(focus!==at||!effect.changed.length)
    return {status:'contradicted',stop:'wrong-mutable-support'};
  const expected=t.view.predictions.every((v,i)=>v==null||v===effect.value[i]);
  // A forecast can be refuted even when its support is correct.
  const learned=options.noLearning?null:attribute(s,width,kind,t.d,t.view.before,effect.value);
  if(t.view.partial)s.investigated.add(kind);
  const refused=!!choice&&same(choice.target,resulting);
  if(refused)s.excluded.add(JSON.stringify(choice.target));
  return {status:expected&&!refused?'confirmed':'contradicted',learned,position:focus,...timing&&{timing},
    actual:effect.value,changed:effect.changed,
    revision:refused?'incomplete-equation':!expected?'substitution-refuted':
      learned?.added?'new-substitution':undefined};
}
export function createInquiry({terms={},responseWindow,...settings}={}){
  if(responseWindow!==undefined)trialWindow(responseWindow);
  record(terms,[],['disabled','noRight','literal','rigid','noInverse','noLearning',
    'noDiscovery','forget','cacheOnly','firstBinding','rebuild','discardCheck','oneHop','noConverse',
    'deficits','firstDeficit','anySource','observeDeficit','rebuildQuestion','inferUnit','singleUnit',
    'boundQuestions','checkReverse','directQuestions','directTargets','payConverse']);
  if(Object.values(terms).some(t=>typeof t!=='boolean'))throw Error('Invalid term study');
  if(terms.disabled)return withControls(settings);
  const options=Object.freeze({...terms});
  let memory=emptyMemory(),present;
  const model=withControls(settings,{
    reading:options,
    open(x){
      present=x.terms=begin(memory);
      if(responseWindow)present.window=trialWindow(responseWindow);
    },
    build:(r,c,x)=>proposeTerms(r,c,options,x),
    forecast:(x,_scene,command,cost)=>forecast(x,command,cost,options),
    examine:(x,_previous,scene,t,cost,_base,menu)=>observe(x,scene,t,cost,menu,options,_previous)
  });
  return Object.freeze({...model,
    receive(out){
      const feedback=model.receive(out);
      if(out.credit){
        if(!options.forget&&present?.evidence&&feedback.reads.some(t=>t.relation==='expression'&&t.terminal))
          memory={laws:present.laws,width:present.width};
        else if(options.forget)memory=emptyMemory();
        present=undefined;
      }
      return feedback;
    },
    boundary(change){
      model.boundary(change);
      if(change)memory=emptyMemory();
      present=undefined;
    }
  });
}