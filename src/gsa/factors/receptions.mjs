// Relational parents are learnt separately for displacement, remote
// change, credit and failure. An earlier measurement can specialise one
// prediction without overwriting the remaining transferred relations.
import {balanced,induce,predict,checkTree} from './induction.mjs';
import {localCues,siteCues} from './passage.mjs';

export const attributes={site:siteCues,local:localCues};
export const readouts=['advance','remote','credit','loss'];
export function outcome({kind,other},field){
  if(!kind||kind==='missing')return;
  if(field==='credit'||field==='loss')return kind===field;
  if(kind==='credit'||kind==='loss'||kind==='absent')return;
  if(field==='advance')return kind==='moves';
  if(field==='remote')return other;
}
export function lesson(rows,field,k){
  const examples=[];
  for(const {choices}of rows){
    const yes=[],no=[];
    for(const q of choices){
      const y=outcome(q,field);
      if(y!=null)(y?yes:no).push(q[k]);
    }
    if(yes.length&&no.length)examples.push({yes,no});
  }
  return balanced(examples);
}
export function train(teachers){
  const model={};
  for(const name of readouts){
    model[name]={};
    for(const [k,vocabulary]of Object.entries(attributes)){
      const data=teachers.map(r=>r[name][k]);
      model[name][k]=induce(data,{sources:2,depth:5,vocabulary});
      checkTree(model[name][k],vocabulary);
    }
  }
  return model;
}
export function concepts(rows){
  const result={};
  for(const name of readouts){
    result[name]={};
    for(const k of Object.keys(attributes))result[name][k]=lesson(rows,name,k);
  }
  return result;
}
export function validatePrior(prior){
  if(!prior||Object.keys(prior).length!==readouts.length)throw Error('Expected four receiving effects');
  for(const field of readouts){
    if(Object.keys(prior[field]).length!==Object.keys(attributes).length)throw Error('Unexpected receiving domain');
    for(const [k,names]of Object.entries(attributes))checkTree(prior[field][k],names);
  }
  return prior;
}

// Conjunctions are created on demand. Look for the smallest observable
// difference able to separate an exception from the other examples
// sharing that parent. Each physical observation is one vote.
function agreement(samples,key){
  let seen=0,sum=0;
  for(const q of samples)if(key(q)){
    seen++;sum+=q.y?1:-1;
  }
  return {seen,sum};
}
function refine(history,t){
  if(!history.length)return;
  const exact=agreement(history,q=>q.site===t.site&&q.local===t.local);
  if(exact.seen)return {...exact,by:'joint'};
  const sites=history.filter(q=>q.site===t.site),context=history.filter(q=>q.local===t.local);
  const pool=[];
  for(const [rows,key]of [[sites,'local'],[context,'site']]){
    if(!rows.length)continue;
    const base=agreement(rows,()=>true);
    if(Math.abs(base.sum)===base.seen){pool.push({...base,by:'parent'});continue}
    for(let j=0;j<attributes[key].length;j++){
      const bit=1<<j;
      const item=agreement(rows,q=>((q[key]^t[key])&bit)===0);
      if(item.seen>=2&&item.seen===Math.abs(item.sum))pool.push({...item,by:'child',key,j});
    }
  }
  if(!pool.length)return;
  const max=Math.max(...pool.map(t=>t.seen)),leaders=pool.filter(t=>t.seen===max);
  if(leaders.some(t=>t.sum!==leaders[0].sum))return;
  return leaders[0];
}
export class Receptions{
  constructor(prior){
    this.prior=prior;this.reset();
  }
  reset(){this.history=Object.fromEntries(readouts.map(k=>[k,[]]))}
  observe({site,local,kind,other}){
    for(const name of readouts){
      const y=outcome({kind,other},name);
      if(y==null)continue;
      const list=this.history[name];
      list.push({site,local,y});
      if(list.length>128)list.shift();
    }
  }
  forecast(t,field){
    const hypotheses={},reasons={};
    for(const [k,vocabulary]of Object.entries(attributes)){
      reasons[k]=[];
      hypotheses[k]=predict(this.prior?.[field]?.[k],t[k],reasons[k],vocabulary);
    }
    const mean=(hypotheses.local+hypotheses.site)/2;
    const answer=refine(this.history[field],t);
    const revised=prior=>answer?.seen?(answer.sum+answer.seen+2*prior)/(2*(answer.seen+1)):prior;
    return {...hypotheses,mean,reasons,answer,learned:revised(.5),combined:revised(mean)};
  }
}
