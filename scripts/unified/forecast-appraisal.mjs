// A preference is a comparison of anticipated consequences. No game,
// command identity or action from a demonstration is an input.
import {conditioned,checkComparisons} from '../../src/gsa/factors/discrimination.mjs';
import {readings} from '../../src/gsa/factors/conditions.mjs';
import {features,encode,checkTree,predict} from '../../src/gsa/factors/induction.mjs';
export const terms=readings;
export const maskOf=forecast=>forecast.reduce((m,p,j)=>p==null?m:m|(1<<j),0);
export const relative=(a,b,mask)=>[a&~b&mask,b&~a&mask];
export const contrast=(tree,pair)=>predict(tree,pair[0],undefined,terms)-predict(tree,pair[1],undefined,terms);
export function qualify(tree){
  if(terms.length>30)throw Error('Too many measurements');
  return checkTree(tree,terms);
}
// Marginal approximation. No independence assumption is required to
// compute a binary contrast from two observed vectors. For uncertain
// estimates this is a heuristic whose ordering has to be tested.
export function integrate(tree,a,b){
  function estimate(t){
    if(!t.test)return t.belief;
    const j=terms.indexOf(t.test);
    if(j<0)throw Error('Invalid premise');
    const x=a[j],y=b[j];
    const p=x==null||y==null?0:x*(1-y);
    if(!p)return estimate(t.else);
    if(p===1)return estimate(t.then);
    return p*estimate(t.then)+(1-p)*estimate(t.else);
  }
  return estimate(tree);
}
export const compare=(tree,a,b)=>integrate(tree,a,b)-integrate(tree,b,a);
// Project the operator onto its operand, including the cells immediately
// ahead of a moving subject. A hit on a large surface has no local code.
import {move,unit,at,locus} from '../../src/gsa/factors/scene.mjs';
import {measure,vocabulary} from '../../src/gsa/factors/comparisons.mjs';


export const conditions=['click','direction','activation','bounded','background','outside','several',
 'passage','material','interior','enclosed','surrounded','shape','one','edge',
 'continues','reverse','axis','changed','initiated','blocked','returns','fromContact',
 'afterMotion','afterGroup','afterChoice','afterArrival','afterReplacement','afterShift','afterGain'];

const tables=new WeakMap();
function table(s){
  if(!tables.has(s)){
    const {parts}=measure(s);
    tables.set(s,new Map(s.objects.map((t,i)=>[t,parts[i]])));
  }
  return tables.get(s);
}
export function aim(s,c,recent){
  const [last,older]=recent,prior=last?.facts??{};
  const motion=move(c.d);
  const contacts=motion?(last?.displacements??[]).map(t=>{
    const p=at(t.p,unit[c.d],t.step);
    return {p,t:s.label(p),floor:t.floor,body:s.label(t.p)};
  }):c.p?[{p:c.p,t:locus(s,c.p)??s.label(c.p)}]:[];
  const objects=contacts.filter(x=>x.t?.bounded);
  const local=objects.map(x=>table(s).get(x.t)).filter(Boolean);
  const values=contacts.map(x=>x.t?.color);
  const a=last?.input,dir=move(a?.d);
  const different=a&&(a.d!==c.d||String(a.p)!==String(c.p));
  const earlier=older?.input;
  const context=encode({
    click:!!c.p,direction:motion,activation:!c.p&&!motion,bounded:objects.length>0,
    background:contacts.some(x=>x.t&&!x.t.bounded),outside:contacts.some(x=>!x.t),several:contacts.length>1,
    passage:contacts.some(x=>x.t&&x.t.color===x.floor),
    material:contacts.some(x=>x.t&&x.body?.color===x.t.color),
    interior:objects.some(x=>x.t.margin>0),enclosed:objects.some(x=>x.t.container),
    surrounded:objects.some(x=>x.t.encloses.length),shape:objects.some(x=>x.t.shape===x.body?.shape),
    one:values.length&&new Set(values).size===1,edge:objects.some(x=>!x.t.margin),
    continues:a&&!different,reverse:motion&&dir&&unit[c.d].every((v,j)=>v===-unit[a.d][j]),
    axis:motion&&dir&&unit[c.d][0]*unit[a.d][0]+unit[c.d][1]*unit[a.d][1]===0,
    changed:different,initiated:!a,blocked:a&&!prior.region,
    returns:earlier&&earlier.d===c.d&&String(earlier.p)===String(c.p),
    fromContact:prior.pointEffect,afterMotion:prior.shifted,afterGroup:prior.group,afterChoice:prior.remote,
    afterArrival:prior.arrival,afterReplacement:prior.replacement,afterShift:prior.ahead,afterGain:prior.newParts
  },conditions);
  return [context,local.reduce((v,p)=>v|p[0],0),local.reduce((v,p)=>v|p[1],0)];
}
export const sensors=[conditions,features,vocabulary];
export function checkPrior(packet){
  const {temporal,models,demand}=packet;
  if(Object.keys(packet).length!==3||!Array.isArray(models)||models.length!==terms.length)throw Error('Unexpected forecasts');
  checkComparisons(temporal);
  qualify(demand);
  for(const trees of models){
    if(!Array.isArray(trees)||trees.length!==sensors.length)throw Error('Invalid sensor');
    for(const [j,s]of sensors.entries())checkTree(trees[j],s);
  }
  return packet;
}
export function appraisal({temporal,models},indices,v,j,proof){
  const probabilities=models[j].map((tree,i)=>{
    const path=proof?[]:undefined;
    const p=predict(tree,indices[i],path,sensors[i]);
    if(proof)proof.push({sensor:i,path,p});
    return p;
  });
  const [spatial,appearance,organization]=probabilities;
  const sensory=(spatial+appearance+organization)/3;
  const temporalValue=conditioned(temporal,v,proof);
  const expectation=(temporalValue+sensory)/2;
  return {temporal:temporalValue,spatial,appearance,organization,sensory,expectation};
}
