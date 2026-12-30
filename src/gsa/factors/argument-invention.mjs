// Open a parameter or an ordinary input before knowing a target. Donor
// memory contains only counts of kinds of edits. No names, operands,
// expected outcomes, coordinates or addresses are accepted as hints.
import {derive} from './finite-relations.mjs';
import {convention} from './relation-signatures.mjs';
import {interfaces} from './variable-arguments.mjs';
const args=interfaces().models;
const encode=x=>JSON.stringify(x);
const equal=(a,b)=>encode(a)===encode(b);
const integer=Number.isSafeInteger;
const union=xs=>[...new Set(xs)];
const active=sample=>({values:sample.values,...sample.law});
export const changedTerms=(a,b)=>{
  const left=active(a),right=active(b);
  return union([...Object.keys(left),...Object.keys(right)]).filter(k=>!equal(left[k],right[k])).sort();
};
function kind(a,b){
  if(typeof b==='boolean')return 'switch';
  if(a==null)return 'supply';
  if(Array.isArray(a)&&Array.isArray(b)){
    if(a.length!==b.length)return b.length>a.length?'add':'remove';
    if(equal(a.map(encode).sort(),b.map(encode).sort()))return 'reorder';
    const edits=a.flatMap((t,i)=>equal(t,b[i])?[]:[kind(t,b[i])]);
    if(edits.length===1)return edits[0];
  }
  if(integer(a)&&integer(b))return b===-a?'reverse':b>a?'increase':'decrease';
  return 'replace';
}
export function effectsOf(formula,first,second){
  const a=active(first),b=active(second);
  return changedTerms(first,second).map(term=>({formula,term,kind:kind(a[term],b[term])}));
}
export function commonEdits(descriptions){
  const freq=new Map();
  for(const {formula,term,kind}of descriptions){
    for(const k of [formula+'/'+term+'/'+kind,formula+'/'+term,'*'+term+'/'+kind,'*'+kind])
      freq.set(k,(freq.get(k)??0)+1);
  }
  return (name,key,variation)=>{
    const weight=k=>Math.log2(1+(freq.get(k)??0));
    return 4*weight(name+'/'+key+'/'+variation)+2*weight(name+'/'+key)+
      weight('*'+key+'/'+variation)+weight('*'+variation)/4;
  };
}
const nums=x=>integer(x)?[x]:x&&typeof x==='object'?Object.values(x).flatMap(nums):[];
const omit=(a,k)=>a.slice(0,k).concat(a.slice(k+1));
const replace=(a,i,b)=>Array.isArray(a)?a.map((t,j)=>i===j?b:t):{...a,[i]:b};
function* edits(value,pool,variable,depth=0){
  if(integer(value)){
    for(const x of union([value+1,value-1,-value,0,...pool]))if(x!==value&&integer(x))yield x;
  }else if(typeof value==='boolean')yield !value;
  else if(value===null){for(const x of pool)yield x}
  else if(Array.isArray(value)){
    if(value.length>1){
      yield value.slice().reverse();
      for(let i=1;i<value.length;i++)yield value.slice(i).concat(value.slice(0,i));
    }
    if(variable(depth)){
      for(let i=0;i<value.length;i++)yield omit(value,i);
      if(value.length)yield [];
      if(value.every(integer))for(const v of pool)if(!value.includes(v))yield [...value,v];
      if(value.length)for(const x of value)yield [...value,x];
    }
    const groups=value.map((item,i)=>edits(item,pool,variable,depth+1));
    let more=true;
    while(more){
      more=false;
      for(const [i,g] of groups.entries()){
        const z=g.next();if(z.done)continue;more=true;
        yield replace(value,i,z.value);
      }
    }
  }else if(value&&typeof value==='object'){
    for(const [k,v]of Object.entries(value))for(const next of edits(v,pool,variable,depth+1))
      yield replace(value,k,next);
  }
}
// Preserve fixed coordinates, costs, arities and matrix dimensions.
function variableLength(formula,term,d){
  if(term==='values')return ['set','bag'].includes(convention(formula).input);
  if(['proposed','matrix','bias','prices','upper','lower','period','step','tuples'].includes(term))return false;
  if(['changes','edges','swaps','layers'].includes(term))return d===0;
  if(term==='links')return d<2;
  if(['events','steps','rules','edits'].includes(term))return d!==1;
  if(term==='replies')return d>0;
  return true;
}
function* variations(formula,term,start,pool){
  const old=active(start)[term],values=start.values;
  if(old===undefined){
    if(['toggle','merge','bounce','excludeOrigin','exclusive'].includes(term))yield term!=='exclusive';
    if(['lower','upper','bias'].includes(term)){
      yield values.slice();yield values.map(()=>0);yield values.map(v=>v+1);
    }
    if(term==='elapsed'){yield 0;yield 2}
    if(term==='blocked')for(const v of pool)yield [v];
    return;
  }
  yield* edits(old,pool,d=>variableLength(formula,term,d));
}
function list(formula,start,terms,priority){
  const parts=active(start),pool=union(nums(parts)).sort((a,b)=>a-b);
  if(!pool.length)pool.push(0);
  const groups=[];
  for(const term of terms){
    const known=new Set([encode(parts[term])]),choices=[];
    for(const next of variations(formula,term,start,pool)){
      const h=encode(next);
      if(known.has(h))continue;
      known.add(h);
      const edit=kind(parts[term],next);
      const model=term==='values'?{...start,values:next}:{...start,law:{...start.law,[term]:next}};
      choices.push({term,edit,model,weight:priority?.(formula,term,edit)??0});
      if(choices.length>=128)break;
    }
    choices.sort((a,b)=>b.weight-a.weight);
    groups.push(choices);
  }
  const result=[];
  for(let i=0;groups.some(g=>g.length>i);i++){
    result.push(...groups.map(g=>g[i]).filter(Boolean).sort((a,b)=>b.weight-a.weight));
  }
  return result;
}
export function primaryCapacity(formula,opening){
  return list(formula,opening,['values']).length;
}
export function inventChanges(formula,opening,{limit=16,primary=false,priority}={}){
  if(!Object.hasOwn(args,formula)||Object.keys(opening).some(k=>!['values','law'].includes(k)))throw Error('Only an anonymous opening');
  const baseline=derive(formula,opening.values,opening.law);
  if(baseline==null)throw Error('Invalid initial reading');
  const terms=primary?['values']:['values',...args[formula]];
  const candidates=list(formula,opening,terms,priority);
  const seen=new Set([encode(baseline)]),options=[];
  let tested=0,invalid=0,unchanged=0,duplicates=0;
  for(const item of candidates.slice(0,limit)){
    tested++;
    const values=derive(formula,item.model.values,item.model.law);
    if(values==null){invalid++;continue}
    if(equal(values,baseline)){unchanged++;continue}
    if(seen.has(encode(values))){duplicates++;continue}
    seen.add(encode(values));options.push({...item,values});
  }
  return {baseline,generated:candidates.length,tested,invalid,unchanged,duplicates,options};
}

export function proposedEdits(formula,opening,{limit=32,priority}={}){
  if(!Object.hasOwn(args,formula)||Object.keys(opening).some(k=>!['values','law'].includes(k)))throw Error('Only an anonymous opening');
  if(!Number.isSafeInteger(limit)||limit<0)throw Error('Invalid bound');
  return list(formula,opening,['values',...args[formula]],priority).slice(0,limit);
}
