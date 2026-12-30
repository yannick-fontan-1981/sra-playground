// The same questions can be posed to a set of visible demonstrations
// and to a history of interventions. Nothing acquired while examining a
// competing command is allowed to change the history of the chosen one.
import {move,unit,at,locus} from './scene.mjs';
import {continuation} from './conditions.mjs';
import {induceCases,infer} from './cases.mjs';
import {describe} from './induction.mjs';
export const channel=c=>c.p?'point':move(c.d)?'translation':'activation';
export const focus=c=>c.p?'pointEffect':move(c.d)?'ahead':'region';
export const secondary=c=>c.p?'remote':move(c.d)?'offAxis':'replacement';

export function context(s,c,past){
  const source=past.at(-1);
  const actions=past.slice(-3).map(t=>t.d).concat(c.d);
  const result={actions,events:past.slice(-3).map(t=>t.events)};
  let target;
  if(c.p)target=locus(s,c.p)??s.label(c.p);
  else if(move(c.d)&&source?.motion?.length){
    const [t]=source.motion;
    const p=at(t.p,unit[c.d],t.step);
    target=s.label(p);
    result.passage=[t.floor==null?'?':t.floor,target?.color??'outside'];
  }
  if(target){
    result.material=[target.color];
    if(target.bounded){
      result.traits=[describe(target)];
      result.neighbors=Array.from(target.neighbors,i=>s.all[i]?.color??-1);
      result.contents=target.encloses.map(t=>t.color);
    }
  }
  return result;
}
export function within(examples){
  const sorted=new Map();
  // Resolve at most one instance per intervention. Duplicated fields do
  // not make a new type of evidence for a binary distinction.
  for(const x of examples){
    const k=JSON.stringify(x.fields),old=sorted.get(k);
    if(old&&old.label!==x.label)return;
    if(!old)sorted.set(k,x);
  }
  const cases=[...sorted.values()];
  const yes=cases.filter(x=>x.label).length;
  if(Math.min(yes,cases.length-yes)<2)return;
  return cases;
}
export class Experiments{
  history=[];
  memory=new Map();
  models=new Map();
  answers=new Map();
  constructor(options={}){this.options={...options,bags:['neighbors','contents']}}
  boundary(){
    this.answers.clear();
    this.history=[];
  }
  learn(s,c,n,delta,facts,ref){
    this.answers.clear();
    const fields=context(s,c,this.history);
    const record={d:c.d,ref,fields,motion:continuation(n,delta.pairs),
      events:['pointEffect','region','shifted','replacement','remote','group'].map(k=>facts[k]?1:0).join('')};
    for(const name of [focus(c),secondary(c)]){
      const rows=this.memory.get(name)??[];
      rows.push({fields,label:facts[name],ref});
      if(rows.length>32)rows.shift();
      this.memory.set(name,rows);
      this.models.delete(name);
    }
    this.history.push(record);
    if(this.history.length>3)this.history.shift();
  }
  fit(name){
    if(!this.models.has(name)){
      const source=this.memory.get(name)??[],models=[];
      let last=Infinity;
      for(const span of [32,16,8]){
        const k=Math.min(span,source.length);
        if(k>=last)continue;
        last=k;
        const rows=source.slice(-span);
        const items=within(rows);
        if(!items)continue;
        const model=induceCases(items,this.options);
        if(model)models.push({model,rows:items});
      }
      this.models.set(name,models);
    }
    return this.models.get(name);
  }
  ask(s,c){
    const fields=context(s,c,this.history),questions=[];
    const signature=JSON.stringify(fields);
    if(this.answers.has(signature))return this.answers.get(signature);
    for(const name of [focus(c),secondary(c)]){
      const rows=this.memory.get(name)??[];
      const past=rows.at(-1)?.label;
      const vote=rows.reduce((a,r)=>a+(r.label?1:-1),0);
      const forecasts=[];
      for(const {model,rows:sample}of this.fit(name)){
        const prediction=infer(model,fields);
        if(!prediction)continue;
        const {label,program,ties,dissent,other,total}=prediction;
        forecasts.push({label,program,ties,dissent,other,total,refs:sample.map(t=>t.ref)});
      }
      const answer=forecasts[0];
      const split=forecasts.some(x=>x.label!==answer.label);
      questions.push({name,fields,answer,split,past,majority:vote>0||!vote&&!!past});
    }
    this.answers.set(signature,questions);
    return questions;
  }
}
