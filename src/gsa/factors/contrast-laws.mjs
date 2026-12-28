// An effect is a relation between the answers to interventions. It
// need not be a color, number, position, reward, or known destination.
// Generate possible equality structures, not scenes or observations.
import {indices} from './collections.mjs';

export function rename(row){
  const classes=new Map();
  return row.map(x=>{
    if(!classes.has(x))classes.set(x,classes.size);
    return classes.get(x);
  });
}
function* partitions(size,row=[],classes=0){
  if(row.length===size){yield row;return}
  for(let i=0;i<=classes;i++)yield* partitions(size,[...row,i],Math.max(classes,i+1));
}
const swap=row=>rename([row[0],row[2],row[1],row[3]]);
// x and y can stand for an input, a law's setting, an operation on
// the law, or a previous contrast. Order is [00,10,01,11].
export function diagnose(row){
  if(!Array.isArray(row)||row.length!==4||row.some(x=>x==null))throw Error('An incomplete face');
  const [a,b,c,d]=row;
  const x=[a!==b,c!==d],y=[a!==c,b!==d];
  const effects=([p,q])=>p===q?(p?'both':'neither'):(p?'masked':'enabled');
  const distinct=new Set(row).size;
  return {x:effects(x),y:effects(y),distinct,
    uniquePair:a===b&&b===c&&d!==a,
    recovery:a===d&&(a!==b||a!==c),reversal:a!==b&&a===d&&b===c,
    newJoint:d!==a&&d!==b&&d!==c,
    invariant:distinct===1};
}
// Contrast of contrasts. The effect of y can itself be the condition,
// regardless of whether x produces any immediate effect without y.
export function invent(){
  const forms=[];
  for(const row of partitions(4)){
    const id=row.join(''),other=swap(row).join('');
    const properties=diagnose(row);
    forms.push({id,exchange:other,canonical:id<other?id:other,row,properties});
  }
  return forms;
}
const forms=invent();
const known=v=>typeof v==='boolean'||typeof v==='string'||Number.isFinite(v);
// Only equality of comparable public responses matters. Refuse to
// derive a contrast from a missing reading, even after other changes.
export function compatible(values,domain=forms){
  if(!Array.isArray(values)||values.length!==4)throw Error('Four roles required');
  return domain.filter(({row})=>values.every((x,i)=>!known(x)||values.every((y,j)=>
    !known(y)||(x===y)===(row[i]===row[j]))));
}
export function consensus(values,attribute,subset=forms){
  const candidates=compatible(values,subset);
  if(!candidates.length)return null;
  const set=new Set(candidates.map(t=>t.properties[attribute]));
  if(set.has(undefined))throw Error('Unknown characteristic');
  return set.size===1?[...set][0]:null;
}
// A symbolic way to tell two roles apart: change one factor with
// the other absent and with it present. No assumed values or scores.
const comparisons=indices(4).flatMap((a,i)=>indices(i).map(b=>[b,a]));
export function distinguish(first,second){
  return comparisons.filter(([a,b])=>(first.row[a]===first.row[b])!==(second.row[a]===second.row[b]));
}
// Derive inclusion-minimal conjunctions of equalities and inequalities
// needed to expose one property. No user-supplied answers or hidden
// observations. Derive from all logical rivals, never from frequencies.
export function certificates(form,property,domain=forms){
  if(!(property in form.properties))throw Error('Unspecified property');
  const rivals=domain.filter(t=>t.properties[property]!==form.properties[property]);
  const options=[];
  for(let mask=0;mask<2**comparisons.length;mask++){
    if(options.some(t=>(t.mask&mask)===t.mask))continue;
    const terms=comparisons.flatMap(([a,b],i)=>mask&(1<<i)?[{a,b,same:form.row[a]===form.row[b]}]:[]);
    if(rivals.some(t=>terms.every(({a,b,same})=>(t.row[a]===t.row[b])===same)))continue;
    options.push({mask,terms});
  }
  return options.map(t=>t.terms);
}
// With three factors, compare the effect of the first two under the
// two possible settings of the third. Derive a new role by comparing
// the previous relations rather than comparing the raw outcomes.
export function higherOrder(){
  const groups=new Map();
  for(const row of partitions(8)){
    const left=rename(row.slice(0,4)).join(''),right=rename(row.slice(4)).join('');
    const id=left+'/'+right;
    if(!groups.has(id))groups.set(id,{left,right,realizations:0});
    groups.get(id).realizations++;
  }
  return [...groups.values()];
}
