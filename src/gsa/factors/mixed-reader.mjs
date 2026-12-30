// Order of a possible enabling action and a movement. The origin of a
// proposal is irrelevant. The reader never sees a credit, a following
// observation or the order chosen in the current question.
import {move} from './scene.mjs';
import {OrderReader} from './order-readings.mjs';
import {fitCircumstances,estimate} from './learn-circumstances.mjs';

const activation=c=>c?.d===5||c?.d===6&&Array.isArray(c.p);
export function assignments(a,b){
  if(move(a?.d)&&activation(b))return {step:a,change:b};
  if(move(b?.d)&&activation(a))return {step:b,change:a};
}
export function argumentsOf(record){
  const facts=['operations/'+record.kind];
  for(const [axis,selected]of Object.entries(record.contrast)){
    for(const [name,sign]of selected)facts.push(axis+'/'+(sign>0?'step/':'change/')+name);
  }
  return facts.sort();
}
export class MixedReader{
  constructor(){
    this.history=new OrderReader();this.snapshot=new OrderReader({patches:false});
  }
  sample(scene){
    const present=this.snapshot.prepare(scene),past=this.history.prepare(scene);
    return (a,b)=>{
      const pair=assignments(a,b);
      if(!pair)return;
      const {step,change}=pair;
      return {current:argumentsOf(present(step,change)),experience:argumentsOf(past(step,change))};
    };
  }
  observe(scene,c,n,credit){
    this.history.observe(scene,c,n,credit);
  }
}
const views={constant:[],recent:['operations','history'],appearance:['operations','now'],
  context:['operations','history','now'],projection:['operations','history','now','possible'],
  full:['operations','history','now','possible','effect']};
export const descriptions=Object.keys(views);
export function language(signals,name){
  const terms=views[name];
  if(!terms)throw Error('Unknown operation description');
  const input=name==='appearance'?signals.current:signals.experience;
  return input.filter(word=>terms.includes(word.split('/')[0]));
}
// A training source is a set of prior credited choices. Labels for the
// reversed order are optional training information only. Distribute the
// weight of a both-valid pair over the two feasible choices.
export function train(sources,name,{paid=false,minimum=3,depth=4}={}){
  const groups=sources.map(items=>items.map(t=>{
    if(typeof t.moveFirst!=='boolean')throw Error('Missing order');
    if(paid&&typeof t.both!=='boolean')throw Error('Missing control');
    const facts=language(t,name);
    const labels=paid&&t.both?[true,false]:[t.moveFirst];
    return labels.map(correct=>({facts,correct}));
  }));
  return fitCircumstances(groups,{depth,minimum});
}
export function forecast(signals,name,prior,local){
  const fields=language(signals,name);
  const frozen=estimate(prior,fields)??.5,acquired=estimate(local,fields);
  let leaf=local;
  while(leaf?.split!==undefined)leaf=fields.includes(leaf.split)?leaf.yes:leaf.no;
  const count=leaf?.n??0;
  // The prior weighs as much as one earlier credited episode. Missing
  // evidence is not a negative vote and cannot move the other estimate.
  const joint=count&&prior?(frozen+count*acquired)/(1+count):acquired??frozen;
  return {neutral:.5,frozen,acquired:acquired??.5,joint,count};
}
