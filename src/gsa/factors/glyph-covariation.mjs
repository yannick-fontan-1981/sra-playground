// Learn which places in an inscription vary together from examples.
// The unknown inscription is never an input to the induction step.
// Several pixels that always move together are one unresolved distinction.
import {sameEncoding as same} from './collections.mjs';
import {glyph} from './glyph-effects.mjs';
import {decompose,glyphCells} from './glyph-parts.mjs';

const id=JSON.stringify;
function raster(sign){
  const {a:w,b:h}=sign.patch;
  if(w*h>4096)return;
  const slots=new Map(sign.slots.map((s,i)=>[s.address,i]));
  const cells=Array(w*h).fill(-1);
  for(const [x,y,k]of glyphCells(sign))cells[w*y+x]=slots.get(k);
  return {key:id([w,h,slots.size]),w,h,n:slots.size,cells};
}

// Two sites belong to the same factor if the same pairs of examples
// distinguish them, regardless of the local colours or polarity.
function differences(rows,frame){
  const masks=new Map();
  for(let at=0;at<frame.cells.length;at++){
    const codes=[],values=[];
    for(const r of rows){
      const n=r.cells[at];
      if(!values.includes(n))values.push(n);
      codes.push(values.indexOf(n));
    }
    if(values.length===1)continue;
    if(values.length!==2)return;
    const key=codes.join('');
    if(!masks.has(key))masks.set(key,{codes,sites:[],contrasts:[]});
    masks.get(key).sites.push({at:[at%frame.w,Math.floor(at/frame.w)],values});
    if(masks.size>6)return;
  }
  if(masks.size<2)return;
  const parts=[...masks.values()];
  const signatures=rows.map((_,i)=>parts.reduce((s,p,k)=>s+(p.codes[i]<<k),0));
  const visited=new Map(signatures.map((s,i)=>[s,i]));
  if(visited.size!==rows.length)return;
  for(const [i,s]of signatures.entries()){
    for(const [k,part]of parts.entries()){
      if(s&(1<<k))continue;
      const j=visited.get(s|(1<<k));
      if(j!=null)part.contrasts.push([i,j]);
    }
  }
  // Require a measured contrast holding every other distinction fixed.
  if(parts.some(p=>!p.contrasts.length))return;
  return {parts,signatures,visited};
}

const vector=t=>Array.isArray(t)?t:[t];
function subtract(a,b){return vector(a).map((n,i)=>n-vector(b)[i])}
function fit(values,{parts,signatures},quantitative){
  const options=[...new Map(values.map(x=>[id(x),x])).values()];
  let rule;
  if(options.length<=2){
    let toggle=0;
    for(const [k,part]of parts.entries()){
      const changes=part.contrasts.map(([i,j])=>!same(values[i],values[j]));
      if(changes.some(t=>t!==changes[0]))return;
      if(changes[0])toggle|=1<<k;
    }
    rule={type:'toggle',toggle,options};
  }else{
    // Multiple measured magnitudes can support an additive instead
    // of a binary reading. Never do arithmetic on command labels.
    if(!quantitative||!values.every(t=>Array.isArray(t)&&t.length===values[0]?.length&&
      t.length&&t.every(Number.isFinite)))return;
    const offsets=[];
    for(const {contrasts}of parts){
      const deltas=contrasts.map(([i,j])=>subtract(values[j],values[i]));
      if(!deltas.every(t=>same(t,deltas[0])))return;
      offsets.push(deltas[0]);
    }
    rule={type:'add',origin:values[0],offsets};
  }
  if(!signatures.every((s,i)=>same(apply(rule,s),values[i])))return;
  return rule;
}
function apply(rule,s){
  if(rule.type==='add')return rule.origin.map((n,i)=>rule.offsets.reduce((v,t,k)=>
    v+((s>>k)&1)*t[i],n));
  let k=0;
  for(let b=s&rule.toggle;b;b&=b-1)k^=1;
  return rule.options[k];
}
function complete(frame,parts,s){
  const cells=frame.cells.slice();
  for(const [k,part]of parts.entries())for(const {at:[x,y],values}of part.sites)
    cells[y*frame.w+x]=values[(s>>k)&1];
  const points=cells.flatMap((c,i)=>c<0?[]:[[i%frame.w,Math.floor(i/frame.w),c]]);
  const built=decompose(points);
  // Cropping, coarsening, disappearing roles or a binding permutation
  // would no longer be a completion in this same coordinate system.
  if(!built||built.patch.a!==frame.w||built.patch.b!==frame.h||
     built.slots.length!==frame.n||!built.slots.every((t,i)=>t.address===i))return;
  return built.shape;
}

function* infer(group,fields,measures){
  const rows=[...group.values()];
  if(rows.length<3||rows.length>=64||!fields.length)return;
  if(rows.some(r=>r.conflict||fields.some(k=>r.outcome[k]===undefined)))return;
  const frame=rows[0],variations=differences(rows,frame);
  if(!variations)return;
  const proof={};
  for(const name of fields){
    const rule=fit(rows.map(r=>r.outcome[name]),variations,measures.has(name));
    if(!rule)return;
    proof[name]=rule;
  }
  if(!Object.values(proof).some(r=>r.type==='add'||r.toggle))return;
  const {parts,visited}=variations,witnesses=rows.map(r=>r.witness);
  const factors=parts.map(({sites,contrasts})=>({sites,contrasts}));
  for(let s=0;s<(1<<parts.length);s++){
    if(visited.has(s))continue;
    const form=complete(frame,parts,s);
    if(!form)continue;
    const prediction=Object.fromEntries(fields.map(k=>[k,apply(proof[k],s)]));
    yield {form,method:'covariation',core:frame.key,factors,state:s,witnesses,proof,prediction};
  }
}

export class GlyphVariations{
  constructor({measures=['effect']}={}){
    this.measures=new Set(measures);
    this.groups=new Map();
    this.pending=new Map();
  }
  record(mark,outcome,source){
    const sign=glyph(mark),r=sign&&raster(sign);
    if(!r||!outcome)return;
    this.pending.clear();
    if(!this.groups.has(r.key))this.groups.set(r.key,new Map());
    const group=this.groups.get(r.key),form=sign.shape;
    const old=group.get(form);
    if(old){
      if(!same(old.outcome,outcome))old.conflict=true;
    }else group.set(form,{...r,outcome,witness:{form,source}});
  }
  // Return predictions even before any of these forms has appeared.
  anticipate(fields){
    const k=id(fields);
    if(!this.pending.has(k)){
      const all=[];
      for(const group of this.groups.values())for(const proposal of infer(group,fields,this.measures))all.push(proposal);
      this.pending.set(k,all);
    }
    return this.pending.get(k);
  }
  readings(mark,fields){
    const sign=glyph(mark);
    return sign?this.anticipate(fields).filter(t=>t.form===sign.shape):[];
  }
}
