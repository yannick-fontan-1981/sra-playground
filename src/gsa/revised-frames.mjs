import {at,unit,key} from './factors/scene.mjs';
import {inverse} from './identity-inquiry.mjs';
import {predict} from './representation-search.mjs';
import {expectationFor} from '../sic/expected-coherences.ts';

const vec=c=>unit[Number(c.at(-1))];
const px=(rows,[x,y])=>rows[y]?.[x];
const same=(p,q)=>key(p)===key(q);

// Revise the assumption of a fixed origin, retaining the inferred axes.
// Fit the extra degree of freedom on the contradiction, then test on a
// different observation. Fitting alone cannot confirm the extension.
function matches(model,command,rows){
  if(px(rows,model.centre)!==model.body)return false;
  for(let i=1;i<=4;i++){
    const c='ACTION'+i;
    if(px(rows,predict(model,c))!==(command===c?model.marker:model.body))return false;
  }
  return true;
}
export function lift(offer,rows,budget){
  const alternatives=[];
  for(const map of offer.models){
    if(matches(map,offer.command,rows))continue;
    for(let stride=1;stride<=budget.maxStride;stride++){
      const centre=at(map.centre,vec(offer.command),stride);
      const model={...map,centre};
      if(matches(model,offer.command,rows))alternatives.push({model,stride,origin:map.centre});
      if(alternatives.length>budget.candidates)return [];
    }
  }
  return alternatives;
}

export class MovingOrigin {
  constructor(candidates,command,source){
    this.candidates=candidates;
    this.command=command;
    this.source=source;
  }
  offer(menu,source,_,current){
    const command=inverse(this.command);
    if(!menu.includes(command))return;
    const question=expectationFor('C17',source,['transition',this.source,current,this.command],
      ['opposé',this.command,command],['disponible',command]);
    if(!question)return;
    const tests=this.candidates.map(h=>{
      const centre=at(h.model.centre,vec(command),h.stride);
      const map={...h.model,centre};
      return {...h,centre,marker:predict(map,command)};
    });
    return {command,stage:'moving-origin',question,tests};
  }
  review(offer,rows){
    const hits=offer.tests.filter(t=>matches({...t.model,centre:t.centre},offer.command,rows));
    if(hits.length!==1)return {status:hits.length?'ambiguous':'refuted',hits};
    const h=hits[0];
    return {status:'moving-origin-supported',centre:h.centre,displaced:h.model.centre,
      model:h,scope:'translation plus orientation',withdraw:'constant centre'};
  }
}

// Consequences of the new representation are tested outside the fitting pair.
export class Application {
  constructor(result,search,offer,exposed){
    this.result=result;
    this.search=search;
    this.exposed=exposed;
    this.previous=offer.command;
  }
  offer(menu,source,_,current,rows){
    const r=this.result;
    if(r.model){
      const c=menu.find(c=>!this.search.seen.has(c));
      if(!c)return;
      const marker=predict(r.model,c);
      return {stage:'predict-marker',command:c,prediction:r.centre,marker,model:r.model};
    }
    const m=this.search.models.find(h=>same(h.centre,r.centre)&&same(h.dest,r.displaced));
    const options=[];
    for(const command of menu){
      if(command===this.previous||command===inverse(this.previous))continue;
      const offset=vec(command),target=at(m.centre,offset,m.d);
      const pairs=m.mask.map(p=>({p,to:at(p,offset,m.d)}));
      if(pairs.some(t=>px(rows,t.to)===undefined))continue;
      const fit=pairs.filter(t=>px(this.exposed,t.p)===px(rows,t.to)).length;
      options.push({command,target,fit,pairs});
    }
    const best=options.sort((a,b)=>b.fit-a.fit)[0];
    if(!best)return;
    const {command,target,pairs}=best;
    const question=expectationFor('C13',source,['prévoit','control',command,key(target)],
      ['prévoit','stationary',command,key(m.centre)],['disponible',command]);
    return {stage:'cross-axis',command,question,prediction:target,origin:m.centre,
      tone:m.tone,pairs,options:options.map(({command,fit})=>[command,fit])};
  }
  review(offer,rows){
    if(offer.stage==='predict-marker'){
      const supported=matches(offer.model,offer.command,rows);
      return {status:supported?'marker-hit':'marker-miss',supported};
    }
    const arrived=offer.pairs.filter(t=>px(rows,t.to)===offer.tone&&px(rows,t.p)!==offer.tone).length;
    return {status:2*arrived>offer.pairs.length?'cross-supported':'unverified',
      arrived,total:offer.pairs.length};
  }
}
