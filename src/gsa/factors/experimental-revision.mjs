// A disputed extrapolation predicts its own test. Other known intentions
// and the original action menu are visible. The law being examined is not.
import {derive} from './finite-relations.mjs';
import {extendInputs} from './relation-neighbours.mjs';
import {encoded,sameEncoding} from './collections.mjs';
import {allowed,permissions} from './imagined-permissions.mjs';
import {reconsider} from './conditional-forecasts.mjs';

// Keep the first representative of each complete response pattern.
// All copies of the held pattern must leave the set of rivals.
export function representatives(formula,{values,initial,rules}){
  const seen=new Set(),result=[];
  for(const law of rules){
    const answers=values.map(x=>derive(formula,x,law));
    if(!sameEncoding(answers[0],initial)||answers.some(x=>x==null))continue;
    const key=encoded(answers.slice(1));
    if(seen.has(key))continue;
    seen.add(key);
    result.push({law,answers:answers.slice(1)});
  }
  return result;
}
export function extraOffers(formula,values,initial,models){
  if(!models.length||!values.length)throw Error('Missing models or actions');
  const samples=values.map((x,i)=>({values:x,law:models[i%models.length]}));
  for(const law of models)samples.push({values:values[0],law});
  const original=new Set(values.map(encoded)),offers=[];
  for(const {values:x}of extendInputs(formula,samples,0,values)){
    if(original.has(encoded(x)))throw Error('The new test is an offered action');
    const projections=models.map(law=>derive(formula,x,law));
    if(projections.some(z=>z==null))continue;
    offers.push({values:x,forecasts:projections.map(y=>permissions(formula,initial,[y]))});
  }
  return offers;
}
const bit=(t,intent)=>allowed(t,intent)!==1;
const distance=(x,y)=>x.reduce((v,t,j)=>v+Number(t!==y[j]),0);

export function inventTest(matrix,index,signals,intent,offers,limit=24){
  const x=reconsider(matrix,index,signals);
  if(!x.independent||!x.conflict||!x.resolved||x.choices.revise===x.choices.prior)return;
  if(!Number.isInteger(limit)||limit<=0)throw Error('Invalid test budget');
  const target=matrix[index],disputes=[],cache=new Map();
  let checks=0;
  for(const {values,forecasts}of offers){
    const row=forecasts.map(t=>bit(t,intent)),id=row.map(Number).join('');
    if(row.length!==target.length)throw Error('Changed hypothesis vocabulary');
    if(!cache.has(id)){
      const trial=matrix.map((t,i)=>i===index?row:t);
      const y=reconsider(trial,index,signals);
      if(y.choices.revise===y.choices.prior)cache.set(id,null);
      else{
        const answered=[false,true].map(answer=>reconsider([...matrix,row],index,signals.concat(answer)).choices.revise);
        const separation=distance(target,row);
        const contrast=y.independent&&separation>0&&separation<target.length;
        const unfamiliar=contrast&&!matrix.some(r=>distance(r,row)===target.length);
        const pair={unfamiliar,prior:y.choices.prior,challenger:y.choices.revise,distance:separation,
          unseen:y.independent,different:separation>0,opposite:separation===target.length,
          fresh:contrast,
          changes:answered[0]!==answered[1],answered};
        cache.set(id,pair);
      }
    }
    checks++;
    const candidate=cache.get(id);
    if(!candidate)continue;
    disputes.push({values,...candidate});
    if(disputes.length>=limit)break;
  }
  const nearest=z=>z.reduce((a,b)=>!a||b.distance<a.distance?b:a,undefined);
  const filtered=disputes.filter(t=>t.changes);
  const select={first:disputes[0],nearest:nearest(disputes),
    different:nearest(disputes.filter(t=>t.different)),
    fresh:nearest(disputes.filter(t=>t.fresh)),changes:nearest(filtered),
    distinct:nearest(filtered.filter(t=>t.fresh)),unfamiliar:nearest(disputes.filter(t=>t.unfamiliar))};
  return {prior:x.choices.prior,revised:x.choices.revise,explained:x.explained,symmetric:x.symmetric,
    checks,forecasts:cache.size,disputes:disputes.length,select};
}
export function answerTest(plan,test,response){
  if(!test||response==null)return {vote:plan.prior,refit:plan.prior};
  if(typeof response!=='boolean'||test.prior===test.challenger)throw Error('Indecisive test');
  const supports=test.challenger===response;
  return {vote:supports?plan.revised:plan.prior,refit:test.answered[Number(response)]};
}
