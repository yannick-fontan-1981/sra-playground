// Compare preparations by what they have actually produced. The future
// criterion belongs to the experimenter, never to a candidate reading.
// No target name, action number, axis or hidden trace is a feature.
const number=x=>Number.isFinite(x)||typeof x==='boolean';
const unique=xs=>new Set(xs.map(x=>JSON.stringify(x))).size;
const total=xs=>xs.reduce((a,b)=>a+b,0);
const norm=x=>Math.sqrt(total(x.map(t=>t*t)));
export function facts(value,group='both'){
  if(!['quantity','structure','both'].includes(group))throw Error('Unknown contrast group');
  if(value===undefined)throw Error('Missing measurement');
  const magnitude={},shape={};
  const visit=(x,depth)=>{
    if(number(x))return {depth,list:[Number(x)]};
    if(!x||typeof x!=='object')return {depth,list:[]};
    const children=Object.values(x).map(child=>visit(child,depth+1));
    return {depth:Math.max(depth+1,...children.map(t=>t.depth)),list:children.flatMap(t=>t.list)};
  };
  const {depth,list}=visit(value,0);
  if(number(value)){
    magnitude.scalar=Number(value);
    magnitude.distance=Math.abs(Number(value));
  }
  if(list.length&&typeof value==='object'){
    const low=Math.min(...list),high=Math.max(...list);
    Object.assign(magnitude,{sum:total(list),mean:total(list)/list.length,
      low,high,range:high-low,absolute:total(list.map(Math.abs))});
    if(Array.isArray(value)&&value.every(number))
      Object.assign(magnitude,{first:list[0],last:list.at(-1),shift:list.at(-1)-list[0]});
  }
  if(value&&typeof value==='object'){
    const items=Object.values(value);
    Object.assign(shape,{size:items.length,distinct:unique(items),depth,
      repeated:items.length-unique(items),leaves:list.length,values:new Set(list).size,
      nonzero:list.filter(x=>x!==0).length});
    if(Array.isArray(value)){
      const codes=value.map(x=>JSON.stringify(x));
      shape.changes=codes.filter((x,i)=>i>0&&codes[i-1]!==x).length;
      shape.symmetry=Number(codes.every((x,i)=>x===codes.at(-i-1)));
    }
  }
  // Text is a symbol, not a source of ordinal evidence about its role.
  return group==='quantity'?magnitude:group==='structure'?shape:{...magnitude,...shape};
}
export function ordinal(left,right){
  const out={};
  for(const k of Object.keys(left).sort()){
    if(!Number.isFinite(left[k])||!Number.isFinite(right[k]))continue;
    if(left[k]!==right[k])out[k]=Math.sign(left[k]-right[k]);
  }
  return out;
}
const aligned=(pair,direction)=>Object.fromEntries(Object.entries(ordinal(...pair)).map(([k,x])=>[k,direction*x]));
export function example(pairs,preferences){
  if(!pairs.length||pairs.length!==preferences.length||
      !preferences.every(t=>t===1||t===-1)||!pairs.every(p=>p.length===2))
    throw Error('Require two measured options and one strict preference per trial');
  // Prefer agreement of a sign across all training contexts. An unknown
  // or tied sign at any of the contexts cannot supply a stable orientation.
  const vectors=pairs.map((p,i)=>aligned(p,preferences[i]));
  return Object.fromEntries(Object.entries(vectors[0]).filter(([k,x])=>vectors.every(t=>t[k]===x)));
}
export function distinctExamples(rows){
  // Count an unordered source measurement only once. Opposite labels
  // for the same pair veto the pair, even if one label is more common.
  const groups=new Map();
  for(const {key,sign,vector}of rows){
    if(typeof key!=='string'||![1,-1].includes(sign))throw Error('Invalid comparison');
    if(!groups.has(key))groups.set(key,{sign,vector});
    else if(groups.get(key)?.sign!==sign)groups.set(key,null);
  }
  const valid=[...groups.values()].filter(Boolean);
  return {contradictions:groups.size-valid.length,groups:groups.size,
    samples:valid.filter(t=>Object.keys(t.vector).length).map(t=>t.vector)};
}
export function analogy(samples,left,right){
  const target=ordinal(left,right);
  const size=norm(Object.values(target));
  let best=0,forLeft=0,forRight=0;
  if(size)for(const row of samples){
    const keys=Object.keys(row);
    if(!keys.length)continue;
    const similarity=total(keys.map(k=>row[k]*(target[k]??0)))/(norm(Object.values(row))*size);
    if(!similarity||Math.abs(similarity)+1e-12<best)continue;
    if(Math.abs(similarity)>best+1e-12){best=Math.abs(similarity);forLeft=0;forRight=0}
    if(similarity>0)forLeft++;
    else forRight++;
  }
  return {choice:Math.sign(forLeft-forRight),best,forLeft,forRight};
}
