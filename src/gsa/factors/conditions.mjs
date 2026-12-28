// A single language of antecedents for any binary observation. Only
// evidence available before the command can instantiate an antecedent.
// Coefficients learned from other worlds are small signed integer votes.
// The policy never receives the identity or table of a single source.
import {locus,move,unit,at,key} from './scene.mjs';
import {describe} from './induction.mjs';
import {family} from './interaction.mjs';

export const terms=['frequency','operation','command','repeat','switch','operands',
  'contact','afterMovement','afterSelection','afterResponse','afterCoupling',
  'afterChange','afterReplacement','afterPeripheral','previousValue',
  'persistence','twoValues','operationAndValue','commandAndValue','sameOperandAndValue',
  'samePlace','previousOperation','afterTwoOperations'];
export const readings=['region','periphery','both','pointEffect','vicinity','remote','towards','arrival',
  'shifted','group','rigid','carried','divergent','ahead','contrary','offAxis',
  'newParts','missingParts','unseen','extinct','numberUp','numberDown','populationUp','populationDown',
  'lossInField','boundary','recolor','replacement'];
const pointing=new Set(['pointEffect','vicinity','remote','towards','arrival']);
const directional=new Set(['ahead','contrary','offAxis']);
export const measurable=(name,c)=>pointing.has(name)?!!c.p:directional.has(name)?move(c.d):true;
const sym=b=>b==null?'?':b?'+':'-';
export const experience=()=>({records:new Map(),recent:[],count:0});
export function clearHistory(h){h.recent=[]}
const mask=t=>t?.bounded?t.facts??describe(t):t?'field':'outside';
export function binding(h,s,c){
  const f=family(c.d),v=h.recent[0],u=h.recent[1],last=v?.facts??{};
  const subject=c.p&&locus(s,c.p);
  const sources=v?.displacements??[];
  const outward=move(c.d)?sources.map(t=>{
    const z=at(t.p,unit[c.d],t.step);
    return [mask(s.label(z)),s.label(z)?.color===t.floor].join('/');
  }).sort().join(','):'';
  const operands=subject?mask(subject):outward||f;
  const place=subject?key(c.p):sources.map(t=>key(t.p)).sort().join('/');
  const pre=v?.f??'start',earlier=u?.f??'start';
  return contextual({f,d:c.d,operands,place,pre,earlier,last,older:u?.facts??{}});
}
function contextual({f,d,operands,place,pre,earlier,last,older}){
  const shared=['*',f,String(d),f===pre?'continue':'different',pre+'>'+f,
    f+'/'+operands,String(d)+'/'+operands,
    f+sym(last.shifted),f+sym(last.pointEffect),f+sym(last.region),f+sym(last.group),
    f+sym(last.recolor),f+sym(last.replacement),f+sym(last.periphery)];
  return {shared,f,d,operands,place,pre,earlier,last,older};
}
// Project one changed aspect of history. The offered roles are
// conditional assumptions. Never reuse a judgment made on a real
// image as if it had been issued for this hypothetical continuation.
export function nextContext(present,pre,last){
  return contextual({...present,pre,last,older:present.last,earlier:present.pre});
}
function values(b,name){
  const a=sym(b.last[name]),z=sym(b.older[name]);
  return [...b.shared,a,null,z+a,b.f+a,b.d+a,b.f+'/'+b.operands+a,
    b.d+'@'+b.place,b.pre,b.earlier+'>'+b.pre+'>'+b.f];
}
function bank(h,name){
  if(!h.records.has(name))h.records.set(name,terms.map(()=>new Map()));
  return h.records.get(name);
}
export function votes(h,b,name){
  const records=h.records.get(name);
  return values(b,name).map((key,i)=>{
    if(terms[i]==='persistence')return b.last[name]==null?0:b.last[name]?1:-1;
    const pair=records?.[i].get(key);
    return pair?(pair.yes-pair.no)/(pair.yes+pair.no+2):0;
  });
}
export function remember(h,b,facts,displacements=[]){
  for(const name of readings){
    const actual=facts[name];
    if(typeof actual!=='boolean')continue;
    const maps=bank(h,name);
    for(const [i,key] of values(b,name).entries()){
      if(key===null)continue;
      const slot=maps[i];
      if(!slot.has(key))slot.set(key,{yes:0,no:0});
      slot.get(key)[actual?'yes':'no']++;
    }
  }
  h.count++;
  h.recent.unshift({f:b.f,facts,displacements});
  if(h.recent.length>2)h.recent.pop();
}
export function continuation(n,pairs){
  return pairs.filter(t=>t.now.margin>0).slice(0,6).map(({old,now,d})=>({
    p:now.p,step:Math.max(Math.abs(d[0]),Math.abs(d[1])),floor:n.label(old.p)?.color}));
}
export function checkRules(rules){
  if(!Array.isArray(rules)||rules.length>terms.length||new Set(rules.map(t=>t.term)).size!==rules.length)
    throw Error('Invalid conditional vocabulary');
  for(const t of rules)if(!terms.includes(t.term)||!Number.isSafeInteger(t.weight)||Math.abs(t.weight)>24||
    !t.weight||Object.keys(t).length!==2)throw Error('Invalid conditional rule');
  return rules;
}
export function estimate(rules,vector,proof){
  let logit=0;
  for(const {term,weight} of rules){
    const input=vector[terms.indexOf(term)];
    logit+=input*weight/4;
    if(proof&&input)proof.push({term,weight,input});
  }
  return 1/(1+Math.exp(-logit));
}
// Conservative reference before the experience of other worlds.
export const localRules=[{term:'operation',weight:8}];
export function foresee(h,b,name,rules){
  const proof=[],p=estimate(rules,votes(h,b,name),proof);
  return {name,p,proof};
}
