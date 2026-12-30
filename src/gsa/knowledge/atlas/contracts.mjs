// Value domains shared by the three families. Arrays are data, never code.
// Bounded role domains are checked before each kernel, including intermediates.
const integer=Number.isSafeInteger;
const natural=x=>integer(x)&&x>=0;
const finite=Number.isFinite;
const list=(xs,valid,max=4096)=>Array.isArray(xs)&&xs.length<=max&&
  Array.from(xs).every(valid);
const pair=(x,valid=integer)=>Array.isArray(x)&&x.length===2&&valid(x[0])&&valid(x[1]);
const interval=x=>pair(x)&&x[0]<=x[1];
const unique=xs=>new Set(xs.map(x=>JSON.stringify(x))).size===xs.length;
const matrix=(xs,valid)=>list(xs,x=>list(x,valid,128),128)&&xs.length>0&&xs[0].length>0&&
  xs.every(row=>row.length===xs[0].length);

export const domains=Object.freeze({
  b:x=>typeof x==='boolean', n:natural, z:integer, r:finite,
  p:x=>pair(x), i:interval,
  seq:x=>list(x,integer), bits:x=>list(x,t=>t===0||t===1),
  set:x=>list(x,integer)&&unique(x),
  line:x=>list(x,finite),
  path:x=>list(x,p=>pair(p)),
  cells:x=>list(x,p=>pair(p))&&unique(x),
  edges:x=>list(x,e=>pair(e,natural))&&unique(x),
  arcs:x=>list(x,e=>Array.isArray(e)&&e.length===3&&natural(e[0])&&natural(e[1])&&finite(e[2])),
  windows:x=>list(x,interval),
  grid:x=>matrix(x,integer), matrix:x=>matrix(x,finite),
  rows:x=>list(x,r=>list(r,integer,512),512),
  sets:x=>list(x,r=>list(r,integer,512)&&unique(r),512)
});
const byNumber=(a,b)=>a-b;
const byPoint=(a,b)=>a[0]-b[0]||a[1]-b[1];
export function normalize(type,value){
  if(!Object.hasOwn(domains,type)||!domains[type](value))throw Error('Invalid value for '+type);
  if(!Array.isArray(value))return value;
  const a=value.map(x=>Array.isArray(x)?x.slice():x);
  if(type==='set')a.sort(byNumber);
  if(type==='cells'||type==='edges')a.sort(byPoint);
  if(type==='sets')for(const row of a)row.sort(byNumber);
  return a;
}
export const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const name=/^[a-z][A-Za-z0-9]*$/;
const port=value=>{
  if(typeof value!=='string')throw Error('Expected role:type');
  const fields=value.split(':');
  if(fields.length!==2||!name.test(fields[0])||!Object.hasOwn(domains,fields[1]))
    throw Error('Unknown port '+value);
  return Object.freeze({role:fields[0],type:fields[1],key:value});
};

export function chapter(family,topic,title,rows){
  if(!['world','reasoning','mobilization'].includes(family)||!name.test(topic)||!title?.trim()||
    !Array.isArray(rows)||!rows.length)throw Error('Invalid chapter '+topic);
  const scope={world:'transition',reasoning:'query',mobilization:'decision'}[family];
  return Object.freeze(rows.map(row=>{
    if(!Array.isArray(row)||row.length!==7)throw Error('Invalid attributes in '+topic);
    const [slug,inputs,output,question,compute,contrast,review]=row;
    const id=[family,topic,slug].join('.');
    if(!name.test(slug)||![inputs,output,question,contrast,review].every(x=>typeof x==='string'&&x.trim())||
      !question.endsWith('?')||typeof compute!=='function')throw Error('Invalid declaration '+id);
    const roles=Object.freeze(inputs.split(' ').map(port)),effect=port(output);
    const pivot=review.split(' ')[0];
    if(compute.length!==roles.length||new Set(roles.map(r=>r.role)).size!==roles.length||
      !roles.some(r=>r.role===pivot)||roles.some(r=>r.key===effect.key)||review===pivot)
      throw Error('Invalid signature or review target '+id+' '+pivot);
    const experiment=Object.freeze({contrast,observable:effect.key});
    const revision=Object.freeze({pivot,check:review.slice(pivot.length+1)});
    return Object.freeze({id,version:1,family,topic,title,scope,roles,effect,question,experiment,revision,compute});
  }));
}

// Undefined means a domain-specific precondition failed (e.g. empty path).
// False, zero and the empty set are ordinary results. Inputs are isolated.
export function applyForm(form,args){
  if(!Array.isArray(args)||args.length!==form.roles.length)throw Error('Arity '+form.id);
  const bound=form.roles.map(({type},i)=>normalize(type,args[i]));
  const value=form.compute(...bound);
  return value===undefined?{status:'inapplicable'}:
    {status:'found',value:normalize(form.effect.type,value)};
}
