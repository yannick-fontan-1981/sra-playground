// A context can label several instances. Look for shared geometry
// before considering a particular color as a label. No prescribed
// direction, side of the image, alphabet, separator or sample count.
import {by,inside,contains,key} from './scene.mjs';
import {induceCases,infer,isolateCase,caseExperiment} from './cases.mjs';
import {tokens} from './symbols.mjs';
export {tokens};

export const dimension=t=>key([t.a,t.b]);
export function lines(group,axis){
  return [...by(group,t=>t.p[1-axis]).values()].map(g=>g.sort((a,b)=>a.p[axis]-b.p[axis]));
}
const proportion=(a,b)=>a.a*b.b===b.a*a.b;
export const fields=g=>({items:g.map(t=>t.color)});
function disjoint(group){
  const sorted=group.slice().sort((a,b)=>a.x-b.x||a.y-b.y);
  for(let i=0;i<sorted.length;i++){
    const t=sorted[i];
    for(let j=i+1;j<sorted.length&&sorted[j].x<=t.r;j++){
      if(sorted[j].s>=t.y&&sorted[j].y<=t.s)return false;
    }
  }
  return true;
}
export function panels(s){
  const ideas=[];
  for(const group of by(s.all.filter(t=>!t.rectangular),dimension).values()){
    if(group.length<2||!disjoint(group))continue;
    const labels=new Set(group.map(t=>t.color));
    if(labels.size<2)continue;
    const outside=s.objects.filter(x=>!group.some(t=>contains(t.bbox,x.p)));
    const options=tokens(outside,labels);
    if(!options.length)continue;
    const index=new Map();
    for(const x of s.objects){
      const context=group.find(t=>inside(x.bbox,t.bbox));
      if(context)index.set(x,context);
    }
    for(const family of by([...index.keys()],t=>t.shape).values()){
      const inContext=by(family,t=>index.get(t));
      if(inContext.size!==group.length||new Set(family.map(t=>t.color)).size<2)continue;
      const domain=new Set(family.map(t=>t.color));
      const questions=by(outside.filter(t=>domain.has(t.color)&&t.rectangular===family[0].rectangular&&
        proportion(family[0],t)),t=>t.shape);
      if(!questions.size)continue;
      for(const axis of [0,1]){
        const cases=[];
        for(const [context,population]of inContext){
          for(const g of lines(population,axis))cases.push({fields:fields(g),label:context.color,
            context:context.bbox,sites:g.map(t=>t.bbox)});
        }
        if(cases.length<2*labels.size||!cases.some(r=>r.sites.length>1))continue;
        const balance=Math.min(...[...by(cases,r=>r.label).values()].map(a=>a.length));
        if(balance<2)continue;
        for(const query of questions.values())for(const g of lines(query,axis)){
          const probes=options.filter(o=>g.every(v=>!o.get(v.color)?.includes(v)));
          if(!probes.length)continue;
          ideas.push({axis,cases,queries:[{group:g,fields:fields(g)}],options:probes,balance,
            reference:group.map(t=>t.bbox)});
        }
      }
    }
  }
  return ideas;
}
export function answers(s,options={}){
  const possible=[];
  for(const data of panels(s)){
    // The border and every item can all be made of the very same
    // material. This identity is compatible with grouping alone.
    if(options.nonTrivial&&data.cases.every(x=>x.fields.items.every(v=>v===x.label)))continue;
    const config={...options,products:!!options.componentTests};
    const base=induceCases(data.cases,{...config,sampleLaws:false});
    let extra;
    for(const query of data.queries){
      const first=infer(base,query.fields);
      const extend=options.sampleLaws&&(!first||first.dissent);
      if(extend)extra??=induceCases(data.cases,config);
      const model=extend?extra:base;
      const rule=extend?infer(model,query.fields):first;
      if(!rule||rule.dissent)continue;
      if(options.sampleLaws)rule.experiment=caseExperiment(model,query.fields);
      const strength=2*data.balance-rule.program.cost/4;
      for(const choice of data.options){
        const [t]=choice.get(rule.label);
        possible.push({t,rule,strength,data,query});
      }
    }
  }
  return possible.sort((a,b)=>b.strength-a.strength||b.data.cases.length-a.data.cases.length);
}
// Put a correspondence at risk. An updated query supports the
// usefulness of the intervention, not the truth of the label.
export function suggest(s,menu,options,e,plans){
  if(!options.interpret||options.noPanel||!menu.includes(6))return;
  const candidates=answers(s,{...options,noAmount:options.noCardinality});
  // A label can also appear in an outcome display after the input.
  // Prefer supports already addressable before any recorded effect.
  if(!options.noPersist&&e.origins){
    for(const x of candidates){
      x.stable=e.origins.get(x.t.kind)?.some(p=>key(p)===key(x.t.p))??false;
      x.strength+=Number(x.stable);
    }
    candidates.sort((a,b)=>b.strength-a.strength);
  }
  const top=candidates[0];
  if(!top||candidates.some(x=>x.strength===top.strength&&x.t!==top.t))return;
  const {data,query,t,rule}=top,command={d:6,p:t.p};
  const tested=e.tried.get('6@'+key(t.p))??0;
  const gap=rule.rival?1-1/(1+rule.rival.program.cost-rule.program.cost):1;
  const utility=Math.log2(1+data.balance)+gap-.03*rule.program.cost-2*tested;
  const proof={stable:top.stable,claim:rule,
    ...options.componentTests&&{separation:isolateCase(rule.program,data.cases,query.fields)},axis:data.axis,examples:data.cases,reference:data.reference,
    population:candidates.length,query:{fields:query.fields,sites:query.group.map(t=>t.bbox)},
    identifier:t.color,choice:t.bbox};
  plans.push({command,utility,terms:[t],relation:'induction',classification:proof});
}
export function bindClassification(plan,ask){
  const study=plan.classification;
  if(!study)return;
  const same=JSON.stringify(study.query.fields);
  const anchor=JSON.stringify(study.reference);
  ask('furtherExample',plan.terms[0],true,'the same query remains or the relation has no next case',n=>{
    const alternatives=panels(n).filter(t=>t.axis===study.axis&&JSON.stringify(t.reference)===anchor);
    if(!alternatives.length)return;
    // An unrelated option elsewhere is not evidence that the question
    // being answered disappeared. Track the exact sites as well.
    const persists=alternatives.some(t=>t.queries.some(q=>JSON.stringify(q.fields)===same&&
      JSON.stringify(q.group.map(x=>x.bbox))===JSON.stringify(study.query.sites)));
    return !persists&&alternatives.some(t=>t.queries.some(q=>JSON.stringify(q.fields)!==same));
  });
}
